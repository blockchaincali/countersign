import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolvePeriod, buildLines, totals, deriveStatus, editLine, removeLine, decideLine, seal,
  fingerprint, invoiceCsv, markInvoiced, clientView, LINE, PACK,
} from '../src/lib/pack.js';

const issues = [
  { key: 'ACME-1', id: '1', summary: 'Checkout', resolved: '2026-12-03T10:00:00Z', assignee: { displayName: 'Ada' }, timeSpentSeconds: 14 * 3600, evidence: [{ kind: 'pr', url: 'https://github.com/a/b/pull/1', title: 'b #1' }] },
  { key: 'ACME-2', id: '2', summary: 'Emails', resolved: '2026-12-05T10:00:00Z', assignee: null, timeSpentSeconds: 6.4 * 3600, evidence: [] },
];

function sentPack() {
  const pack = { id: 'ACME-X', projectKey: 'ACME', title: 'Acme · December 2026', period: { label: 'December 2026' }, currency: 'USD', lines: buildLines(issues, { mode: 'time', hourlyRate: 100 }) };
  pack.sent = { at: '2026-12-31', requestKey: 'CL-1', customer: { accountId: 'client' } };
  pack.sent.fingerprint = fingerprint(pack);
  return pack;
}

test('periods: months, last month and ranges', () => {
  const now = new Date(Date.UTC(2026, 0, 15));
  assert.deepEqual(resolvePeriod('2026-12', now), { from: '2026-12-01', to: '2026-12-31', label: 'December 2026' });
  assert.equal(resolvePeriod('last-month', now).from, '2025-12-01');
  assert.equal(resolvePeriod('', now).to, '2026-01-31');
  assert.equal(resolvePeriod('2026-02', now).to, '2026-02-28');
  assert.deepEqual(resolvePeriod('2026-12-01..2026-12-15', now), { from: '2026-12-01', to: '2026-12-15', label: '2026-12-01 to 2026-12-15' });
  assert.throws(() => resolvePeriod('december', now));
  assert.throws(() => resolvePeriod('2026-12-15..2026-12-01', now));
});

test('time pricing rounds hours to the quarter and prices each line', () => {
  const lines = buildLines(issues, { mode: 'time', hourlyRate: 100 });
  assert.equal(lines[0].hours, 14);
  assert.equal(lines[0].amount, 1400);
  assert.equal(lines[1].hours, 6.5);
  assert.equal(lines[1].amount, 650);
  assert.equal(lines[0].proof, 1);
  assert.equal(lines[1].proof, 0);
  assert.ok(lines.every((l) => l.status === LINE.PENDING));
});

test('fixed pricing uses the fee per deliverable', () => {
  const lines = buildLines(issues, { mode: 'fixed', fixedFee: 500 });
  assert.deepEqual(lines.map((l) => l.amount), [500, 500]);
});

test('drafts can be edited; sent packs are locked', () => {
  const pack = { lines: buildLines(issues, { mode: 'time', hourlyRate: 100 }) };
  editLine(pack, 'ACME-1', { clientSummary: 'One-page checkout', amount: 1200 });
  assert.equal(pack.lines[0].clientSummary, 'One-page checkout');
  assert.equal(pack.lines[0].amount, 1200);
  assert.throws(() => editLine(pack, 'ACME-1', { clientSummary: '  ' }));
  assert.throws(() => editLine(pack, 'ACME-1', { amount: -1 }));
  removeLine(pack, 'ACME-2');
  assert.equal(pack.lines.length, 1);
  pack.sent = { at: 'x' };
  assert.throws(() => editLine(pack, 'ACME-1', { amount: 1 }), /locked/);
  assert.throws(() => removeLine(pack, 'ACME-1'), /locked/);
});

test('client decisions drive the pack status; disputes need a reason', () => {
  const pack = sentPack();
  assert.equal(deriveStatus(pack), PACK.SENT);
  assert.throws(() => decideLine(pack, { lineId: 'ACME-2', decision: LINE.DISPUTED, note: 'no' }), /what is wrong/);
  decideLine(pack, { lineId: 'ACME-1', decision: LINE.ACCEPTED, by: 'client' });
  assert.equal(deriveStatus(pack), PACK.PARTIAL);
  decideLine(pack, { lineId: 'ACME-2', decision: LINE.DISPUTED, note: 'German template is missing', by: 'client' });
  const t = totals(pack);
  assert.equal(t.accepted, 1);
  assert.equal(t.disputed, 1);
  assert.equal(t.amountAccepted, 1400);
  assert.equal(t.amountDisputed, 650);
  assert.throws(() => decideLine(pack, { lineId: 'NOPE', decision: LINE.ACCEPTED }));
  assert.throws(() => decideLine(pack, { lineId: 'ACME-1', decision: 'maybe' }));
});

test('countersigning needs every line decided and a name, then is final', () => {
  const pack = sentPack();
  decideLine(pack, { lineId: 'ACME-1', decision: LINE.ACCEPTED });
  assert.throws(() => seal(pack, { signerName: 'Grace Hopper' }), /1 still waiting/);
  decideLine(pack, { lineId: 'ACME-2', decision: LINE.ACCEPTED });
  assert.throws(() => seal(pack, { signerName: ' ' }), /full name/);
  const s = seal(pack, { signerName: 'Grace Hopper', accountId: 'client', at: '2027-01-02T00:00:00Z' });
  assert.equal(s.fingerprint, pack.sent.fingerprint);
  assert.equal(s.amountAccepted, 2050);
  assert.equal(deriveStatus(pack), PACK.COUNTERSIGNED);
  assert.throws(() => decideLine(pack, { lineId: 'ACME-1', decision: LINE.DISPUTED, note: 'changed my mind' }), /final/);
  assert.throws(() => seal(pack, { signerName: 'Again' }), /already/);
});

test('a pack changed after sending cannot be countersigned', () => {
  const pack = sentPack();
  pack.lines.forEach((l) => { l.status = LINE.ACCEPTED; });
  pack.lines[0].amount = 99999; // tampered with in storage
  assert.throws(() => seal(pack, { signerName: 'Grace Hopper' }), /changed after it was sent/);
});

test('client decisions do not change the fingerprint', () => {
  const pack = sentPack();
  const before = fingerprint(pack);
  decideLine(pack, { lineId: 'ACME-1', decision: LINE.ACCEPTED });
  assert.equal(fingerprint(pack), before);
});

test('invoice CSV holds accepted lines only, escapes cells and blocks formulas', () => {
  const pack = sentPack();
  pack.lines[0].clientSummary = '=HYPERLINK("x"), "quoted"';
  decideLine(pack, { lineId: 'ACME-1', decision: LINE.ACCEPTED });
  decideLine(pack, { lineId: 'ACME-2', decision: LINE.DISPUTED, note: 'Not finished yet' });
  const csv = invoiceCsv(pack);
  assert.match(csv, /ACME-1/);
  assert.doesNotMatch(csv, /ACME-2/);
  assert.match(csv, /"'=HYPERLINK\(""x""\), ""quoted"""/);
  assert.match(csv, /Total accepted,,,,1400\.00/);
  assert.equal(markInvoiced(pack), 1);
  assert.equal(markInvoiced(pack), 0);
  assert.doesNotMatch(invoiceCsv(pack, { onlyNotInvoiced: true }), /ACME-1/);
});

test('the client view hides agency-internal fields', () => {
  const pack = sentPack();
  pack.lines[0].deliveredBy = { accountId: 'secret-id', displayName: 'Ada' };
  const v = clientView(pack);
  assert.equal(v.lines[0].deliveredBy, 'Ada');
  assert.ok(!JSON.stringify(v).includes('secret-id'));
  assert.equal(v.totals.lines, 2);
});
