import { describe, expect, it } from 'vitest';
import { normalizeProposalUrl, proposalLinkProps } from './proposalLinks';

describe('client itinerary external links', () => {
  it('opens external links separately without access to the itinerary window', () => {
    expect(proposalLinkProps('maps.app.goo.gl/hotel')).toEqual({
      href: 'https://maps.app.goo.gl/hotel', target: '_blank', rel: 'noopener noreferrer',
    });
  });
  it('preserves existing destinations and normalizes protocol-relative URLs for PDFs', () => {
    expect(normalizeProposalUrl(' https://example.com/a?q=1 ')).toBe('https://example.com/a?q=1');
    expect(normalizeProposalUrl('//example.com/a')).toBe('https://example.com/a');
    expect(normalizeProposalUrl('mailto:reservas@yourtours.pt')).toBe('mailto:reservas@yourtours.pt');
    expect(normalizeProposalUrl('tel:+351919473029')).toBe('tel:+351919473029');
  });
  it('leaves section navigation intact and refuses executable destinations', () => {
    expect(normalizeProposalUrl('#day-1')).toBe('#day-1');
    expect(normalizeProposalUrl('javascript:alert(1)')).toBe('');
    expect(normalizeProposalUrl('data:text/html,test')).toBe('');
  });
});