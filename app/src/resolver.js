// Backend for the Countersign screens: the agency's project page, the work
// item panel, and the client's panel in the JSM customer portal.
import ResolverPkg from '@forge/resolver';
import * as core from './core.js';
import * as store from './services/store.js';
import * as jira from './services/jira.js';
import * as jsm from './services/jsm.js';
import { loadSample } from './sample.js';
import { editLine, removeLine, invoiceCsv, markInvoiced, clientView, totals, deriveStatus } from './lib/pack.js';

// Works with both the Forge bundler and native Node ESM (CommonJS interop).
const Resolver = ResolverPkg.default || ResolverPkg;
const resolver = new Resolver();

const ext = (req) => (req.context && req.context.extension) || {};
const projectKeyOf = (req) => (ext(req).project && ext(req).project.key) || null;

function wrap(fn) {
  return async (req) => {
    try {
      return { ok: true, data: await fn(req) };
    } catch (e) {
      console.error(JSON.stringify({ at: 'resolver', msg: e.message }));
      return { ok: false, error: e.message || 'Something went wrong.' };
    }
  };
}

/** Agency-side calls: the user must be able to open the project, and the pack must belong to it. */
async function agencyPack(req, packId) {
  const projectKey = projectKeyOf(req);
  if (!projectKey) throw new Error('Open Countersign from a project.');
  const pack = await store.getPack(packId);
  if (!pack || pack.projectKey !== projectKey) throw new Error('That pack is not in this project.');
  return pack;
}

async function requireProject(req) {
  const projectKey = projectKeyOf(req);
  if (!projectKey) throw new Error('Open Countersign from a project.');
  await jira.getProject(projectKey, 'user'); // throws if the user cannot see it
  return projectKey;
}

resolver.define('bootstrap', wrap(async (req) => {
  const e = ext(req);
  const moduleKey = req.context.moduleKey;
  if (moduleKey === 'countersign-portal') {
    const requestKey = e.request && e.request.key;
    const { pack, canDecide } = await core.portalAccess(requestKey, req.context.accountId);
    return { mode: 'portal', requestKey, canDecide, pack: pack ? clientView(pack) : null };
  }
  if (moduleKey === 'countersign-line-status') {
    const issueKey = e.issue && e.issue.key;
    const hit = issueKey ? await store.lineForIssue(issueKey) : null;
    return {
      mode: 'issue',
      issueKey,
      line: hit ? { status: hit.line.status, clientNote: hit.line.clientNote, decidedAt: hit.line.decidedAt, disputeIssueKey: hit.line.disputeIssueKey, amount: hit.line.amount, evidence: hit.line.evidence } : null,
      pack: hit ? { id: hit.pack.id, title: hit.pack.title, status: deriveStatus(hit.pack), currency: hit.pack.currency, requestKey: hit.pack.sent ? hit.pack.sent.requestKey : null } : null,
    };
  }
  const projectKey = await requireProject(req);
  const [settings, packs, me] = await Promise.all([store.getSettings(projectKey), store.listPacks(projectKey), jira.myself().catch(() => null)]);
  return {
    mode: 'project',
    projectKey,
    me: me ? { displayName: me.displayName, accountId: me.accountId } : null,
    settings,
    packs: packs.map(core.summarize),
  };
}));

resolver.define('preview', wrap(async (req) => {
  const projectKey = await requireProject(req);
  const found = await core.collectDeliverables(projectKey, req.payload.period, req.context.cloudId);
  return found;
}));

resolver.define('createPack', wrap(async (req) => {
  const projectKey = await requireProject(req);
  const pack = await core.createDraftPack({ projectKey, period: req.payload.period, cloudId: req.context.cloudId, accountId: req.context.accountId, overrides: req.payload.overrides || {} });
  return pack;
}));

resolver.define('getPack', wrap(async (req) => {
  const pack = await agencyPack(req, req.payload.packId);
  return { ...pack, status: deriveStatus(pack), totals: totals(pack) };
}));

resolver.define('editLine', wrap(async (req) => {
  const pack = await agencyPack(req, req.payload.packId);
  editLine(pack, req.payload.lineId, req.payload.patch || {});
  await store.savePack(pack);
  return { ...pack, status: deriveStatus(pack), totals: totals(pack) };
}));

resolver.define('removeLine', wrap(async (req) => {
  const pack = await agencyPack(req, req.payload.packId);
  removeLine(pack, req.payload.lineId);
  await store.savePack(pack);
  return { ...pack, status: deriveStatus(pack), totals: totals(pack) };
}));

resolver.define('deletePack', wrap(async (req) => {
  const pack = await agencyPack(req, req.payload.packId);
  if (pack.sent) throw new Error('A sent pack is a record of what the client saw, so it cannot be deleted.');
  await store.deletePack(pack);
  return { deleted: pack.id };
}));

resolver.define('saveSettings', wrap(async (req) => {
  const projectKey = await requireProject(req);
  const p = req.payload || {};
  const patch = {};
  if (p.mode !== undefined) patch.mode = p.mode === 'fixed' ? 'fixed' : 'time';
  if (p.hourlyRate !== undefined) patch.hourlyRate = Math.max(0, Number(p.hourlyRate) || 0);
  if (p.fixedFee !== undefined) patch.fixedFee = Math.max(0, Number(p.fixedFee) || 0);
  if (p.currency !== undefined) patch.currency = String(p.currency).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'USD';
  if (p.agencyName !== undefined) patch.agencyName = String(p.agencyName).slice(0, 80);
  return store.saveSettings(projectKey, patch);
}));

resolver.define('serviceDesks', wrap(async () => jsm.listServiceDesks()));
resolver.define('requestTypes', wrap(async (req) => jsm.listRequestTypes(req.payload.serviceDeskId)));

resolver.define('sendPack', wrap(async (req) => {
  await agencyPack(req, req.payload.packId);
  const pack = await core.sendPack(req.payload.packId, req.payload, req.context.accountId);
  return { ...pack, status: deriveStatus(pack), totals: totals(pack) };
}));

resolver.define('exportCsv', wrap(async (req) => {
  const pack = await agencyPack(req, req.payload.packId);
  const csv = invoiceCsv(pack, { onlyNotInvoiced: Boolean(req.payload.onlyNotInvoiced) });
  let marked = 0;
  if (req.payload.markInvoiced) {
    marked = markInvoiced(pack);
    await store.savePack(pack);
  }
  return { csv, filename: `${pack.id}-accepted.csv`, marked };
}));

resolver.define('loadSample', wrap(async (req) => {
  const projectKey = await requireProject(req);
  return loadSample(projectKey);
}));

// ---------- Client portal: the request key always comes from the platform context ----------
resolver.define('decide', wrap(async (req) => {
  const requestKey = ext(req).request && ext(req).request.key;
  const pack = await core.clientDecide(requestKey, req.context.accountId, req.payload);
  return clientView(pack);
}));

resolver.define('countersign', wrap(async (req) => {
  const requestKey = ext(req).request && ext(req).request.key;
  const pack = await core.clientCountersign(requestKey, req.context.accountId, req.payload.signerName);
  return clientView(pack);
}));

export const handler = resolver.getDefinitions();
