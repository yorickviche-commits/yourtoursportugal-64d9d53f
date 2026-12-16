/** External destinations must not be interpreted as relative itinerary routes. */
export function normalizeProposalUrl(value: string | null | undefined): string {
  const url = (value || '').trim();
  if (!url || url.startsWith('#') || url.startsWith('/') && !url.startsWith('//')) return url;
  if (url.startsWith('//')) return `https:${url}`;
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (/^[a-z][a-z\d+.-]*:/i.test(url)) return ''; // Do not allow executable URLs.
  return `https://${url}`;
}

export function proposalLinkProps(value: string | null | undefined) {
  const href = normalizeProposalUrl(value);
  return { href, target: '_blank', rel: 'noopener noreferrer' } as const;
}