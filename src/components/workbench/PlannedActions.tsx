import { preparedObject, type Decision } from '@/lib/decisions';

export type PlannedAction = { step: string; target?: string; when?: string; irreversible?: boolean };
const hm = (d: Date) => d.toLocaleTimeString('pt-PT', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' });
const box = (d: Decision) => d.side === 'ops' ? 'operations@' : 'reservas@';

/** Fixed fallback per kind when the agent did not send prepared.planned_actions. */
export function plannedActionsFor(d: Decision, sendAt?: string): { steps: PlannedAction[]; not: string[] } {
  const p = preparedObject(d.prepared);
  const ref = d.yt_ref || 'file';
  if (Array.isArray(p.planned_actions) && p.planned_actions.length) {
    return { steps: p.planned_actions.filter((a: any) => a && a.step).map((a: any) => ({ step: String(a.step), target: a.target ? String(a.target) : undefined, when: a.when ? String(a.when) : undefined, irreversible: !!a.irreversible })), not: Array.isArray(p.not_happening) ? p.not_happening.map(String) : [] };
  }
  const at = sendAt ? new Date(sendAt) : new Date(Date.now() + 30 * 60000);
  const when = `${hm(at)}${sendAt ? '' : ' (+30 min)'}`;
  const to = p.to || (d.kind === 'client_email' ? 'cliente' : 'fornecedor');
  switch (d.kind) {
    case 'client_email': return { steps: [{ step: `Email enviado de ${box(d)} para ${to}`, target: p.subject, when, irreversible: true }, { step: `Registo na timeline da ${ref}` }], not: ['não cria link de pagamento', 'não fatura'] };
    case 'fse_email': return { steps: [{ step: `Email enviado de ${box(d)} para ${to}`, target: p.subject, when, irreversible: true }, { step: `Registo na timeline da ${ref}` }], not: ['não envia nada ao cliente', 'não cria link de pagamento'] };
    case 'payment_link': return { steps: [{ step: `Link de pagamento criado para ${ref}`, target: p.amount_eur != null ? `${p.amount_eur} €` : p.description, when: 'agora', irreversible: true }, { step: `Registo nos pagamentos da ${ref}` }], not: ['não envia o link ao cliente', 'não fatura'] };
    case 'finance_item': return { steps: [{ step: 'Item aprovado para o Tesoureiro executar', target: ref, when: 'agora', irreversible: true }], not: ['não executa o pagamento nesta ação'] };
    case 'task': return { steps: [{ step: `Tarefa marcada como tratada na ${ref}`, when: 'agora' }], not: ['não envia emails', 'não cria link de pagamento'] };
    default: return { steps: [{ step: `Alerta marcado como tratado na ${ref}`, target: p.next_step, when: 'agora' }], not: ['não envia emails', 'não cria link de pagamento'] };
  }
}

export function PlannedActions({ decision: d, sendAt }: { decision: Decision; sendAt?: string }) {
  const { steps, not } = plannedActionsFor(d, sendAt);
  const r = preparedObject(d.execution_result);
  const done = ['executed', 'failed'].includes(d.status);
  const results: any[] = Array.isArray(r.steps) ? r.steps : [];
  const mark = (i: number) => {
    const s = results[i];
    const ok = s ? s.ok !== false && s.status !== 'failed' : d.status === 'executed';
    const at = s?.at || d.executed_at || d.updated_at;
    return <span className={ok ? 'text-success' : 'text-destructive'}>{ok ? '✓' : '✗'}{at ? ` ${hm(new Date(at))}` : ''}{!ok && s?.detail ? ` (${s.detail})` : ''} </span>;
  };
  return <div className="rounded-md border border-border bg-muted/40 p-2 text-xs space-y-1 min-w-0">
    <p className="font-medium">{done ? 'Executado:' : 'Ao validar, acontece:'}</p>
    <ol className="list-decimal pl-4 space-y-0.5">{steps.map((a, i) => <li key={i} className="break-words">
      {done && mark(i)}{a.irreversible && <span title="Irreversível / cliente ou dinheiro">⚠ </span>}{a.step}{a.target ? ` — ${a.target}` : ''}{a.when ? ` · ${a.when}` : ''}
    </li>)}</ol>
    {!done && not.length > 0 && <p className="text-muted-foreground break-words">Não acontece: {not.join(' · ')}</p>}
  </div>;
}
