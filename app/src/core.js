// Countersign's workflows, shared by the UI resolver and the Rovo/MCP actions.
import * as jira from './services/jira.js';
import * as graph from './services/graph.js';
import * as jsm from './services/jsm.js';
import * as store from './services/store.js';
import { mergeEvidence } from './lib/evidence.js';
import {
  resolvePeriod, buildLines, totals, deriveStatus, fingerprint, newPackId,
  decideLine as decide, seal as sealPack, LINE, PACK,
} from './lib/pack.js';
import * as adf from './lib/adf.js';

async function mapLimit(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return out;
}

/** Proof for one simplified work item, from Teamwork Graph and Jira. */
export async function proofFor(issue, cloudId) {
  const [links, comments, g] = await Promise.all([
    jira.remoteLinks(issue.key).catch(() => []),
    jira.commentLinks(issue.key).catch(() => []),
    graph.devArtifacts(cloudId, issue.id),
  ]);
  const evidence = mergeEvidence({
    graph: g.items,
    remoteLinks: links,
    descriptionLinks: issue.descriptionLinks,
    commentLinks: comments,
    criteria: issue.criteria,
  });
  return { evidence, graphOk: g.ok, graphItems: g.items.length };
}

export async function collectDeliverables(projectKey, periodInput, cloudId) {
  if (!projectKey) throw new Error('Which project? Give a Jira project key, for example ACME.');
  const period = resolvePeriod(periodInput);
  const raw = await jira.searchDone(projectKey, period.from, period.to, 40);
  const issues = raw.map(jira.simplifyIssue);
  let graphOk = 0;
  let graphItems = 0;
  const withProof = await mapLimit(issues, 8, async (i) => {
    const p = await proofFor(i, cloudId);
    if (p.graphOk) graphOk += 1;
    graphItems += p.graphItems;
    return { ...i, evidence: p.evidence };
  });
  return {
    projectKey,
    period,
    issues: withProof,
    graph: {
      checked: issues.length,
      answered: graphOk,
      artifacts: graphItems,
      note: issues.length && !graphOk ? 'Teamwork Graph did not answer for these work items, so proof comes from Jira links, comments and descriptions.' : null,
    },
  };
}

export async function createDraftPack({ projectKey, period, cloudId, accountId, overrides = {} }) {
  const settings = { ...(await store.getSettings(projectKey)), ...overrides };
  const found = await collectDeliverables(projectKey, period, cloudId);
  if (!found.issues.length) {
    throw new Error(`No finished work in ${projectKey} for ${found.period.label}. Countersign looks for work items in a Done status resolved in that period.`);
  }
  const project = await jira.getProject(projectKey).catch(() => null);
  const pack = {
    id: newPackId(projectKey),
    projectKey,
    projectName: project ? project.name : projectKey,
    agencyName: settings.agencyName || null,
    title: `${project ? project.name : projectKey} · ${found.period.label}`,
    period: found.period,
    currency: settings.currency || 'USD',
    pricing: { mode: settings.mode, hourlyRate: Number(settings.hourlyRate) || 0, fixedFee: Number(settings.fixedFee) || 0 },
    lines: buildLines(found.issues, settings),
    graph: found.graph,
    status: PACK.DRAFT,
    createdBy: accountId,
    createdAt: new Date().toISOString(),
    sent: null,
    seal: null,
  };
  await store.savePack(pack);
  return pack;
}

export function summarize(pack) {
  return { id: pack.id, title: pack.title, projectKey: pack.projectKey, period: pack.period, currency: pack.currency, status: deriveStatus(pack), totals: totals(pack), sent: pack.sent, seal: pack.seal, createdAt: pack.createdAt, updatedAt: pack.updatedAt };
}

function packDescription(pack, message) {
  const t = totals(pack);
  const parts = [
    message ? `${message}\n` : '',
    `Acceptance pack: ${pack.title}`,
    `${t.lines} deliverables · ${t.hours} hours · ${pack.currency} ${t.amount.toFixed(2)}`,
    '',
    ...pack.lines.map((l) => `• ${l.clientSummary} (${l.issueKey})`),
    '',
    'Open this request in the portal to see the proof for each deliverable, accept or dispute each one, then countersign.',
  ];
  return parts.join('\n');
}

export async function sendPack(packId, { serviceDeskId, requestTypeId, clientEmail, clientName, message }, accountId) {
  const pack = await store.getPack(packId);
  if (!pack) throw new Error('That pack no longer exists.');
  if (pack.sent) throw new Error(`Already sent as ${pack.sent.requestKey}.`);
  if (!pack.lines.length) throw new Error('This pack has no lines left to send.');
  if (!serviceDeskId || !requestTypeId) throw new Error('Choose the client portal (service space) and a request type.');
  const email = String(clientEmail || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Enter the client\'s email address.');

  const customer = await jsm.ensureCustomer(serviceDeskId, email, clientName);
  const req = await jsm.raiseRequest({
    serviceDeskId,
    requestTypeId,
    summary: `Please review and countersign: ${pack.title}`.slice(0, 250),
    description: packDescription(pack, message),
    onBehalfOf: customer.accountId,
  });
  pack.message = message ? String(message).slice(0, 1000) : null;
  pack.sent = {
    at: new Date().toISOString(),
    by: accountId,
    serviceDeskId: String(serviceDeskId),
    requestTypeId: String(requestTypeId),
    requestKey: req.issueKey,
    portalUrl: req.portalUrl || null,
    customer: { accountId: customer.accountId, displayName: customer.displayName || clientName || email },
    fingerprint: fingerprint(pack),
  };
  pack.status = deriveStatus(pack);
  await store.saveSettings(pack.projectKey, { serviceDeskId: String(serviceDeskId), requestTypeId: String(requestTypeId), clientEmail: email, clientName: clientName || '' });
  await store.savePack(pack, { indexLines: true });
  return pack;
}

/** The client side: only the request's reporter or participants may decide. */
export async function portalAccess(requestKey, accountId) {
  const pack = await store.packForRequest(requestKey);
  if (!pack) return { pack: null, canDecide: false };
  const people = await jsm.requestPeople(requestKey).catch(() => new Set());
  const isClient = (pack.sent && pack.sent.customer && pack.sent.customer.accountId === accountId) || people.has(accountId);
  return { pack, canDecide: Boolean(isClient && accountId) };
}

export async function clientDecide(requestKey, accountId, { lineId, decision, note }) {
  const { pack, canDecide } = await portalAccess(requestKey, accountId);
  if (!pack) throw new Error('No acceptance pack is attached to this request.');
  if (!canDecide) throw new Error('Only the client this pack was sent to can accept or dispute it.');
  decide(pack, { lineId, decision, note, by: accountId });
  await store.savePack(pack);
  return pack;
}

export async function clientCountersign(requestKey, accountId, signerName) {
  const { pack, canDecide } = await portalAccess(requestKey, accountId);
  if (!pack) throw new Error('No acceptance pack is attached to this request.');
  if (!canDecide) throw new Error('Only the client this pack was sent to can countersign it.');
  sealPack(pack, { signerName, accountId });

  // Every disputed line becomes agency work, with the client's words attached.
  for (const line of pack.lines.filter((l) => l.status === LINE.DISPUTED && !l.disputeIssueKey)) {
    try {
      const created = await jira.createIssue(pack.projectKey, {
        summary: `Client dispute: ${line.clientSummary}`,
        labels: ['countersign-dispute'],
        descriptionAdf: adf.doc(
          adf.para(adf.strong(`${pack.seal.signerName} disputed this deliverable`), adf.text(` in ${pack.title} (${pack.sent.requestKey}).`)),
          adf.quote(line.clientNote || 'No reason given.'),
          adf.para(adf.text('Original work item: '), adf.text(line.issueKey)),
          adf.para(adf.text(`Amount held: ${pack.currency} ${Number(line.amount).toFixed(2)}`)),
        ),
      });
      line.disputeIssueKey = created.key;
      await jira.linkIssues(created.key, line.issueKey).catch(() => {});
    } catch (e) {
      line.disputeError = e.message;
    }
  }
  const t = totals(pack);
  const summary = [
    `Countersigned by ${pack.seal.signerName} on ${pack.seal.at.slice(0, 10)}.`,
    `Accepted ${t.accepted} of ${t.lines} deliverables (${pack.currency} ${t.amountAccepted.toFixed(2)}).`,
    t.disputed ? `Disputed ${t.disputed}: the agency has opened follow-up work for each one.` : 'Nothing disputed.',
    `Fingerprint: ${pack.seal.fingerprint.slice(0, 16)}…`,
  ].join('\n');
  await jsm.comment(pack.sent.requestKey, summary, { isPublic: true }).catch(() => {});
  await store.savePack(pack);
  return pack;
}

export { LINE, PACK };
