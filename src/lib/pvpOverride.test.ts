import { describe, expect, it } from 'vitest';
import { committedMarginPvp, committedPerPaxPvp, committedTotalPvp, effectiveTotalPvp } from './pvpOverride';

describe('PVP total manual', () => {
  it('guarda o TOTAL PVP exatamente como foi escrito', () => {
    expect(committedTotalPvp('25985.46', '25985.43')).toBe(25985.46);
    expect(committedTotalPvp('25985,46', '25985.43')).toBe(25985.46);
  });

  it('sair da caixa PVP / Pessoa sem alterar não recalcula o total (9 pax)', () => {
    const perPaxShown = (25985.46 / 9).toFixed(2); // 2887.27
    expect(perPaxShown).toBe('2887.27');
    expect(committedPerPaxPvp(perPaxShown, perPaxShown, 9)).toBeUndefined();
  });

  it('alterar o PVP / Pessoa recalcula o total', () => {
    expect(committedPerPaxPvp('2900', '2887.27', 9)).toBe(26100);
  });

  it('sair das caixas TOTAL PVP e Margem sem alterar não muda nada', () => {
    expect(committedTotalPvp('25985.46', '25985.46')).toBeUndefined();
    expect(committedMarginPvp('30.00', '30.00', 19988.82)).toBeUndefined();
    expect(committedMarginPvp('35', '30.00', 1000)).toBe(1350);
  });

  it('o valor manual prevalece sobre o calculado em todo o lado', () => {
    expect(effectiveTotalPvp(25985.46, 25985.43)).toBe(25985.46);
    expect(effectiveTotalPvp(null, 25985.43)).toBe(25985.43);
  });
});
