// End-to-end: draft -> send -> client decides -> countersign -> invoice,
// against an in-memory Jira, Jira Service Management, Teamwork Graph and KVS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import api from '@forge/api';
import { kvs } from '@forge/kvs';

const db = new Map();
kvs.get = async (k) => (db.has(k) ? structuredClone(db.get(k)) : undefined);
kvs.set = async (k, v) => { db.set(k, structuredClone(v)); };
kvs.delete = async (k) => { db.delete(k); };

const created = [];
const comments = [];
let raised = null;
const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const ISSUES = [
  { key: 'NW-1', id: '101', fields: { summary: 'One-page checkout', resolutiondate: '2026-12-10T10:00:00.000+0000', timespent: 14 * 3600, assignee: { accountId: 'a1', displayName: 'Ada' }, issuetype: { name: 'Story' }, status: { name: 'Done' },
    description: { type: 'doc', content: [{ type: 'taskList', content: [{ type: 'taskItem', attrs: { state: 'DONE' }, content: [{ type: 'text', text: 'Works on mobile' }] }] }] } } },
  { key: 'NW-2', id: '102', fields: { summary: 'Order emails', resolutiondate: '2026-12-12T10:00:00.000+0000', timespent: 6 * 3600, assignee: null, issuetype: { name: 'Task' }, status: { name: 'Done' }, description: null } },
];

function router(who) {
  return async (path, opts = {}) => {
    const p = decodeURIComponent(path && path.value_ ? path.value_ : String(path));
    const body = opts.body ? JSON.parse(opts.body) : null;
    if (p.startsWith('/rest/api/3/search/jql')) return json({ issues: ISSUES });
    if (p.startsWith('/rest/api/3/project/')) return json({ key: 'NW', name: 'Northwind Storefront' });
    if (/\/remotelink$/.test(p)) return json(p.includes('NW-1') ? [{ object: { url: 'https://www.loom.com/share/abc', title: 'Walkthrough' } }] : []);
    if (/\/comment\?/.test(p)) return json({ comments: [] });
    if (p.startsWith('/rest/servicedeskapi/servicedesk/7/customer?')) return json({ values: [{ accountId: 'client-1', emailAddress: 'maya@client.com', displayName: 'Maya Chen' }] });
    if (p === '/rest/servicedeskapi/servicedesk/7/customer') return json(null, 204);
    if (p === '/rest/servicedeskapi/request' && opts.method === 'POST') { raised = { who, body }; return json({ issueKey: 'CL-9', issueId: '900' }); }
    if (p === '/rest/servicedeskapi/request/CL-9') return json({ reporter: { accountId: 'client-1' } });
    if (p.startsWith('/rest/servicedeskapi/request/CL-9/participant')) return json({ values: [] });
    if (p === '/rest/servicedeskapi/request/CL-9/comment') { comments.push(body); return json({}); }
    if (p.startsWith('/rest/api/3/issue/createmeta/')) return json({ issueTypes: [{ id: '1', name: 'Task', subtask: false }] });
    if (p === '/rest/api/3/issue' && opts.method === 'POST') { const key = `NW-${50 + created.length}`; created.push({ who, body }); return json({ key }); }
    if (p === '/rest/api/3/issueLink') return json(null, 201);
    return json({ message: `unmocked ${p}` }, 404);
  };
}
const graph = async (_q, vars) => ({ ok: true, json: async () => ({ data: { jiraWorkItemDevelopmentArtifacts: { edges: vars.id.endsWith('/101') ? [{ node: { __typename: 'ExternalPullRequest', title: 'storefront #42', url: 'https://github.com/nw/storefront/pull/42' } }] : [] } } }) });
api.asUser = () => ({ requestJira: router('user'), requestTeamworkGraph: graph });
api.asApp = () => ({ requestJira: router('app'), requestTeamworkGraph: graph });

const core = await import('../src/core.js');
const actions = await import('../src/actions.js');
const store = await import('../src/services/store.js');
const { invoiceCsv } = await import('../src/lib/pack.js');

test('the whole acceptance flow', async () => {
  await store.saveSettings('NW', { hourlyRate: 100, currency: 'USD', agencyName: 'Northwind Studio' });

  const pack = await core.createDraftPack({ projectKey: 'NW', period: '2026-12', cloudId: 'c0ffee00-0000-0000-0000-000000000000', accountId: 'agency-1' });
  assert.equal(pack.lines.length, 2);
  assert.equal(pack.lines[0].amount, 1400);
  const kinds = pack.lines[0].evidence.map((e) => e.kind);
  assert.deepEqual(kinds, ['criteria', 'pr', 'loom'], 'Teamwork Graph PR, Loom link and criteria are merged');
  assert.equal(pack.lines[0].evidence.find((e) => e.kind === 'pr').source, 'teamwork-graph');
  assert.equal(pack.lines[1].proof, 0);

  const sent = await core.sendPack(pack.id, { serviceDeskId: '7', requestTypeId: '3', clientEmail: 'maya@client.com', clientName: 'Maya Chen' }, 'agency-1');
  assert.equal(sent.sent.requestKey, 'CL-9');
  assert.equal(raised.body.raiseOnBehalfOf, 'client-1');
  assert.match(raised.body.requestFieldValues.description, /One-page checkout \(NW-1\)/);

  await assert.rejects(core.clientDecide('CL-9', 'stranger', { lineId: 'NW-1', decision: 'accepted' }), /Only the client/);
  await core.clientDecide('CL-9', 'client-1', { lineId: 'NW-1', decision: 'accepted' });
  await core.clientDecide('CL-9', 'client-1', { lineId: 'NW-2', decision: 'disputed', note: 'German template missing' });

  const signed = await core.clientCountersign('CL-9', 'client-1', 'Maya Chen');
  assert.equal(signed.seal.signerName, 'Maya Chen');
  assert.equal(signed.seal.fingerprint, signed.sent.fingerprint);
  assert.equal(signed.lines[1].disputeIssueKey, 'NW-50');
  assert.equal(created[0].who, 'app');
  assert.match(created[0].body.fields.summary, /Client dispute: Order emails/);
  assert.deepEqual(created[0].body.fields.labels, ['countersign-dispute']);
  assert.equal(comments[0].public, true);
  assert.match(comments[0].body, /Accepted 1 of 2/);

  const status = await actions.packStatus({ projectKey: 'NW' });
  assert.equal(status.packs[0].status, 'countersigned');
  assert.equal(status.packs[0].disputes[0].clientSaid, 'German template missing');

  const open = await actions.acceptedNotInvoiced({ projectKey: 'NW' });
  assert.equal(open.count, 1);
  assert.deepEqual(open.totals, ['USD 1400.00']);

  const fresh = await store.getPack(pack.id);
  assert.match(invoiceCsv(fresh), /NW-1/);

  const line = await store.lineForIssue('NW-2');
  assert.equal(line.line.status, 'disputed');
});
