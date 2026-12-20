// Teamwork Graph: development artifacts (pull requests, repositories,
// deployments, designs) linked to a work item. Runs as the user, read-only.
// Never throws: when the graph has nothing, Jira links still carry the proof.
import api from '@forge/api';

const FULL = `query countersign_devArtifacts($id: ID!) {
  jiraWorkItemDevelopmentArtifacts(id: $id, first: 25) {
    edges { node { __typename
      ... on ExternalPullRequest { id title url status }
      ... on ExternalRepository { id name url }
      ... on ExternalDeployment { id displayName url environmentType state }
      ... on ExternalDesign { id displayName url }
    } }
  }
}`;

// Field names documented on the curated-queries page; used if the richer query is rejected.
const MINIMAL = `query countersign_devArtifactsMin($id: ID!) {
  jiraWorkItemDevelopmentArtifacts(id: $id, first: 25) {
    edges { node { __typename
      ... on ExternalPullRequest { id title containerId }
      ... on ExternalRepository { id name }
    } }
  }
}`;

export function issueAri(cloudId, issueId) {
  return `ari:cloud:jira:${cloudId}:issue/${issueId}`;
}

async function run(query, variables) {
  const res = await api.asUser().requestTeamworkGraph(query, variables);
  let body = null;
  try { body = await res.json(); } catch { /* empty */ }
  return { ok: res.ok && body && !(body.errors && body.errors.length), body };
}

export function artifactsFromGraph(body) {
  const edges =
    (body && body.data && body.data.jiraWorkItemDevelopmentArtifacts && body.data.jiraWorkItemDevelopmentArtifacts.edges) || [];
  const out = [];
  for (const e of edges) {
    const n = e && e.node;
    if (!n) continue;
    const t = n.__typename || '';
    if (/PullRequest/.test(t)) out.push({ kind: 'pr', title: n.title || 'Pull request', url: n.url || null });
    else if (/Deployment/.test(t)) out.push({ kind: 'deploy', title: n.displayName || `Deployment${n.environmentType ? ` to ${String(n.environmentType).toLowerCase()}` : ''}`, url: n.url || null });
    else if (/Repository/.test(t)) out.push({ kind: 'repo', title: n.name || 'Repository', url: n.url || null });
    else if (/Design/.test(t)) out.push({ kind: 'design', title: n.displayName || 'Design', url: n.url || null });
  }
  return out;
}

const cache = new Map();

/** Returns { items, ok, note }. */
export async function devArtifacts(cloudId, issueId) {
  if (!cloudId || !issueId) return { items: [], ok: false, note: 'no work item id' };
  const key = `${cloudId}:${issueId}`;
  if (cache.has(key)) return cache.get(key);
  let result = { items: [], ok: false, note: 'Teamwork Graph returned nothing for this work item.' };
  try {
    const vars = { id: issueAri(cloudId, issueId) };
    let r = await run(FULL, vars);
    if (!r.ok) r = await run(MINIMAL, vars);
    if (r.ok) {
      const items = artifactsFromGraph(r.body);
      result = { items, ok: true, note: items.length ? null : 'No development artifacts linked in Teamwork Graph.' };
    }
  } catch (e) {
    result = { items: [], ok: false, note: `Teamwork Graph unavailable: ${e.message}` };
  }
  cache.set(key, result);
  return result;
}
