// Development-only stand-in for @forge/bridge, used by `vite --mode mock`
// to preview the screens with sample data outside Atlassian.
const q = new URLSearchParams(location.search);
const mode = q.get('mode') || 'project';
const ev = (kind, title, url) => ({ kind, title, url });
const crit = (items) => ({ kind: 'criteria', title: `${items.filter((i) => i.done).length} of ${items.length} criteria checked`, url: null, items });
const L = (id, s, h, a, evidence, status = 'pending', note = null, who = 'Ada Okafor') => ({ id, issueKey: id, issueId: id, title: s, clientSummary: s, summary: s, doneAt: '2026-12-1' + (id.length % 9) + 'T10:00:00Z', deliveredBy: mode === 'portal' ? who : { displayName: who }, hours: h, amount: a, evidence, proof: Math.min(3, new Set(evidence.map((e) => e.kind)).size), status, clientNote: note, decidedAt: status !== 'pending' ? '2026-12-30T10:00:00Z' : null, disputeIssueKey: status === 'disputed' ? 'NW-58' : null });
const lines = (decided) => [
  L('NW-41', 'One-page checkout with saved cards', 14, 1330, [crit([{ text: 'Guest and signed-in checkout on one page', done: true }, { text: 'Saved cards for returning buyers', done: true }, { text: 'Works on mobile Safari and Chrome', done: true }]), ev('pr', 'storefront #42 · One-page checkout', 'https://github.com/x/y/pull/42'), ev('deploy', 'Deployment to production', 'https://x.vercel.app'), ev('loom', 'Loom: checkout walkthrough', 'https://www.loom.com/share/x')], decided ? 'accepted' : 'pending'),
  L('NW-44', 'Order confirmation emails in four languages', 6.5, 617.5, [ev('pr', 'storefront #45 · Localised order emails', 'https://github.com/x/y/pull/45')], decided ? 'disputed' : 'pending', decided ? 'The German template still shows English subject lines.' : null, 'Tomás Reyes'),
  L('NW-47', 'Search: typo tolerance and filters', 11, 1045, [crit([{ text: '"sneekers" finds sneakers', done: true }, { text: 'Filter by size and colour', done: true }]), ev('pr', 'storefront #47 · Search relevance', 'https://github.com/x/y/pull/47'), ev('doc', 'Search tuning notes', 'https://x.atlassian.net/wiki/x/1')], decided ? 'accepted' : 'pending'),
  L('NW-49', 'Accessibility fixes from the November audit', 8, 760, [ev('loom', 'Loom: before and after', 'https://www.loom.com/share/y')], 'pending', null, 'Mei Lin'),
  L('NW-51', 'Admin: export orders to CSV', 3.5, 332.5, [], 'pending'),
];
const tot = (ls) => { const s = (f) => ls.filter(f).reduce((a, l) => a + l.amount, 0); return { lines: ls.length, accepted: ls.filter((l) => l.status === 'accepted').length, disputed: ls.filter((l) => l.status === 'disputed').length, pending: ls.filter((l) => l.status === 'pending').length, hours: ls.reduce((a, l) => a + l.hours, 0), amount: s(() => 1), amountAccepted: s((l) => l.status === 'accepted'), amountDisputed: s((l) => l.status === 'disputed'), amountPending: s((l) => l.status === 'pending'), weakProof: ls.filter((l) => !l.proof).length }; };
const sentPack = () => { const ls = lines(true); return { id: 'NW-PACK1', projectKey: 'NW', title: 'Northwind Storefront · December 2026', agencyName: 'Northwind Studio', period: { label: 'December 2026' }, currency: 'USD', lines: ls, status: 'partial', totals: tot(ls), sent: { at: '2026-12-31T09:00:00Z', requestKey: 'CLIENT-12', customer: { displayName: 'Maya Chen' } }, seal: null, message: 'Here is everything we shipped in December. Each item links to the work itself.' }; };
const draftPack = () => { const ls = lines(false); return { id: 'NW-DRAFT', projectKey: 'NW', title: 'Northwind Storefront · January 2027', agencyName: 'Northwind Studio', period: { label: 'January 2027' }, currency: 'USD', lines: ls, status: 'draft', totals: tot(ls), sent: null, seal: null }; };
const issuesPreview = () => lines(false).map((l) => ({ key: l.issueKey, id: l.issueKey, summary: l.title, resolved: l.doneAt, assignee: l.deliveredBy, timeSpentSeconds: l.hours * 3600, evidence: l.evidence }));
const summ = (p) => ({ id: p.id, title: p.title, currency: p.currency, status: p.status, totals: p.totals, sent: p.sent });
let portalPack = (() => { const p = sentPack(); p.lines[3].status = 'pending'; return { ...p, totals: tot(p.lines) }; })();

export const view = { getContext: async () => ({}), theme: { enable: async () => { if (q.get('dark')) document.documentElement.dataset.colorMode = 'dark'; } } };
export const router = { open: async () => {} };
export async function invoke(name, payload) {
  await new Promise((r) => setTimeout(r, 120));
  const ok = (data) => ({ ok: true, data });
  switch (name) {
    case 'bootstrap':
      if (mode === 'portal') return ok({ mode: 'portal', requestKey: 'CLIENT-12', canDecide: true, pack: portalPack });
      if (mode === 'issue') return ok({ mode: 'issue', issueKey: 'NW-44', line: { ...lines(true)[1] }, pack: { id: 'x', title: 'Northwind Storefront · December 2026', status: 'partial', currency: 'USD', requestKey: 'CLIENT-12' } });
      return ok({ mode: 'project', projectKey: 'NW', settings: { mode: 'time', hourlyRate: 95, currency: 'USD', agencyName: 'Northwind Studio' }, packs: [summ(sentPack()), summ({ ...draftPack(), title: 'Northwind Storefront · November 2026', status: 'countersigned', totals: { ...tot(lines(true)), accepted: 5, disputed: 0, pending: 0 }, sent: { requestKey: 'CLIENT-9' } })] });
    case 'preview': return ok({ period: { label: 'January 2027' }, issues: issuesPreview(), graph: { artifacts: 7 } });
    case 'getPack': return ok(q.get('pack') === 'draft' ? draftPack() : sentPack());
    case 'serviceDesks': return ok([{ id: '1', name: 'Client portal', projectKey: 'CLIENT' }]);
    case 'requestTypes': return ok([{ id: '10', name: 'Review delivered work' }]);
    case 'decide': {
      const l = portalPack.lines.find((x) => x.id === payload.lineId); l.status = payload.decision; l.clientNote = payload.note || null;
      portalPack = { ...portalPack, totals: tot(portalPack.lines) }; return ok(portalPack);
    }
    case 'countersign': portalPack = { ...portalPack, status: 'countersigned', seal: { signerName: payload.signerName, at: new Date().toISOString(), fingerprint: '9f2c4e81b07d5a3c6e19f0a2d48b7c51e3f6a9d02b4c8e17f5a3d9c6b2e0f418' } }; return ok(portalPack);
    default: return ok({});
  }
}
