// Rovo agent actions, also exposed to outside AI clients through rovo:mcp.
// Read-only except draft-acceptance-pack, which only ever creates a DRAFT:
// sending to a client is a person's decision, made on the Countersign page.
import * as core from './core.js';
import * as store from './services/store.js';
import * as jira from './services/jira.js';
import { totals, deriveStatus, LINE } from './lib/pack.js';
import { KIND_LABEL } from './lib/evidence.js';

const ctxOf = (payload = {}) => (payload.context && (payload.context.jira || payload.context.confluence)) || {};
// Jira passes cloudId in the payload context; outside MCP clients do not, so
// fall back to the installation ARI (ari:cloud:jira::site/<cloudId>).
const cloudOf = (payload = {}, context = {}) => {
  const direct = (payload.context && payload.context.cloudId) || (context && context.cloudId);
  if (direct) return direct;
  const ari = (context && (context.installContext || context.installation)) || '';
  const m = String(typeof ari === 'string' ? ari : ari.id || '').match(/site\/([0-9a-f-]{36})/i);
  return m ? m[1] : null;
};
const projectOf = (payload) => (payload.projectKey || ctxOf(payload).projectKey || '').toString().trim().toUpperCase() || null;
const fmt = (pack, n) => `${pack.currency || 'USD'} ${Number(n || 0).toFixed(2)}`;

function fail(e) {
  return { ok: false, error: e && e.message ? e.message : String(e) };
}

function proofLine(evidence) {
  if (!evidence.length) return 'no proof linked';
  return evidence.map((e) => `${KIND_LABEL[e.kind] || e.kind}: ${e.title}${e.url ? ` <${e.url}>` : ''}`).join('; ');
}

export async function listDeliverables(payload, context) {
  try {
    const projectKey = projectOf(payload);
    const found = await core.collectDeliverables(projectKey, payload.period, cloudOf(payload, context));
    return {
      ok: true,
      projectKey,
      period: found.period.label,
      count: found.issues.length,
      graph: found.graph,
      deliverables: found.issues.slice(0, 40).map((i) => ({
        key: i.key,
        summary: i.summary,
        doneOn: i.resolved ? i.resolved.slice(0, 10) : null,
        deliveredBy: i.assignee ? i.assignee.displayName : null,
        hoursLogged: Math.round((i.timeSpentSeconds / 3600) * 4) / 4,
        proof: proofLine(i.evidence),
      })),
      note: found.issues.length > 40 ? `${found.issues.length - 40} more not shown.` : null,
      nextStep: found.issues.length ? 'Ask me to draft an acceptance pack, or open Countersign in the project sidebar.' : null,
    };
  } catch (e) {
    return fail(e);
  }
}

export async function draftPack(payload, context) {
  try {
    const projectKey = projectOf(payload);
    const overrides = {};
    if (payload.hourlyRate !== undefined && payload.hourlyRate !== null && payload.hourlyRate !== '') overrides.hourlyRate = Number(payload.hourlyRate);
    const pack = await core.createDraftPack({ projectKey, period: payload.period, cloudId: cloudOf(payload, context), accountId: context && context.accountId, overrides });
    const t = totals(pack);
    return {
      ok: true,
      packId: pack.id,
      title: pack.title,
      status: 'draft (not sent to anyone)',
      lines: t.lines,
      hours: t.hours,
      amount: fmt(pack, t.amount),
      linesWithoutProof: t.weakProof,
      nextStep: 'Review the draft in Countersign (project sidebar), edit the client-facing wording, then send it to the client portal.',
    };
  } catch (e) {
    return fail(e);
  }
}

function describe(pack) {
  const t = totals(pack);
  return {
    packId: pack.id,
    title: pack.title,
    status: deriveStatus(pack),
    sentAs: pack.sent ? pack.sent.requestKey : null,
    client: pack.sent && pack.sent.customer ? pack.sent.customer.displayName : null,
    countersignedBy: pack.seal ? `${pack.seal.signerName} on ${pack.seal.at.slice(0, 10)}` : null,
    accepted: `${t.accepted} (${fmt(pack, t.amountAccepted)})`,
    disputed: `${t.disputed} (${fmt(pack, t.amountDisputed)})`,
    pending: t.pending,
    disputes: pack.lines
      .filter((l) => l.status === LINE.DISPUTED)
      .map((l) => ({ deliverable: l.clientSummary, workItem: l.issueKey, clientSaid: l.clientNote, followUp: l.disputeIssueKey || 'created when the client countersigns' })),
  };
}

export async function packStatus(payload) {
  try {
    if (payload.packId) {
      const pack = await store.getPack(String(payload.packId).trim());
      if (!pack) return { ok: false, error: `No pack ${payload.packId}.` };
      return { ok: true, packs: [describe(pack)] };
    }
    const projectKey = projectOf(payload);
    if (!projectKey) return { ok: false, error: 'Which project? Give a Jira project key.' };
    const packs = await store.listPacks(projectKey, 5);
    if (!packs.length) return { ok: true, packs: [], note: `No acceptance packs in ${projectKey} yet.` };
    return { ok: true, packs: packs.map(describe) };
  } catch (e) {
    return fail(e);
  }
}

export async function acceptedNotInvoiced(payload) {
  try {
    const keys = projectOf(payload) ? [projectOf(payload)] : await store.allProjectKeys();
    const rows = [];
    for (const key of keys) {
      for (const pack of await store.listPacks(key, 30)) {
        for (const l of pack.lines.filter((x) => x.status === LINE.ACCEPTED && !x.invoicedAt)) {
          rows.push({ pack: pack.title, packId: pack.id, workItem: l.issueKey, deliverable: l.clientSummary, amount: fmt(pack, l.amount), acceptedOn: l.decidedAt ? l.decidedAt.slice(0, 10) : null, currency: pack.currency, value: l.amount });
        }
      }
    }
    const byCur = {};
    rows.forEach((r) => { byCur[r.currency] = (byCur[r.currency] || 0) + r.value; });
    return {
      ok: true,
      count: rows.length,
      totals: Object.entries(byCur).map(([c, v]) => `${c} ${v.toFixed(2)}`),
      lines: rows.slice(0, 50).map(({ value, currency, ...r }) => r),
      nextStep: rows.length ? 'Export the invoice CSV from the pack in Countersign, which also marks these lines as invoiced.' : null,
    };
  } catch (e) {
    return fail(e);
  }
}

export async function explainEvidence(payload, context) {
  try {
    const issueKey = String(payload.issueKey || ctxOf(payload).issueKey || '').trim().toUpperCase();
    if (!issueKey) return { ok: false, error: 'Which work item? Give a key like ACME-12.' };
    const issue = jira.simplifyIssue(await jira.getIssue(issueKey));
    const proof = await core.proofFor(issue, cloudOf(payload, context));
    const inPack = await store.lineForIssue(issueKey);
    return {
      ok: true,
      workItem: issueKey,
      summary: issue.summary,
      status: issue.status,
      hoursLogged: Math.round((issue.timeSpentSeconds / 3600) * 4) / 4,
      proof: proof.evidence.map((e) => ({ kind: KIND_LABEL[e.kind] || e.kind, title: e.title, url: e.url, from: e.source, criteria: e.items })),
      teamworkGraph: proof.graphOk ? `${proof.graphItems} development artifacts` : 'no answer for this work item',
      clientDecision: inPack
        ? { pack: inPack.pack.title, status: inPack.line.status, clientSaid: inPack.line.clientNote, decidedOn: inPack.line.decidedAt ? inPack.line.decidedAt.slice(0, 10) : null }
        : 'not in an acceptance pack yet',
    };
  } catch (e) {
    return fail(e);
  }
}

