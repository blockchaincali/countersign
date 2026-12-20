// Jira REST, as the person using the app (their permissions apply).
import api, { route } from '@forge/api';
import { linksFromAdf, criteriaFromAdf } from '../lib/evidence.js';

async function asJson(res, what) {
  if (res.ok) return res.status === 204 ? null : res.json();
  let detail = '';
  try {
    const body = await res.json();
    detail = (body.errorMessages || []).concat(Object.values(body.errors || {})).join(' ') || body.message || '';
  } catch { /* no body */ }
  const err = new Error(`${what} failed (${res.status})${detail ? `: ${detail}` : ''}`);
  err.status = res.status;
  throw err;
}

const as = (who) => (who === 'app' ? api.asApp() : api.asUser());

export async function getProject(projectKey, who = 'user') {
  const res = await as(who).requestJira(route`/rest/api/3/project/${projectKey}`);
  return asJson(res, `Reading project ${projectKey}`);
}

/** Finished work in a project for a date range, newest last. */
export async function searchDone(projectKey, from, to, limit = 60) {
  const jql = `project = "${projectKey}" AND statusCategory = Done AND resolved >= "${from}" AND resolved <= "${to} 23:59" ORDER BY resolved ASC`;
  const out = [];
  let nextPageToken;
  do {
    const res = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        jql,
        maxResults: Math.min(50, limit - out.length),
        fields: ['summary', 'assignee', 'resolutiondate', 'timespent', 'aggregatetimespent', 'description', 'issuetype', 'status', 'labels'],
        nextPageToken,
      }),
    });
    const body = await asJson(res, 'Searching finished work');
    out.push(...(body.issues || []));
    nextPageToken = body.nextPageToken;
  } while (nextPageToken && out.length < limit);
  return out;
}

export async function getIssue(issueKey) {
  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,assignee,resolutiondate,timespent,aggregatetimespent,description,issuetype,status,project,labels`
  );
  return asJson(res, `Reading ${issueKey}`);
}

export async function remoteLinks(issueKey) {
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/remotelink`);
  if (!res.ok) return [];
  const body = await res.json();
  return (body || []).map((r) => ({ url: r.object && r.object.url, title: r.object && r.object.title })).filter((r) => r.url);
}

export async function commentLinks(issueKey) {
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment?maxResults=50&orderBy=-created`);
  if (!res.ok) return [];
  const body = await res.json();
  return (body.comments || []).flatMap((c) => linksFromAdf(c.body));
}

export function simplifyIssue(raw) {
  const f = raw.fields || {};
  return {
    key: raw.key,
    id: raw.id,
    summary: f.summary,
    resolved: f.resolutiondate || null,
    assignee: f.assignee ? { accountId: f.assignee.accountId, displayName: f.assignee.displayName } : null,
    timeSpentSeconds: f.aggregatetimespent || f.timespent || 0,
    issueType: f.issuetype ? f.issuetype.name : null,
    status: f.status ? f.status.name : null,
    descriptionLinks: linksFromAdf(f.description),
    criteria: criteriaFromAdf(f.description),
  };
}

export async function createIssue(projectKey, { summary, descriptionAdf, issueTypeName = 'Task', labels = [] }, who = 'app') {
  const meta = await as(who).requestJira(route`/rest/api/3/issue/createmeta/${projectKey}/issuetypes`);
  const metaBody = (await asJson(meta, 'Reading issue types')) || {};
  const types = metaBody.issueTypes || metaBody.values || [];
  const type =
    types.find((t) => t.name === issueTypeName && !t.subtask) ||
    types.find((t) => /task|bug|story/i.test(t.name) && !t.subtask) ||
    types.find((t) => !t.subtask);
  if (!type) throw new Error(`Project ${projectKey} has no issue type Countersign can create.`);
  const res = await as(who).requestJira(route`/rest/api/3/issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      fields: { project: { key: projectKey }, summary: summary.slice(0, 250), issuetype: { id: type.id }, description: descriptionAdf, labels },
    }),
  });
  return asJson(res, 'Creating a work item');
}

export async function linkIssues(inwardKey, outwardKey, who = 'app') {
  const res = await as(who).requestJira(route`/rest/api/3/issueLink`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: { name: 'Relates' }, inwardIssue: { key: inwardKey }, outwardIssue: { key: outwardKey } }),
  });
  if (!res.ok && res.status !== 404) await asJson(res, 'Linking work items');
}

export async function addWorklog(issueKey, seconds, who = 'user') {
  const res = await as(who).requestJira(route`/rest/api/3/issue/${issueKey}/worklog?adjustEstimate=leave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ timeSpentSeconds: seconds }),
  });
  if (!res.ok) await asJson(res, `Logging time on ${issueKey}`);
}

export async function addRemoteLink(issueKey, url, title, who = 'user') {
  const res = await as(who).requestJira(route`/rest/api/3/issue/${issueKey}/remotelink`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ object: { url, title } }),
  });
  if (!res.ok) await asJson(res, `Linking proof on ${issueKey}`);
}

/** Move an issue to a status in the Done category, if its workflow allows it. */
export async function moveToDone(issueKey, who = 'user') {
  const res = await as(who).requestJira(route`/rest/api/3/issue/${issueKey}/transitions`);
  const body = await asJson(res, `Reading transitions for ${issueKey}`);
  const t = (body.transitions || []).find((x) => x.to && x.to.statusCategory && x.to.statusCategory.key === 'done');
  if (!t) return false;
  const r2 = await as(who).requestJira(route`/rest/api/3/issue/${issueKey}/transitions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transition: { id: t.id } }),
  });
  return r2.ok;
}

export async function setIssueProperty(issueKey, propertyKey, value, who = 'app') {
  const res = await as(who).requestJira(route`/rest/api/3/issue/${issueKey}/properties/${propertyKey}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  });
  if (!res.ok && res.status !== 404) await asJson(res, `Saving status on ${issueKey}`);
}

export async function myself() {
  const res = await api.asUser().requestJira(route`/rest/api/3/myself`);
  return asJson(res, 'Reading your profile');
}
