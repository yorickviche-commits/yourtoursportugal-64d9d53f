import { useState, useMemo, useCallback } from 'react';
import { ChevronDown, ChevronRight, Plus, CheckCircle2, MinusCircle, XCircle, Sparkles, Pencil, Trash2, Save, Loader2, Wand2, GripVertical, Link2, Download, FileText, Sheet } from 'lucide-react';
import PaymentLinkDialog from '@/components/payments/PaymentLinkDialog';
import { executionCostingItems } from '@/lib/productExecution';
import { calculateProductRow } from '@/lib/productAddons';
import { quoteProduct } from '@/lib/productPricing';
import PaymentLinksList from '@/components/payments/PaymentLinksList';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn, formatDayLabelPT } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import SupplierSearchDropdown from './SupplierSearchDropdown';
import SupplierExperiencePicker, { type PickedExperience } from './SupplierExperiencePicker';
import CostingSmartImportDialog, { type ImportedCostRow } from './CostingSmartImportDialog';
import type { PlannerDay, PeriodKey } from './TravelPlannerEditor';
import { eur, num2 } from '@/lib/money';
import { useMarginTargets } from '@/hooks/useMarginReference';
import { committedMarginPvp, committedPerPaxPvp, committedTotalPvp } from '@/lib/pvpOverride';
import { DEFAULT_MARGIN_TARGETS, lineBelowTarget, lineTarget, marginAnalysis } from '@/lib/marginReference';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

// ─── Types ───────────────────────────────────────────
export type CostLayer = 'transport' | 'guide' | 'experience' | 'accommodation' | 'meal' | 'operational';

const LAYER_CONFIG: Record<CostLayer, { label: string; emoji: string; bg: string; text: string }> = {
  transport: { label: 'Transp.', emoji: '🚐', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300' },
  guide: { label: 'Guia', emoji: '🧑‍🏫', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300' },
  experience: { label: 'Exp.', emoji: '🍷', bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300' },
  accommodation: { label: 'Hotel', emoji: '🏨', bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-300' },
  meal: { label: 'Refeição', emoji: '🍽️', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-300' },
  operational: { label: 'Oper.', emoji: '⚙️', bg: 'bg-gray-100 dark:bg-gray-800/30', text: 'text-gray-700 dark:text-gray-300' },
};

export interface LeadCostItem {
  id: string;
  description: string;
  supplier: string;
  pricingType: 'total' | 'per_person' | 'per_night';
  numAdults: number;
  priceAdults: number;
  numChildren: number;
  priceChildren: number;
  netTotal: number;
  marginPercent: number;
  pvpTotal: number;
  profit: number;
  status: 'neutro' | 'aceite' | 'eliminar' | 'opcionais';
  notes: CostNote[];
  costLayer?: CostLayer;
  isProtocol?: boolean;
  isFixedRate?: boolean;
  startTime?: string;
  endTime?: string;
  addonId?: string;
  addonGroup?: string;
  commercialDescription?: string;
  retailAdult?: number;
  retailChild?: number;
  retailTotal?: number;
  netPending?: boolean;
  /** Client price of the complete catalog programme, separate from supplier NET. */
  catalogBasePrice?: boolean;
}

export interface CostNote {
  id: string;
  text: string;
  imageUrl?: string;
  createdAt: string;
}

export interface LeadCostingDay {
  day: number;
  title: string;
  date?: string;
  items: LeadCostItem[];
}

// ─── Helpers ─────────────────────────────────────────
function genId() {
  return `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * The Accommodation block lives outside the day-by-day itinerary and is stored
 * as day 0. Its visibility on the proposal/PDF is persisted in `date`
 * ("hidden" hides the block from the client).
 */
export const ACCOMMODATION_DAY = 0;
export const isAccommodationDay = (d: { day: number }) => d.day === ACCOMMODATION_DAY;

function calcItem(item: LeadCostItem): LeadCostItem {
  if (item.addonId || item.catalogBasePrice) return calculateProductRow(item);
  let netTotal: number;
  if (item.pricingType === 'per_night') {
    // For accommodation rows the "Nº Adt" column holds the number of nights.
    netTotal = item.priceAdults * (item.numAdults || 0);
  } else if (item.pricingType === 'per_person') {
    netTotal = (item.priceAdults * item.numAdults) + (item.priceChildren * item.numChildren);
  } else {
    netTotal = item.priceAdults; // when TOTAL, priceAdults = total NET value
  }
  const pvpTotal = netTotal * (1 + item.marginPercent / 100);
  const profit = pvpTotal - netTotal;
  return { ...item, netTotal, pvpTotal: Math.round(pvpTotal * 100) / 100, profit: Math.round(profit * 100) / 100 };
}

function makeDefaultItem(description: string, pax: number, paxChildren: number, layer: CostLayer, pricingType: LeadCostItem['pricingType'] = 'total'): LeadCostItem {
  return calcItem({
    id: genId(), description, supplier: '', pricingType,
    numAdults: pax, priceAdults: 0, numChildren: paxChildren, priceChildren: 0,
    netTotal: 0, marginPercent: 30, pvpTotal: 0, profit: 0, status: 'neutro', notes: [], costLayer: layer,
  });
}

function plannerToCosting(plannerDays: PlannerDay[], pax: number, paxChildren: number): LeadCostingDay[] {
  return plannerDays.map(day => {
    const items: LeadCostItem[] = [];

    // Standard items per day: Transport, Guide, Transport Costs
    items.push(makeDefaultItem('Guia — Dia ' + day.day, pax, paxChildren, 'guide'));
    items.push(makeDefaultItem('Veículo YT — Dia ' + day.day, pax, paxChildren, 'transport'));
    items.push(makeDefaultItem('Custos Transporte (combustível, portagens, parking)', pax, paxChildren, 'operational'));

    // Planner activities
    const periods: PeriodKey[] = ['morning', 'lunch', 'afternoon', 'night'];
    periods.forEach(pk => {
      const period = day.periods[pk];
      if (!period) return;
      period.items.forEach(pi => {
        if (!pi.title) return;
        // Detect layer from period
        let layer: CostLayer = 'experience';
        if (pk === 'lunch') layer = 'meal';
        if (pk === 'night') {
          const t = pi.title.toLowerCase();
          if (t.includes('hotel') || t.includes('check-in') || t.includes('alojamento') || t.includes('accommodation'))
            layer = 'accommodation';
          else if (t.includes('jantar') || t.includes('dinner') || t.includes('restaurante'))
            layer = 'meal';
        }
        items.push(calcItem({
          id: genId(),
          description: pi.title,
          supplier: '',
          pricingType: layer === 'experience' || layer === 'meal' ? 'per_person' : 'total',
          numAdults: pax,
          priceAdults: 0,
          numChildren: paxChildren,
          priceChildren: 0,
          netTotal: 0,
          marginPercent: 30,
          pvpTotal: 0,
          profit: 0,
          status: 'neutro',
          notes: [],
          costLayer: layer,
        }));
      });
    });
    return { day: day.day, title: day.title, date: day.date, items };
  });
}

// ─── Status Config ───────────────────────────────────
const STATUS_OPTIONS = [
  { value: 'neutro' as const, label: 'Neutro', icon: MinusCircle, className: 'text-muted-foreground' },
  { value: 'aceite' as const, label: 'Aceite', icon: CheckCircle2, className: 'text-[hsl(var(--success))]' },
  { value: 'eliminar' as const, label: 'Eliminar', icon: XCircle, className: 'text-destructive' },
  { value: 'opcionais' as const, label: 'Opcionais', icon: Sparkles, className: 'text-[hsl(var(--warning))]' },
];

// ─── Notes Dialog ────────────────────────────────────
function CostNoteDialog({ item, onUpdate }: { item: LeadCostItem; onUpdate: (notes: CostNote[]) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const addNote = () => {
    if (!text.trim() && !imageUrl.trim()) return;
    const note: CostNote = {
      id: genId(),
      text: text.trim(),
      imageUrl: imageUrl.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    onUpdate([note, ...item.notes]);
    setText('');
    setImageUrl('');
  };

  const removeNote = (noteId: string) => {
    onUpdate(item.notes.filter(n => n.id !== noteId));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="relative p-1 hover:bg-muted rounded transition-colors" title="Notas & anexos">
          <Pencil className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
          {item.notes.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-[hsl(var(--info))] text-white text-[8px] rounded-full h-3.5 w-3.5 flex items-center justify-center font-bold">
              {item.notes.length}
            </span>
          )}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-sm">Notas — {item.description || 'Sem título'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Textarea
            className="text-xs min-h-[60px]"
            placeholder="Escrever nota..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <Input
            className="h-8 text-xs"
            placeholder="URL de imagem / printscreen (colar link)..."
            value={imageUrl}
            onChange={e => setImageUrl(e.target.value)}
          />
          <Button size="sm" className="text-xs gap-1 w-full" onClick={addNote} disabled={!text.trim() && !imageUrl.trim()}>
            <Plus className="h-3 w-3" /> Adicionar Nota
          </Button>

          {item.notes.length > 0 && (
            <div className="space-y-2 border-t pt-3">
              <p className="text-[10px] text-muted-foreground uppercase font-semibold">Histórico ({item.notes.length})</p>
              {item.notes.map(note => (
                <div key={note.id} className="bg-muted/40 rounded-lg p-2.5 space-y-1.5 group relative">
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(note.createdAt).toLocaleString('pt-PT', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <button onClick={() => removeNote(note.id)} className="opacity-0 group-hover:opacity-100 text-destructive transition-opacity">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  {note.text && <p className="text-xs text-foreground whitespace-pre-wrap">{note.text}</p>}
                  {note.imageUrl && (
                    <img src={note.imageUrl} alt="attachment" className="max-h-40 rounded border object-contain" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Props ───────────────────────────────────────────
interface LeadCostingEditorProps {
  costingDays: LeadCostingDay[];
  onChange: (days: LeadCostingDay[]) => void;
  onSave: (days: LeadCostingDay[]) => Promise<void>;
  saving?: boolean;
  plannerDays: PlannerDay[];
  pax: number;
  paxChildren: number;
  destination?: string;
  leadId?: string;
  leadCode?: string;
  clientName?: string;
  startDate?: string | null;
  endDate?: string | null;
  pvpOverride?: number | null;
  onPvpOverrideChange?: (v: number | null) => void;
  /** Lead version being edited (travel_plans are versioned). */
  version?: number;
  templateMode?: boolean;
}

// ─── Component ───────────────────────────────────────
const LeadCostingEditor = ({ costingDays, onChange, onSave, saving, plannerDays, pax, paxChildren, destination, leadId, leadCode, clientName, startDate, endDate, pvpOverride: pvpOverrideProp, onPvpOverrideChange, version = 0, templateMode = false }: LeadCostingEditorProps) => {
  const { data: marginTargets = DEFAULT_MARGIN_TARGETS } = useMarginTargets();
  const [expandedDays, setExpandedDays] = useState<number[]>(costingDays.length > 0 ? costingDays.map(d => d.day) : []);
  const [autoFilling, setAutoFilling] = useState(false);
  const [payLinkOpen, setPayLinkOpen] = useState(false);
  const [importingTP, setImportingTP] = useState(false);
  const [smartImportOpen, setSmartImportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const toggleDay = (day: number) => {
    setExpandedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const expandAll = () => setExpandedDays(costingDays.map(d => d.day));
  const collapseAll = () => setExpandedDays([]);

  const populateFromPlanner = () => {
    const newDays = plannerToCosting(plannerDays, pax, paxChildren);
    onChange(newDays);
    setExpandedDays(newDays.map(d => d.day));
  };

  // Detect cost layer from bullet text (PT/EN keywords)
  const detectLayerFromText = (text: string): CostLayer => {
    const t = text.toLowerCase();
    if (/(hotel|check-in|check in|alojamento|accommodation|overnight|pousada|quinta)/.test(t)) return 'accommodation';
    if (/(almoço|almoco|jantar|lunch|dinner|restaurant|restaurante|meal|refeição|refeicao|tasting|prova|wine pairing)/.test(t)) return 'meal';
    if (/(transfer|transport|pickup|drop|drive|vehicle|veículo|veiculo|driver|motorista)/.test(t)) return 'transport';
    if (/(guide|guia)/.test(t)) return 'guide';
    return 'experience';
  };

  // Merge AI-imported cost rows (PDF / Excel / pasted text) into the existing days
  const applySmartImport = (rows: ImportedCostRow[]) => {
    if (rows.length === 0) return;
    const byDay = new Map<number, LeadCostingDay>();
    costingDays.forEach(d => byDay.set(d.day, { ...d, items: [...d.items] }));

    rows.forEach(r => {
      const dayNum = Number.isFinite(r.day) ? r.day : 1;
      let target = byDay.get(dayNum);
      if (!target) {
        target = { day: dayNum, title: `Dia ${dayNum}`, items: [] };
        byDay.set(dayNum, target);
      }
      target.items.push(calcItem({
        id: genId(),
        description: r.description,
        supplier: r.supplier || '',
        pricingType: r.pricingType,
        numAdults: r.numAdults,
        priceAdults: r.priceAdults,
        numChildren: r.numChildren,
        priceChildren: r.priceChildren,
        netTotal: 0,
        marginPercent: r.marginPercent,
        pvpTotal: 0,
        profit: 0,
        status: 'neutro',
        notes: [],
        costLayer: (r.costLayer as CostLayer) || 'experience',
      }));
    });

    const newDays = Array.from(byDay.values()).sort((a, b) => a.day - b.day);
    onChange(newDays);
    setExpandedDays(newDays.map(d => d.day));
    toast.success(`${rows.length} rubrica(s) importada(s).`);
  };

  const importFromTravelPlanner = async () => {
    if (!leadId) { toast.error('Lead ID em falta.'); return; }
    setImportingTP(true);
    try {
      const { data, error } = await supabase
        .from('travel_plans').select('days').eq('lead_id', leadId)
        .eq('version', version)
        .order('updated_at', { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      const tpDays: any[] = Array.isArray((data as any)?.days) ? ((data as any).days as any[]) : [];
      if (tpDays.length === 0) { toast.error('Sem Travel Planner gerado ainda. Gera primeiro o plano.'); return; }

      const newDays: LeadCostingDay[] = tpDays.map((d: any) => {
        const dayNum = d.day_number || d.day || 1;
        const items: LeadCostItem[] = [];
        const executionItems = executionCostingItems(d, { adults: pax, children: paxChildren });
        if (executionItems) return { day: dayNum, title: d.title || `Dia ${dayNum}`, date: d.date || '', items: executionItems };
        // Catalog product day: one line at the tier PVP for this lead's pax mix.
        const quote = d.product_ref?.pricing ? quoteProduct(d.product_ref.pricing, { adults: pax, children: paxChildren }) : null;
        if (quote) {
          const m = 30;
          items.push(calcItem({
            id: genId(), description: `${d.product_ref.name} (tabela ${quote.groupSize} pax)`, supplier: 'YT Tour Catálogo',
            pricingType: 'per_person',
            numAdults: pax, priceAdults: Math.round(quote.adultPrice / (1 + m / 100) * 100) / 100,
            numChildren: paxChildren, priceChildren: Math.round(quote.childPrice / (1 + m / 100) * 100) / 100,
            netTotal: 0, marginPercent: m, pvpTotal: 0, profit: 0, status: 'neutro', notes: [], costLayer: 'experience',
          }));
          items.push(...(d.product_ref?.addons || []).map((row: LeadCostItem) => calculateProductRow({ ...structuredClone(row), id: genId(), numAdults: pax, numChildren: paxChildren })));
          return { day: dayNum, title: d.title || `Dia ${dayNum}`, date: d.date || '', items };
        }
        items.push(makeDefaultItem('Guia — Dia ' + dayNum, pax, paxChildren, 'guide'));
        items.push(makeDefaultItem('Veículo YT — Dia ' + dayNum, pax, paxChildren, 'transport'));
        items.push(makeDefaultItem('Custos Transporte (combustível, portagens, parking)', pax, paxChildren, 'operational'));

        const bullets: any[] = Array.isArray(d.bullets) ? d.bullets : [];
        bullets.forEach(b => {
          const text = typeof b === 'string' ? b : (b?.text || '');
          if (!text.trim()) return;
          const layer = detectLayerFromText(text);
          items.push(calcItem({
            id: genId(),
            description: text.trim(),
            supplier: '',
            pricingType: layer === 'experience' || layer === 'meal' ? 'per_person' : 'total',
            numAdults: pax, priceAdults: 0, numChildren: paxChildren, priceChildren: 0,
            netTotal: 0, marginPercent: 30, pvpTotal: 0, profit: 0,
            status: 'neutro', notes: [], costLayer: layer,
          }));
        });

        if (d.overnight && String(d.overnight).trim()) {
          items.push(calcItem({
            id: genId(),
            description: `Overnight — ${String(d.overnight).trim()}`,
            supplier: '',
            pricingType: 'total',
            numAdults: pax, priceAdults: 0, numChildren: paxChildren, priceChildren: 0,
            netTotal: 0, marginPercent: 30, pvpTotal: 0, profit: 0,
            status: 'neutro', notes: [], costLayer: 'accommodation',
          }));
        }
        return { day: dayNum, title: d.title || `Dia ${dayNum}`, date: d.date || '', items };
      });

      onChange(newDays);
      setExpandedDays(newDays.map(d => d.day));
      toast.success(`${newDays.length} dias importados (${newDays.reduce((s, x) => s + x.items.length, 0)} rubricas).`);
    } catch (e: any) {
      console.error('Import TP error:', e);
      toast.error(e.message || 'Erro ao importar do Travel Planner.');
    } finally {
      setImportingTP(false);
    }
  };

  const updateItem = useCallback((dayIdx: number, itemIdx: number, updates: Partial<LeadCostItem>) => {
    const updated = [...costingDays];
    const items = [...updated[dayIdx].items];
    items[itemIdx] = calcItem({ ...items[itemIdx], ...updates, ...(('priceAdults' in updates || 'priceChildren' in updates) ? { netPending: false } : {}) });
    updated[dayIdx] = { ...updated[dayIdx], items };
    onChange(updated);
  }, [costingDays, onChange]);

  // Experience picker (FSE catalogue) → fills the cost row
  const [expPicker, setExpPicker] = useState<{ dayIdx: number; itemIdx: number; supplier: string } | null>(null);
  // Bump para forçar re-montagem dos inputs não-controlados da linha após preencher pelo FSE
  const [rowRev, setRowRev] = useState<Record<string, number>>({});

  const applyExperience = useCallback((exp: PickedExperience) => {
    if (!expPicker) return;
    const { dayIdx, itemIdx } = expPicker;
    const current = costingDays[dayIdx]?.items[itemIdx];
    const pricingType: LeadCostItem['pricingType'] =
      exp.priceUnit === 'per_person' ? 'per_person' : exp.priceUnit === 'per_night' ? 'per_night' : 'total';
    updateItem(dayIdx, itemIdx, {
      description: exp.name + (exp.duration ? ` (${exp.duration})` : ''),
      supplier: exp.supplierName || current?.supplier || '',
      pricingType,
      priceAdults: exp.price,
      priceChildren: exp.priceChild || 0,
      isProtocol: true,
    });
    if (current?.id) setRowRev(prev => ({ ...prev, [current.id]: (prev[current.id] || 0) + 1 }));
    setExpPicker(null);
  }, [expPicker, costingDays, updateItem]);



  const hasAccommodationSection = costingDays.some(isAccommodationDay);

  const addAccommodationSection = () => {
    if (hasAccommodationSection) {
      toggleDay(ACCOMMODATION_DAY);
      return;
    }
    onChange([
      { day: ACCOMMODATION_DAY, title: 'Alojamentos', date: '', items: [] },
      ...costingDays,
    ]);
    setExpandedDays(prev => (prev.includes(ACCOMMODATION_DAY) ? prev : [...prev, ACCOMMODATION_DAY]));
  };

  const setAccommodationVisible = (dayIdx: number, visible: boolean) => {
    const updated = [...costingDays];
    updated[dayIdx] = { ...updated[dayIdx], date: visible ? '' : 'hidden' };
    onChange(updated);
  };

  const addItem = (dayIdx: number) => {
    const isAcc = isAccommodationDay(costingDays[dayIdx]);
    if (isAcc) {
      const updated = [...costingDays];
      const newItem = makeDefaultItem('', 1, 0, 'accommodation', 'per_night');
      updated[dayIdx] = { ...updated[dayIdx], items: [...updated[dayIdx].items, newItem] };
      onChange(updated);
      return;
    }
    return addItineraryItem(dayIdx);
  };

  const addItineraryItem = (dayIdx: number) => {
    const updated = [...costingDays];
    const newItem = calcItem({
      id: genId(), description: '', supplier: '', pricingType: 'total',
      numAdults: pax, priceAdults: 0, numChildren: paxChildren, priceChildren: 0,
      netTotal: 0, marginPercent: 30, pvpTotal: 0, profit: 0, status: 'neutro', notes: [],
    });
    updated[dayIdx] = { ...updated[dayIdx], items: [...updated[dayIdx].items, newItem] };
    onChange(updated);
  };

  const removeItem = (dayIdx: number, itemIdx: number) => {
    const updated = [...costingDays];
    updated[dayIdx] = { ...updated[dayIdx], items: updated[dayIdx].items.filter((_, i) => i !== itemIdx) };
    onChange(updated);
  };

  /**
   * Drag & drop across two sections per day: the main table
   * (`cost-day-{idx}`) and the Optionals sub-section (`cost-opt-{idx}`).
   * Indices are section-relative, so each day's items are rebuilt as
   * [main..., optionals...] — the same order shown on screen.
   */
  const onCostDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    const parse = (id: string) => {
      const opt = id.startsWith('cost-opt-');
      const idx = parseInt(id.replace(opt ? 'cost-opt-' : 'cost-day-', ''), 10);
      return { opt, idx };
    };
    const src = parse(source.droppableId);
    const dst = parse(destination.droppableId);
    if (isNaN(src.idx) || isNaN(dst.idx)) return;
    if (src.opt !== dst.opt) return; // não mover entre secções por arrasto (usar o estado)

    const split = (d: LeadCostingDay) => ({
      main: d.items.filter(i => i.status !== 'opcionais'),
      opt: d.items.filter(i => i.status === 'opcionais'),
    });
    const parts = costingDays.map(split);
    const key = src.opt ? 'opt' : 'main';
    const [moved] = parts[src.idx][key].splice(source.index, 1);
    if (!moved) return;
    parts[dst.idx][key].splice(destination.index, 0, moved);
    onChange(costingDays.map((d, i) => ({ ...d, items: [...parts[i].main, ...parts[i].opt] })));
  };


  // Auto-Fulfill Budget via AI
  const autoFulfillBudget = async () => {
    const allItems = costingDays.flatMap((d, di) => 
      d.items.map((item, ii) => ({ description: item.description, day: d.day, pricingType: item.pricingType, dayIdx: di, itemIdx: ii }))
    );
    if (allItems.length === 0) { toast.error('Sem rubricas para preencher.'); return; }
    
    setAutoFilling(true);
    try {
      const { data, error } = await supabase.functions.invoke('auto-fulfill-budget', {
        body: { items: allItems.map(i => ({ description: i.description, day: i.day, pricingType: i.pricingType })), destination: destination || '' },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      
      const suggestions = data?.suggestions || [];
      if (suggestions.length === 0) { toast.warning('AI não retornou sugestões.'); return; }
      
      const updated = [...costingDays];
      suggestions.forEach((sug: any) => {
        const orig = allItems[sug.index];
        if (!orig) return;
        const items = [...updated[orig.dayIdx].items];
        items[orig.itemIdx] = calcItem({
          ...items[orig.itemIdx],
          supplier: sug.supplier || items[orig.itemIdx].supplier,
          priceAdults: sug.priceAdults ?? items[orig.itemIdx].priceAdults,
          pricingType: sug.pricingType || items[orig.itemIdx].pricingType,
          marginPercent: sug.marginPercent ?? items[orig.itemIdx].marginPercent,
        });
        updated[orig.dayIdx] = { ...updated[orig.dayIdx], items };
      });
      onChange(updated);
      toast.success(`${suggestions.length} rubricas preenchidas com AI.`);
    } catch (e: any) {
      console.error('Auto-fulfill error:', e);
      toast.error(e.message || 'Erro ao preencher orçamento.');
    } finally {
      setAutoFilling(false);
    }
  };

  // Grand totals — os opcionais ficam sempre FORA do preço base do programa
  const activeItems = costingDays.flatMap(d => d.items.filter(i => i.status !== 'eliminar' && i.status !== 'opcionais'));
  const optionalItems = costingDays.flatMap(d =>
    d.items.filter(i => i.status === 'opcionais').map(i => ({ item: i, day: d })),
  );
  const optionalsPVP = optionalItems.reduce((s, x) => s + x.item.pvpTotal, 0);
  const grandNet = activeItems.reduce((s, i) => s + i.netTotal, 0);
  const computedPVP = activeItems.reduce((s, i) => s + i.pvpTotal, 0);

  const totalPax = (pax || 0) + (paxChildren || 0);

  // Editable PVP override (drives margin & per-pax dynamically). NET is read-only.
  const [localPvpOverride, setLocalPvpOverride] = useState<number | null>(null);
  const pvpOverride = pvpOverrideProp !== undefined ? pvpOverrideProp : localPvpOverride;
  const setPvpOverride = (v: number | null) => {
    if (templateMode && v != null && grandNet > 0) {
      const margin = (v / grandNet - 1) * 100;
      onChange(costingDays.map(d => ({ ...d, items: d.items.map(i => i.status === 'opcionais' || i.status === 'eliminar' ? i : calcItem({ ...i, marginPercent: margin })) })));
      return;
    }
    if (onPvpOverrideChange) onPvpOverrideChange(v);
    else setLocalPvpOverride(v);
  };
  const effectivePVP = !templateMode && pvpOverride != null ? pvpOverride : computedPVP;
  const grandPVP = effectivePVP;
  const grandProfit = grandPVP - grandNet;
  const grandMargin = grandNet > 0 ? (grandProfit / grandNet) * 100 : 0;
  const pvpPerPax = totalPax > 0 ? grandPVP / totalPax : 0;
  const marginParts = marginAnalysis(costingDays, marginTargets);
  const profitVsExpected = grandProfit - marginParts.expected_profit_eur;
  const combinedMargin = grandPVP > 0 ? (grandProfit / grandPVP) * 100 : 0;
  const linesBelowTarget = costingDays.reduce((n, d) => n + d.items.filter(i => i.status !== 'opcionais' && lineBelowTarget(d, i, marginTargets)).length, 0);
  const profitNotice = grandNet > 0 && profitVsExpected < -0.005
    ? `Lucro real ${eur(grandProfit)} abaixo do lucro esperado ${eur(marginParts.expected_profit_eur)} (${eur(profitVsExpected)}).`
    : null;

  // Local edit buffers for the totals row
  const [editMargin, setEditMargin] = useState<string>('');
  const [editPVP, setEditPVP] = useState<string>('');
  const [editPerPax, setEditPerPax] = useState<string>('');

  // Só grava quando o valor da caixa foi mesmo alterado: sair de PVP / Pessoa
  // ou da Margem sem mexer não recalcula o TOTAL PVP manual a partir de valores arredondados.
  const [editShown, setEditShown] = useState<string>('');
  const commitMargin = () => {
    const v = committedMarginPvp(editMargin, editShown, grandNet);
    if (v !== undefined) setPvpOverride(v);
    setEditMargin('');
  };
  const commitPVP = () => {
    const v = committedTotalPvp(editPVP, editShown);
    if (v !== undefined) setPvpOverride(v);
    setEditPVP('');
  };
  const commitPerPax = () => {
    const v = committedPerPaxPvp(editPerPax, editShown, totalPax);
    if (v !== undefined) setPvpOverride(v);
    setEditPerPax('');
  };
  const resetOverride = () => setPvpOverride(null);


  const hasItems = costingDays.some(d => d.items.length > 0);
  const downloadCosting = async (format: 'pdf' | 'xlsx') => {
    setExporting(true);
    try {
      const { buildCostingPdf, buildCostingExcel, costingExportFilename, saveCostingBlob } = await import('@/lib/costingExport');
      const input = { days: costingDays, leadCode, clientName, destination, version, pax, paxChildren, startDate, endDate, pvpOverride: templateMode ? null : pvpOverride };
      const blob = await (format === 'pdf' ? buildCostingPdf(input) : buildCostingExcel(input));
      saveCostingBlob(blob, costingExportFilename(input, format));
      toast.success(format === 'pdf' ? 'PDF de Custos descarregado.' : 'Excel de Custos descarregado.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível descarregar os Custos.');
    } finally { setExporting(false); }
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {costingDays.length} dias · {costingDays.reduce((s, d) => s + d.items.length, 0)} rubricas
          </span>
          <button onClick={expandAll} className="text-[10px] text-[hsl(var(--info))] hover:underline">Expandir</button>
          <button onClick={collapseAll} className="text-[10px] text-[hsl(var(--info))] hover:underline">Colapsar</button>
        </div>
        <div className="flex items-center flex-wrap gap-2">
          {hasItems && !templateMode && (
            <Button variant="outline" size="sm" className="text-xs gap-1 border-[hsl(var(--warning))]/50 text-[hsl(var(--warning))] hover:bg-[hsl(var(--warning))]/10" onClick={autoFulfillBudget} disabled={autoFilling}>
              {autoFilling ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3" />}
              Auto-Fulfill Budget
            </Button>
          )}
          <Button
            variant="outline" size="sm"
            className="text-xs gap-1 border-purple-300 text-purple-700 dark:text-purple-300 hover:bg-purple-500/10"
            onClick={addAccommodationSection}
          >
            <Plus className="h-3 w-3" /> {hasAccommodationSection ? 'Ver Alojamentos' : 'Secção Alojamentos'}
          </Button>
          {plannerDays.length > 0 && (
            <Button variant="outline" size="sm" className="text-xs gap-1" onClick={populateFromPlanner}>
              <Plus className="h-3 w-3" /> Importar do Planner
            </Button>
          )}
          {leadId && (
            <Button variant="outline" size="sm" className="text-xs gap-1 border-[hsl(var(--info))]/50 text-[hsl(var(--info))] hover:bg-[hsl(var(--info))]/10" onClick={importFromTravelPlanner} disabled={importingTP}>
              {importingTP ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              Importar Travel Planner
            </Button>
          )}
          <Button
            variant="outline" size="sm"
            className="text-xs gap-1 border-emerald-300 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
            onClick={() => setSmartImportOpen(true)}
          >
            <Sparkles className="h-3 w-3" /> Import Automático
          </Button>
          <Button size="sm" className="text-xs gap-1" onClick={() => onSave(costingDays)} disabled={saving}>
            {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
            Guardar Custos
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="text-xs gap-1" disabled={exporting || !hasItems}>
                {exporting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
                Descarregar <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => void downloadCosting('pdf')}><FileText className="mr-2 h-4 w-4" />PDF</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void downloadCosting('xlsx')}><Sheet className="mr-2 h-4 w-4" />Excel</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* No data */}
      {costingDays.length === 0 && (
        <div className="bg-card rounded-lg border p-8 text-center space-y-3">
          <p className="text-sm text-muted-foreground">Sem dados de custos.</p>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {plannerDays.length > 0 && (
              <Button size="sm" variant="outline" className="text-xs gap-1" onClick={populateFromPlanner}>
                <Plus className="h-3 w-3" /> Criar do Planner antigo
              </Button>
            )}
            {leadId && (
              <Button size="sm" className="text-xs gap-1" onClick={importFromTravelPlanner} disabled={importingTP}>
                {importingTP ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Importar do Travel Planner
              </Button>
            )}
          </div>
          {!leadId && plannerDays.length === 0 && (
            <p className="text-xs text-muted-foreground">Gera primeiro o Travel Planner para popular os custos automaticamente.</p>
          )}
        </div>
      )}

      {/* Days */}
      <DragDropContext onDragEnd={onCostDragEnd}>
      <div className="bg-card rounded-lg border overflow-hidden divide-y">
        {costingDays.map((day, dayIdx) => {
          const expanded = expandedDays.includes(day.day);
          const dayMainItems = day.items.filter(i => i.status !== 'opcionais');
          const dayOptItems = day.items.filter(i => i.status === 'opcionais');
          const dayActiveItems = dayMainItems.filter(i => i.status !== 'eliminar');
          const dayNet = dayActiveItems.reduce((s, i) => s + i.netTotal, 0);
          const dayPVP = dayActiveItems.reduce((s, i) => s + i.pvpTotal, 0);
          const dayProfit = dayPVP - dayNet;
          const dayMargin = dayNet > 0 ? (dayProfit / dayNet) * 100 : 0;
          const dayOptActive = dayOptItems.filter(i => i.status !== 'eliminar');
          const dayOptNet = dayOptActive.reduce((s, i) => s + i.netTotal, 0);
          const dayOptPVP = dayOptActive.reduce((s, i) => s + i.pvpTotal, 0);
          const dayOptProfit = dayOptPVP - dayOptNet;
          const dayOptMargin = dayOptNet > 0 ? (dayOptProfit / dayOptNet) * 100 : 0;
          const isAcc = isAccommodationDay(day);
          const accVisible = day.date !== 'hidden';

          const tableHead = (
                      <thead>
                        <tr className="bg-muted/30 text-muted-foreground uppercase">
                          <th className="w-[18px]"></th>
                          <th className="text-left px-1.5 py-1.5 font-medium w-[50px]">Camada</th>
                          <th className="text-left px-1.5 py-1.5 font-medium min-w-[140px]">{isAcc ? 'Alojamento' : 'Atividade'}</th>
                          <th className="text-left px-1.5 py-1.5 font-medium w-[110px]">Fornecedor</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[80px]">{isAcc ? 'Por Noite/Total' : 'Por Pessoa/Total'}</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[55px]">{isAcc ? 'Nº Noites' : 'Nº Adt'}</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[65px]">Preço Adt</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[55px]">Nº Cri</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[65px]">Preço Cri</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[75px]">NET Total</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[60px]">Margem %</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[75px]">PVP Total</th>
                          <th className="text-center px-1 py-1.5 font-medium w-[60px]">Lucro €</th>
                          <th className="w-[55px]"></th>
                        </tr>
                      </thead>
          );

          const renderRow = (item: LeadCostItem, dragIdx: number) => {
            const itemIdx = day.items.indexOf(item);
                              const statusCfg = STATUS_OPTIONS.find(s => s.value === item.status) || STATUS_OPTIONS[0];
                              const StatusIcon = statusCfg.icon;
                              const isDeleted = item.status === 'eliminar';
                              const layer = item.costLayer && LAYER_CONFIG[item.costLayer] ? LAYER_CONFIG[item.costLayer] : null;
                              const rev = rowRev[item.id] || 0;

                              return (
                                <Draggable key={item.id} draggableId={item.id} index={dragIdx}>
                                  {(dragProvided, dragSnapshot) => (
                                    <tr
                                      ref={dragProvided.innerRef}
                                      {...dragProvided.draggableProps}
                                      style={dragProvided.draggableProps.style}
                                      className={cn(
                                        "border-t border-border/30 hover:bg-muted/10 transition-colors",
                                        isDeleted && "opacity-40 line-through",
                                        dragSnapshot.isDragging && "bg-background shadow-lg ring-1 ring-[hsl(var(--info)/0.3)]",
                                      )}
                                    >
                                      <td className="px-0.5 py-1 align-middle">
                                        <span {...dragProvided.dragHandleProps} className="flex items-center justify-center text-muted-foreground/50 hover:text-[hsl(var(--info))] cursor-grab active:cursor-grabbing" title="Arrastar">
                                          <GripVertical className="h-3.5 w-3.5" />
                                        </span>
                                      </td>
                                      <td className="px-1 py-1">
                                        {layer ? (
                                          <span className={cn("inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-medium", layer.bg, layer.text)} title={layer.label}>
                                            {layer.emoji}
                                            {item.isFixedRate && <span className="ml-0.5 text-[8px]">🔒</span>}
                                            {item.isProtocol && <span className="ml-0.5 text-[8px]">✓</span>}
                                          </span>
                                        ) : <span className="text-[9px] text-muted-foreground">—</span>}
                                      </td>
                                      <td className="px-1 py-1 align-middle min-w-[140px]">
                                        <div className="flex items-start gap-0.5">
                                          <Input
                                            className="h-auto min-h-7 text-xs border-0 bg-transparent shadow-none focus-visible:ring-1 px-1 py-1 whitespace-normal break-words leading-snug"
                                            key={`desc-${item.id}-${rev}`}
                                            defaultValue={item.description}
                                            onBlur={e => updateItem(dayIdx, itemIdx, { description: e.target.value })}
                                            placeholder={isAcc ? 'Hotel / alojamento...' : 'Atividade...'}
                                          />
                                          <button
                                            type="button"
                                            title="Escolher experiência do FSE"
                                            onClick={() => setExpPicker({ dayIdx, itemIdx, supplier: item.supplier })}
                                            className="mt-1 shrink-0 text-muted-foreground/60 hover:text-[hsl(var(--info))] transition-colors"
                                          >
                                            <Sparkles className="h-3.5 w-3.5" />
                                          </button>
                                        </div>
                                        {item.commercialDescription && <p className="text-xs text-muted-foreground px-1 py-1 whitespace-normal">{item.commercialDescription}</p>}
                                        {item.netPending && <span className="text-xs text-muted-foreground">NET por definir</span>}
                                        {templateMode && <div className="flex gap-1 mt-1">
                                          <Input aria-label={`Início ${item.description || 'rubrica'}`} type="time" className="h-7 text-xs px-1" value={item.startTime || ''} onChange={e => updateItem(dayIdx, itemIdx, { startTime: e.target.value })} />
                                          <Input aria-label={`Fim ${item.description || 'rubrica'}`} type="time" className="h-7 text-xs px-1" value={item.endTime || ''} onChange={e => updateItem(dayIdx, itemIdx, { endTime: e.target.value })} />
                                        </div>}
                                      </td>
                                      <td className="px-1 py-1 align-middle min-w-[110px]">
                                        <SupplierSearchDropdown
                                          value={item.supplier}
                                          onChange={v => updateItem(dayIdx, itemIdx, { supplier: v })}
                                          className="whitespace-normal break-words h-auto min-h-7 py-1"
                                        />
                                      </td>
                                      <td className="px-1 py-1">
                                        <Select key={`pt-${item.id}-${rev}`} defaultValue={item.pricingType} onValueChange={v => updateItem(dayIdx, itemIdx, { pricingType: v as any })}>
                                          <SelectTrigger className="h-7 text-[10px] border-0 bg-transparent shadow-none"><SelectValue /></SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="total" className="text-xs">TOTAL</SelectItem>
                                            {isAcc
                                              ? <SelectItem value="per_night" className="text-xs">POR NOITE</SelectItem>
                                              : <SelectItem value="per_person" className="text-xs">POR PESSOA</SelectItem>}
                                          </SelectContent>
                                        </Select>
                                      </td>
                                      <td className="px-1 py-1">
                                        <Input className="h-7 text-xs text-center border-0 bg-muted/30 shadow-none focus-visible:ring-1 px-1" type="number" defaultValue={item.numAdults} onBlur={e => updateItem(dayIdx, itemIdx, { numAdults: Number(e.target.value) })} />
                                      </td>
                                      <td className="px-1 py-1">
                                        <Input className="h-7 text-xs text-center border-0 bg-muted/30 shadow-none focus-visible:ring-1 px-1" type="number" key={`pa-${item.id}-${rev}`} defaultValue={item.priceAdults} onBlur={e => updateItem(dayIdx, itemIdx, { priceAdults: Number(e.target.value) })} />
                                      </td>
                                      <td className="px-1 py-1">
                                        <Input className="h-7 text-xs text-center border-0 bg-muted/30 shadow-none focus-visible:ring-1 px-1" type="number" defaultValue={item.numChildren} onBlur={e => updateItem(dayIdx, itemIdx, { numChildren: Number(e.target.value) })} />
                                      </td>
                                      <td className="px-1 py-1">
                                        <Input className="h-7 text-xs text-center border-0 bg-muted/30 shadow-none focus-visible:ring-1 px-1" type="number" key={`pc-${item.id}-${rev}`} defaultValue={item.priceChildren} onBlur={e => updateItem(dayIdx, itemIdx, { priceChildren: Number(e.target.value) })} />
                                      </td>
                                      <td className="px-1 py-1 text-center text-xs font-semibold">{eur(item.netTotal)}</td>
                                      <td className="px-1 py-1">
                                        <Input className={`h-7 text-xs text-center border-0 shadow-none focus-visible:ring-1 px-1 ${lineBelowTarget(day, item, marginTargets) ? 'bg-warning-muted text-warning-foreground' : 'bg-transparent'}`} title={lineBelowTarget(day, item, marginTargets) ? `Abaixo do alvo de ${lineTarget(day, marginTargets)}% (apenas alerta)` : undefined} type="number" defaultValue={item.marginPercent} onBlur={e => updateItem(dayIdx, itemIdx, { marginPercent: Number(e.target.value) })} />
                                      </td>
                                      <td className="px-1 py-1 text-center text-xs font-medium">{num2(item.pvpTotal)}</td>
                                      <td className="px-1 py-1 text-center text-xs font-medium text-[hsl(var(--success))]">{num2(item.profit)}</td>
                                      <td className="px-1 py-1">
                                        <div className="flex items-center gap-0.5">
                                          <Select defaultValue={item.status} onValueChange={v => updateItem(dayIdx, itemIdx, { status: v as any })}>
                                            <SelectTrigger className="h-6 w-auto text-[10px] border-0 bg-transparent shadow-none gap-0 px-0.5">
                                              <StatusIcon className={cn("h-3.5 w-3.5", statusCfg.className)} />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {STATUS_OPTIONS.map(opt => (
                                                <SelectItem key={opt.value} value={opt.value} className="text-xs">
                                                  <div className="flex items-center gap-1.5">
                                                    <opt.icon className={cn("h-3.5 w-3.5", opt.className)} />
                                                    {opt.label}
                                                  </div>
                                                </SelectItem>
                                              ))}
                                            </SelectContent>
                                          </Select>
                                          <CostNoteDialog
                                            item={item}
                                            onUpdate={(notes) => updateItem(dayIdx, itemIdx, { notes })}
                                          />
                                          <button onClick={() => removeItem(dayIdx, itemIdx)} className="p-0.5 text-destructive/50 hover:text-destructive transition-colors">
                                            <Trash2 className="h-3 w-3" />
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                </Draggable>
                              );
          };

          return (
            <Collapsible key={day.day} open={expanded} onOpenChange={() => toggleDay(day.day)}>
              <CollapsibleTrigger className="w-full flex items-center gap-3 p-4 hover:bg-muted/20 transition-colors text-left">
                {expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                <div className="flex-1 min-w-0">
                  {isAcc ? (
                    <>
                      <span className="text-xs text-purple-600 dark:text-purple-300 font-medium">🏨 Alojamentos</span>
                      <p className="text-sm font-bold text-purple-700 dark:text-purple-300 truncate">
                        Fora do day-by-day · preço por noite ou total
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-[hsl(var(--info))] font-medium">Dia {day.day}.</span>
                      <p className="text-sm font-bold text-[hsl(var(--info))] truncate">{day.title || 'Sem título'}</p>
                      {(formatDayLabelPT(startDate, day.day) || day.date) && (
                        <span className="text-[10px] text-muted-foreground capitalize">{formatDayLabelPT(startDate, day.day) || day.date}</span>
                      )}
                    </>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-medium">NET {eur(dayNet)}</span>
                  <span className="text-[10px] text-muted-foreground ml-2">
                    PVP {eur(dayPVP)}
                    {dayOptPVP > 0 && <span className="text-[hsl(var(--warning))] ml-1">(+{eur(dayOptPVP)} opc.)</span>}
                  </span>
                </div>

              </CollapsibleTrigger>

              <CollapsibleContent>
                <div className="px-4 pb-4">
                  {isAcc && (
                    <label className="flex items-center gap-2 mb-3 text-[11px] text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        className="h-3.5 w-3.5 accent-purple-600"
                        checked={accVisible}
                        onChange={e => setAccommodationVisible(dayIdx, e.target.checked)}
                      />
                      Mostrar alojamentos (nome + nº de noites) na proposta digital e no PDF
                      {day.items.length === 0 && <span className="text-amber-600">— secção vazia, não aparece</span>}
                    </label>
                  )}
                  <Button variant="outline" size="icon" aria-label={`Adicionar rubrica dia ${day.day}`} title="Adicionar rubrica" onClick={() => addItem(dayIdx)} className="mb-3 h-9 w-9 border-dashed">
                    <Plus className="h-4 w-4 text-muted-foreground" />
                  </Button>

                  {templateMode && <div className="space-y-3 sm:hidden">
                    {day.items.map((item, itemIdx) => <div key={item.id} className="border border-border rounded-md p-3 space-y-2">
                      <Input aria-label="Atividade" value={item.description} onChange={e => updateItem(dayIdx, itemIdx, { description: e.target.value })} />
                      <SupplierSearchDropdown value={item.supplier} onChange={supplier => updateItem(dayIdx, itemIdx, { supplier })} />
                      <Button variant="outline" size="sm" onClick={() => setExpPicker({ dayIdx, itemIdx, supplier: item.supplier })}><Sparkles className="h-4 w-4 mr-1" />Escolher serviço FSE</Button>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="text-xs">Início<Input aria-label="Início" type="time" value={item.startTime || ''} onChange={e => updateItem(dayIdx, itemIdx, { startTime: e.target.value })} /></label>
                        <label className="text-xs">Fim<Input aria-label="Fim" type="time" value={item.endTime || ''} onChange={e => updateItem(dayIdx, itemIdx, { endTime: e.target.value })} /></label>
                        <label className="text-xs">NET adulto / total<Input type="number" min={0} value={item.priceAdults} onChange={e => updateItem(dayIdx, itemIdx, { priceAdults: Number(e.target.value) })} /></label>
                        <label className="text-xs">NET criança<Input type="number" min={0} value={item.priceChildren} onChange={e => updateItem(dayIdx, itemIdx, { priceChildren: Number(e.target.value) })} /></label>
                        <label className="text-xs">Adultos / noites<Input type="number" min={0} value={item.numAdults} onChange={e => updateItem(dayIdx, itemIdx, { numAdults: Number(e.target.value) })} /></label>
                        <label className="text-xs">Crianças<Input type="number" min={0} value={item.numChildren} onChange={e => updateItem(dayIdx, itemIdx, { numChildren: Number(e.target.value) })} /></label>
                      </div>
                      <Select value={item.pricingType} onValueChange={v => updateItem(dayIdx, itemIdx, { pricingType: v as LeadCostItem['pricingType'] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="total">Total</SelectItem><SelectItem value="per_person">Por pessoa</SelectItem><SelectItem value="per_night">Por noite</SelectItem></SelectContent></Select>
                      <Select value={item.status} onValueChange={v => updateItem(dayIdx, itemIdx, { status: v as LeadCostItem['status'] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{STATUS_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent></Select>
                      <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold">NET {eur(item.netTotal)}</span><CostNoteDialog item={item} onUpdate={notes => updateItem(dayIdx, itemIdx, { notes })} /><Button size="icon" variant="ghost" title="Remover rubrica" onClick={() => removeItem(dayIdx, itemIdx)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
                    </div>)}
                  </div>}
                  {/* Table Header */}
                  <div className={cn("overflow-x-auto", templateMode && "hidden sm:block")}>
                    <table className="w-full text-[10px]">
                      {tableHead}
                      <Droppable droppableId={`cost-day-${dayIdx}`}>
                        {(dropProvided, dropSnapshot) => (
                          <tbody
                            ref={dropProvided.innerRef}
                            {...dropProvided.droppableProps}
                            className={cn(dropSnapshot.isDraggingOver && "bg-[hsl(var(--info)/0.05)]")}
                          >
                            {dayMainItems.map(renderRow)}
                            {dropProvided.placeholder}
                          </tbody>
                        )}
                      </Droppable>
                    </table>
                  </div>

                  {/* ✨ Opcionais — fora das somas do dia e do preço base */}
                  {dayOptItems.length > 0 && (
                    <div className="mt-4 rounded-lg border border-[hsl(var(--warning))]/40 bg-[hsl(var(--warning))]/10 p-3">
                      <p className="text-[11px] font-bold text-[hsl(var(--warning))] mb-2 flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" /> Opcionais
                        <span className="font-normal text-muted-foreground">— não somam ao preço do programa</span>
                      </p>
                      <div className={cn("overflow-x-auto", templateMode && "hidden sm:block")}>
                        <table className="w-full text-[10px]">
                          {tableHead}
                          <Droppable droppableId={`cost-opt-${dayIdx}`}>
                            {(dropProvided, dropSnapshot) => (
                              <tbody
                                ref={dropProvided.innerRef}
                                {...dropProvided.droppableProps}
                                className={cn(dropSnapshot.isDraggingOver && "bg-[hsl(var(--warning)/0.15)]")}
                              >
                                {dayOptItems.map(renderRow)}
                                {dropProvided.placeholder}
                              </tbody>
                            )}
                          </Droppable>
                        </table>
                      </div>
                      {dayOptActive.length > 0 && (
                        <div className="flex flex-wrap items-center justify-center gap-4 mt-2 text-xs pt-2 border-t border-[hsl(var(--warning))]/30">
                          <div className="text-center">
                            <p className="text-[10px] text-muted-foreground font-semibold">NET</p>
                            <p className="font-bold">{eur(dayOptNet)}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] text-muted-foreground font-semibold">Margem</p>
                            <p className="font-bold">{dayOptMargin.toFixed(2)}%</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] text-muted-foreground font-semibold">Lucro</p>
                            <p className="font-bold text-[hsl(var(--success))]">{eur(dayOptProfit)}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] text-muted-foreground font-semibold">PVP</p>
                            <p className="font-bold text-[hsl(var(--warning))]">{eur(dayOptPVP)}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}




                  {/* Day Subtotals */}
                  {dayActiveItems.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-4 mt-3 text-xs pt-2 border-t">
                      <div className="text-center">
                        <p className="text-[10px] text-muted-foreground font-semibold">NET</p>
                        <p className="font-bold">{eur(dayNet)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-muted-foreground font-semibold">Margem</p>
                        <p className="font-bold">{dayMargin.toFixed(2)}%</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-muted-foreground font-semibold">Lucro</p>
                        <p className="font-bold text-[hsl(var(--success))]">{eur(dayProfit)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-muted-foreground font-semibold">TOTAL</p>
                        <p className="font-bold">{eur(dayPVP)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>
      </DragDropContext>



      {/* Grand Totals — editable & dynamic (NET read-only) */}
      {(profitNotice || linesBelowTarget > 0) && (
        <div role="status" className="border border-warning/40 bg-warning-muted text-warning-foreground rounded-md p-3 text-xs space-y-1">
          {profitNotice && <p>⚠️ {profitNotice}</p>}
          {linesBelowTarget > 0 && <p>⚠️ {linesBelowTarget} linha(s) com markup abaixo do alvo da categoria (Alojamento {marginTargets.accommodation_markup}% · Itinerário {marginTargets.itinerary_markup}%). Apenas alerta.</p>}
        </div>
      )}
      {activeItems.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center items-end">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase font-semibold">Total NET</p>
              <p className="text-lg font-bold">{eur(grandNet)}</p>
              <p className="text-[9px] text-muted-foreground">somatório custos</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase font-semibold">Margem Média</p>
              <Input
                type="text"
                inputMode="decimal"
                value={editMargin !== '' ? editMargin : grandMargin.toFixed(1)}
                onFocus={() => { setEditShown(grandMargin.toFixed(1)); setEditMargin(grandMargin.toFixed(1)); }}
                onChange={e => setEditMargin(e.target.value)}
                onBlur={commitMargin}
                onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                className="h-9 text-lg font-bold text-center px-1"
                disabled={grandNet <= 0}
              />
              <p className="text-[9px] text-muted-foreground">% sobre NET</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase font-semibold">Lucro</p>
              <p className="text-lg font-bold text-[hsl(var(--success))]">{eur(grandProfit)}</p>
              <p className="text-[9px] text-muted-foreground">PVP − NET</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase font-semibold">TOTAL PVP</p>
              <Input
                type="text"
                inputMode="decimal"
                value={editPVP !== '' ? editPVP : grandPVP.toFixed(2)}
                onFocus={() => { setEditShown(grandPVP.toFixed(2)); setEditPVP(grandPVP.toFixed(2)); }}
                onChange={e => setEditPVP(e.target.value)}
                onBlur={commitPVP}
                onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                className="h-9 text-lg font-bold text-center text-[hsl(var(--info))] px-1"
              />
              <p className="text-[9px] text-muted-foreground">preço total</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase font-semibold">PVP / Pessoa</p>
              <Input
                type="text"
                inputMode="decimal"
                value={editPerPax !== '' ? editPerPax : pvpPerPax.toFixed(2)}
                onFocus={() => { setEditShown(pvpPerPax.toFixed(2)); setEditPerPax(pvpPerPax.toFixed(2)); }}
                onChange={e => setEditPerPax(e.target.value)}
                onBlur={commitPerPax}
                onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                className="h-9 text-lg font-bold text-center text-[hsl(var(--info))] px-1"
                disabled={totalPax <= 0}
              />
              <p className="text-[9px] text-muted-foreground">{totalPax} pax</p>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t grid gap-2 sm:grid-cols-2 text-xs">
            {([
              ['Alojamento', marginParts.accommodation_net, marginParts.accommodation_pvp, marginParts.accommodation_markup_percent, marginTargets.accommodation_markup],
              ['Itinerário & Experiências', marginParts.itinerary_net, marginParts.itinerary_pvp, marginParts.itinerary_markup_percent, marginTargets.itinerary_markup],
            ] as const).map(([label, n, p, m, t]) => (
              <div key={label} className="rounded-md bg-muted/40 p-2">
                <p className="font-semibold">{label} <span className="text-muted-foreground font-normal">· alvo {t}%</span></p>
                <p className="text-muted-foreground">NET {eur(n)} · PVP {eur(p)} · markup médio {m == null ? '—' : `${m.toFixed(1)}%`}</p>
              </div>
            ))}
            <div className="rounded-md bg-muted/40 p-2 sm:col-span-2 flex flex-wrap gap-x-4 gap-y-1">
              <span>Total NET {eur(grandNet)} · PVP {eur(grandPVP)}</span>
              <span className={profitNotice ? 'text-warning-foreground font-semibold' : 'text-[hsl(var(--success))] font-semibold'}>
                Lucro real {eur(grandProfit)} vs esperado {eur(marginParts.expected_profit_eur)} ({profitVsExpected >= 0 ? '+' : ''}{eur(profitVsExpected)})
              </span>
              <span className="text-muted-foreground">Margem combinada {combinedMargin.toFixed(2)}% sobre PVP (informativa)</span>
            </div>
          </div>
          {pvpOverride != null && (
            <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t text-[10px] text-muted-foreground">
              <span>PVP ajustado manualmente ({eur(computedPVP)} calculado)</span>
              <button onClick={resetOverride} className="text-[hsl(var(--info))] hover:underline font-medium">Repor cálculo</button>
            </div>
          )}
          {leadId && (
            <>
              <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t flex-wrap">
                <p className="text-[10px] text-muted-foreground">
                  Gera o link de pagamento WeTravel com base no PVP total ({eur(grandPVP)}).
                </p>
                <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => setPayLinkOpen(true)} disabled={grandPVP <= 0}>
                  <Link2 className="h-3 w-3" /> Criar link de pagamento
                </Button>
              </div>
              <PaymentLinksList leadId={leadId} />
            </>
          )}
        </div>
      )}

      {/* ✨ Pricing Opcionais — extras fora do preço base */}
      {optionalItems.length > 0 && (
        <div className="bg-card rounded-lg border border-[hsl(var(--warning))]/40 p-4 space-y-3">
          <p className="text-xs font-bold text-[hsl(var(--warning))] flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" /> Pricing Opcionais
          </p>
          <div className="space-y-2">
            {costingDays.map(day => {
              const opts = day.items.filter(i => i.status === 'opcionais');
              if (opts.length === 0) return null;
              return (
                <div key={day.day}>
                  <p className="text-[10px] uppercase font-semibold text-muted-foreground">
                    {isAccommodationDay(day) ? 'Alojamentos' : `Dia ${day.day} — ${day.title || 'Sem título'}`}
                  </p>
                  {opts.map(item => (
                    <div key={item.id} className="flex items-baseline justify-between gap-3 text-xs py-1 border-b border-border/30 last:border-0">
                      <span className="text-foreground">{item.description || '—'}</span>
                      <span className="shrink-0 font-semibold">
                        {eur(item.pvpTotal)}
                        {item.pricingType === 'per_person' && (
                          <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                            ({eur((item.priceAdults * (1 + item.marginPercent / 100)))} / pessoa)
                          </span>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-3 pt-2 border-t text-sm font-bold">
            <span>Total programa + opcionais</span>
            <span className="text-[hsl(var(--info))]">{eur((grandPVP + optionalsPVP))}</span>
          </div>
        </div>
      )}



      {leadId && (
        <PaymentLinkDialog
          open={payLinkOpen}
          onOpenChange={setPayLinkOpen}
          leadId={leadId}
          tripRef={leadCode || null}
          defaultTitle={`${leadCode ? leadCode + ' — ' : ''}${clientName || destination || 'Your Tours Portugal'}`.slice(0, 70)}
          defaultAmount={Math.round(grandPVP * 100) / 100}
          defaultStartDate={startDate || null}
          defaultEndDate={endDate || null}
        />
      )}

      <CostingSmartImportDialog
        open={smartImportOpen}
        onOpenChange={setSmartImportOpen}
        pax={pax}
        paxChildren={paxChildren}
        onConfirm={applySmartImport}
      />

      <SupplierExperiencePicker
        open={!!expPicker}
        onOpenChange={(o) => { if (!o) setExpPicker(null); }}
        supplierName={expPicker?.supplier}
        onPick={applyExperience}
      />


    </div>

  );
};

export { plannerToCosting };
export default LeadCostingEditor;
