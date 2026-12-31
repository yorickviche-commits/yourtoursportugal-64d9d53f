import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const rpc = vi.fn().mockResolvedValue({ data: { changed: true }, error: null });
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: any[]) => rpc(...a), from: vi.fn() } }));

import LeadVersionBar from '../LeadVersionBar';

const versions = [0, 1, 2].map(v => ({ id: `id${v}`, lead_id: 'L', version: v, name: `V${v}`, general_data: {}, created_at: '' }));
const renderBar = (selected: number, onSelect = vi.fn()) => render(
  <QueryClientProvider client={new QueryClient()}>
    <LeadVersionBar leadId="L" versions={versions as any} liveVersion={1} selectedVersion={selected}
      onSelect={onSelect} editingArchived={false} onToggleEditArchived={vi.fn()} />
  </QueryClientProvider>,
);

describe('Tornar LIVE', () => {
  beforeEach(() => rpc.mockClear());

  it('aparece em cada versão que não é LIVE e junto a "Editar esta versão"', () => {
    renderBar(2);
    // V0 e V2 nas etiquetas + o botão da barra da versão arquivada; nunca na V1 (LIVE).
    expect(screen.getAllByRole('button', { name: 'Tornar LIVE' })).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Editar esta versão' })).toBeInTheDocument();
  });

  it('não aparece quando a versão selecionada é a LIVE', () => {
    renderBar(1);
    expect(screen.getAllByRole('button', { name: 'Tornar LIVE' })).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Editar esta versão' })).toBeNull();
  });

  it('só promove depois de confirmar', async () => {
    const onSelect = vi.fn();
    renderBar(2, onSelect);
    fireEvent.click(screen.getAllByRole('button', { name: 'Tornar LIVE' })[2]);
    expect(rpc).not.toHaveBeenCalled();
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('Tornar V2 a versão LIVE?');
    expect(dialog).toHaveTextContent('Os pagamentos registados e os links de pagamento mantêm-se');
    fireEvent.click(screen.getAllByRole('button', { name: 'Tornar LIVE' }).find(b => dialog.contains(b))!);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('set_live_version', { p_lead_id: 'L', p_version: 2 }));
    await waitFor(() => expect(onSelect).toHaveBeenCalledWith(2));
  });
});
