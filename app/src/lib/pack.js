// Pure acceptance-pack logic: building lines, client decisions, the seal and
// the invoice export. No Forge imports, so every rule here is unit-tested.
import { createHash } from 'node:crypto';
import { proofStrength } from './evidence.js';

export const LINE = { PENDING: 'pending', ACCEPTED: 'accepted', DISPUTED: 'disputed' };
export const PACK = { DRAFT: 'draft', SENT: 'sent', PARTIAL: 'partial', COUNTERSIGNED: 'countersigned' };

/** Resolve a period string to an inclusive [from, to] date range (YYYY-MM-DD). */
export function resolvePeriod(period, now = new Date()) {
  const p = String(period || '').trim().toLowerCase();
  let y = now.getUTCFullYear();
  let m = now.getUTCMonth(); // 0-based
  if (p === 'last-month' || p === 'last month' || p === 'previous') {
    m -= 1;
    if (m < 0) { m = 11; y -= 1; }
  } else if (/^\d{4}-\d{2}$/.test(p)) {
    y = Number(p.slice(0, 4));
    m = Number(p.slice(5, 7)) - 1;
    if (m < 0 || m > 11) throw new Error('Period must be a month as YYYY-MM, for example 2026-12.');
  } else if (/^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(p)) {
    const [from, to] = p.split('..');
    if (from > to) throw new Error('The period starts after it ends.');
    return { from, to, label: `${from} to ${to}` };
  } else if (p && p !== 'this-month' && p !== 'current') {
    throw new Error('Period must be YYYY-MM, "last-month", or a range like 2026-12-01..2026-12-15.');
  }
  const from = new Date(Date.UTC(y, m, 1));
  const to = new Date(Date.UTC(y, m + 1, 0));
  const iso = (d) => d.toISOString().slice(0, 10);
  const label = from.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return { from: iso(from), to: iso(to), label };
}

export function roundHours(seconds) {
  if (!seconds || seconds < 0) return 0;
  return Math.round((seconds / 3600) * 4) / 4; // nearest quarter hour
}

export function money(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

/**
 * Turn finished work items into pack lines.
 * issues: [{ key, id, summary, resolved, assignee, timeSpentSeconds, issueType, evidence }]
 * settings: { mode: 'time'|'fixed', hourlyRate, fixedFee }
 */
export function buildLines(issues, settings = {}) {
  const mode = settings.mode === 'fixed' ? 'fixed' : 'time';
  const rate = Number(settings.hourlyRate) || 0;
  const fee = Number(settings.fixedFee) || 0;
  return issues.map((i) => {
    const hours = roundHours(i.timeSpentSeconds);
    const amount = mode === 'time' ? money(hours * rate) : money(fee);
    return {
      id: i.key,
      issueKey: i.key,
      issueId: String(i.id || ''),
      title: i.summary || i.key,
      clientSummary: i.summary || '',
      issueType: i.issueType || null,
      doneAt: i.resolved || null,
      deliveredBy: i.assignee || null,
      hours,
      amount,
      evidence: i.evidence || [],
      proof: proofStrength(i.evidence || []),
      status: LINE.PENDING,
      clientNote: null,
      decidedAt: null,
      decidedBy: null,
      disputeIssueKey: null,
      invoicedAt: null,
    };
  });
}

export function totals(pack) {
  const lines = pack.lines || [];
  const sum = (f) => money(lines.filter(f).reduce((a, l) => a + (Number(l.amount) || 0), 0));
  const count = (s) => lines.filter((l) => l.status === s).length;
  return {
    lines: lines.length,
    accepted: count(LINE.ACCEPTED),
    disputed: count(LINE.DISPUTED),
    pending: count(LINE.PENDING),
    hours: Math.round(lines.reduce((a, l) => a + (Number(l.hours) || 0), 0) * 100) / 100,
    amount: sum(() => true),
    amountAccepted: sum((l) => l.status === LINE.ACCEPTED),
    amountDisputed: sum((l) => l.status === LINE.DISPUTED),
    amountPending: sum((l) => l.status === LINE.PENDING),
    weakProof: lines.filter((l) => (l.proof || 0) === 0).length,
  };
}

/** The pack's status follows from its lines once it has been sent. */
export function deriveStatus(pack) {
  if (!pack.sent) return PACK.DRAFT;
  if (pack.seal) return PACK.COUNTERSIGNED;
  const t = totals(pack);
  if (t.accepted + t.disputed > 0) return PACK.PARTIAL;
  return PACK.SENT;
}

/** The exact content the client signs: what was delivered and what it costs. */
export function canonicalContent(pack) {
  return JSON.stringify({
    id: pack.id,
    projectKey: pack.projectKey,
    period: pack.period,
    currency: pack.currency,
    lines: (pack.lines || []).map((l) => ({
      issueKey: l.issueKey,
      clientSummary: l.clientSummary,
      hours: l.hours,
      amount: l.amount,
      evidence: (l.evidence || []).map((e) => e.url || e.title),
    })),
  });
}

export function fingerprint(pack) {
  return createHash('sha256').update(canonicalContent(pack)).digest('hex');
}

/** Agency edits are only allowed while the pack is a draft. */
export function editLine(pack, lineId, patch) {
  if (pack.sent) throw new Error('This pack was already sent to the client, so its lines are locked. Draft a new pack to change them.');
  const line = (pack.lines || []).find((l) => l.id === lineId);
  if (!line) throw new Error(`No line ${lineId} in this pack.`);
  if (patch.clientSummary !== undefined) {
    const s = String(patch.clientSummary).trim();
    if (!s) throw new Error('The client-facing summary cannot be empty.');
    line.clientSummary = s.slice(0, 500);
  }
  if (patch.amount !== undefined) {
    const a = Number(patch.amount);
    if (!Number.isFinite(a) || a < 0) throw new Error('Amount must be zero or more.');
    line.amount = money(a);
  }
  if (patch.hours !== undefined) {
    const h = Number(patch.hours);
    if (!Number.isFinite(h) || h < 0) throw new Error('Hours must be zero or more.');
    line.hours = Math.round(h * 4) / 4;
  }
  return pack;
}

export function removeLine(pack, lineId) {
  if (pack.sent) throw new Error('This pack was already sent, so its lines are locked.');
  pack.lines = (pack.lines || []).filter((l) => l.id !== lineId);
  return pack;
}

/** A client accepts or disputes one line. */
export function decideLine(pack, { lineId, decision, note, by, at = new Date().toISOString() }) {
  if (!pack.sent) throw new Error('This pack has not been sent to you yet.');
  if (pack.seal) throw new Error('This pack is already countersigned, so decisions are final.');
  const line = (pack.lines || []).find((l) => l.id === lineId);
  if (!line) throw new Error('That line is not in this pack.');
  if (decision !== LINE.ACCEPTED && decision !== LINE.DISPUTED && decision !== LINE.PENDING) {
    throw new Error('Decision must be accepted, disputed or pending.');
  }
  const clean = note == null ? '' : String(note).trim();
  if (decision === LINE.DISPUTED && clean.length < 5) {
    throw new Error('Tell the agency what is wrong (a few words at least), so they can fix it.');
  }
  line.status = decision;
  line.clientNote = decision === LINE.PENDING ? null : clean.slice(0, 2000) || null;
  line.decidedAt = decision === LINE.PENDING ? null : at;
  line.decidedBy = decision === LINE.PENDING ? null : by || null;
  pack.status = deriveStatus(pack);
  return line;
}

/**
 * Countersign: allowed only when every line has a decision. The seal binds the
 * signer to a fingerprint of exactly what was sent.
 */
export function seal(pack, { signerName, accountId, at = new Date().toISOString() }) {
  if (!pack.sent) throw new Error('This pack has not been sent yet.');
  if (pack.seal) throw new Error('This pack is already countersigned.');
  const name = String(signerName || '').trim();
  if (name.length < 2) throw new Error('Type your full name to countersign.');
  const t = totals(pack);
  if (t.pending > 0) throw new Error(`Decide every line first: ${t.pending} still waiting.`);
  const sentFingerprint = pack.sent.fingerprint;
  if (sentFingerprint && sentFingerprint !== fingerprint(pack)) {
    throw new Error('This pack changed after it was sent, so it cannot be countersigned. Ask the agency to send it again.');
  }
  pack.seal = {
    signerName: name.slice(0, 120),
    accountId: accountId || null,
    at,
    fingerprint: fingerprint(pack),
    accepted: t.accepted,
    disputed: t.disputed,
    amountAccepted: t.amountAccepted,
  };
  pack.status = PACK.COUNTERSIGNED;
  return pack.seal;
}

function csvCell(v) {
  const s = v == null ? '' : String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; // no spreadsheet formula injection
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** Invoice-ready CSV of accepted lines only. */
export function invoiceCsv(pack, { onlyNotInvoiced = false } = {}) {
  const rows = (pack.lines || []).filter((l) => l.status === LINE.ACCEPTED && (!onlyNotInvoiced || !l.invoicedAt));
  const header = ['Pack', 'Period', 'Work item', 'Deliverable', 'Delivered by', 'Done', 'Hours', `Amount (${pack.currency || 'USD'})`, 'Accepted at', 'Accepted by', 'Proof'];
  const lines = rows.map((l) => [
    pack.title,
    pack.period && pack.period.label,
    l.issueKey,
    l.clientSummary,
    l.deliveredBy && l.deliveredBy.displayName,
    l.doneAt ? String(l.doneAt).slice(0, 10) : '',
    l.hours,
    l.amount.toFixed(2),
    l.decidedAt ? String(l.decidedAt).slice(0, 10) : '',
    pack.seal ? pack.seal.signerName : '',
    (l.evidence || []).filter((e) => e.url).map((e) => e.url).join(' '),
  ]);
  const total = money(rows.reduce((a, l) => a + l.amount, 0));
  lines.push(['', '', '', 'Total accepted', '', '', '', total.toFixed(2), '', '', '']);
  return [header, ...lines].map((r) => r.map(csvCell).join(',')).join('\n');
}

export function markInvoiced(pack, at = new Date().toISOString()) {
  let n = 0;
  for (const l of pack.lines || []) {
    if (l.status === LINE.ACCEPTED && !l.invoicedAt) { l.invoicedAt = at; n += 1; }
  }
  return n;
}

/** What the client portal may see: no internal hours notes, no agency ids. */
export function clientView(pack) {
  return {
    id: pack.id,
    title: pack.title,
    agencyName: pack.agencyName || null,
    period: pack.period,
    currency: pack.currency,
    message: pack.message || null,
    status: deriveStatus(pack),
    sentAt: pack.sent ? pack.sent.at : null,
    seal: pack.seal ? { signerName: pack.seal.signerName, at: pack.seal.at, fingerprint: pack.seal.fingerprint } : null,
    lines: (pack.lines || []).map((l) => ({
      id: l.id,
      issueKey: l.issueKey,
      summary: l.clientSummary,
      doneAt: l.doneAt,
      deliveredBy: l.deliveredBy ? l.deliveredBy.displayName : null,
      hours: l.hours,
      amount: l.amount,
      evidence: (l.evidence || []).map((e) => ({ kind: e.kind, title: e.title, url: e.url, items: e.items })),
      status: l.status,
      clientNote: l.clientNote,
      decidedAt: l.decidedAt,
    })),
    totals: totals(pack),
  };
}

export function newPackId(projectKey, now = Date.now()) {
  return `${String(projectKey).toUpperCase()}-${now.toString(36).toUpperCase()}`;
}
