// Jira Service Management: the client's side. The agency raises the pack as a
// request in its client portal, on behalf of the client, who reviews it there.
import api, { route } from '@forge/api';

async function asJson(res, what) {
  if (res.ok) return res.status === 204 ? null : res.json();
  let detail = '';
  try {
    const b = await res.json();
    detail = b.errorMessage || (b.errorMessages || []).join(' ') || b.message || '';
  } catch { /* none */ }
  const err = new Error(`${what} failed (${res.status})${detail ? `: ${detail}` : ''}`);
  err.status = res.status;
  throw err;
}

const H = { 'Content-Type': 'application/json', Accept: 'application/json', 'X-ExperimentalApi': 'opt-in' };

export async function listServiceDesks() {
  const res = await api.asUser().requestJira(route`/rest/servicedeskapi/servicedesk?limit=50`, { headers: H });
  if (res.status === 404) return [];
  const body = await asJson(res, 'Listing service spaces');
  return (body.values || []).map((d) => ({ id: d.id, projectKey: d.projectKey, name: d.projectName }));
}

export async function listRequestTypes(serviceDeskId) {
  const res = await api.asUser().requestJira(route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/requesttype?limit=50`, { headers: H });
  const body = await asJson(res, 'Listing request types');
  return (body.values || []).map((t) => ({ id: t.id, name: t.name, description: t.description }));
}

/** Find a customer of the service space by email, creating them if needed. */
export async function ensureCustomer(serviceDeskId, email, displayName) {
  // route`` encodes interpolated values itself, so pass the raw email.
  const found = await api.asUser().requestJira(route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/customer?query=${email}&limit=5`, { headers: H });
  if (found.ok) {
    const body = await found.json();
    const hit = (body.values || []).find((c) => (c.emailAddress || '').toLowerCase() === email.toLowerCase());
    if (hit) return { accountId: hit.accountId, displayName: hit.displayName, created: false };
  }
  const created = await api.asUser().requestJira(route`/rest/servicedeskapi/customer`, {
    method: 'POST',
    headers: H,
    body: JSON.stringify({ email, displayName: displayName || email.split('@')[0] }),
  });
  let customer;
  if (created.ok) {
    const c = await created.json();
    customer = { accountId: c.accountId, displayName: c.displayName, created: true };
  } else {
    // Already exists as a customer elsewhere on the site: look them up.
    const users = await api.asUser().requestJira(route`/rest/api/3/user/search?query=${email}`);
    const list = users.ok ? await users.json() : [];
    const u = (list || []).find((x) => (x.emailAddress || '').toLowerCase() === email.toLowerCase()) || (list || [])[0];
    if (!u) await asJson(created, 'Adding the client as a portal customer');
    customer = { accountId: u.accountId, displayName: u.displayName, created: false };
  }
  const add = await api.asUser().requestJira(route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/customer`, {
    method: 'POST',
    headers: H,
    body: JSON.stringify({ accountIds: [customer.accountId] }),
  });
  if (!add.ok && add.status !== 400) await asJson(add, 'Giving the client access to the portal');
  return customer;
}

export async function raiseRequest({ serviceDeskId, requestTypeId, summary, description, onBehalfOf }) {
  const res = await api.asUser().requestJira(route`/rest/servicedeskapi/request`, {
    method: 'POST',
    headers: H,
    body: JSON.stringify({
      serviceDeskId: String(serviceDeskId),
      requestTypeId: String(requestTypeId),
      requestFieldValues: { summary, description },
      raiseOnBehalfOf: onBehalfOf,
    }),
  });
  const body = await asJson(res, 'Raising the acceptance pack in the client portal');
  return { issueKey: body.issueKey, issueId: body.issueId, portalUrl: body._links && body._links.web };
}

/** Who may see a request: its reporter and participants. Read as the app. */
export async function requestPeople(issueKey) {
  const people = new Set();
  const r = await api.asApp().requestJira(route`/rest/servicedeskapi/request/${issueKey}`, { headers: H });
  if (r.ok) {
    const b = await r.json();
    if (b.reporter && b.reporter.accountId) people.add(b.reporter.accountId);
  }
  const p = await api.asApp().requestJira(route`/rest/servicedeskapi/request/${issueKey}/participant?limit=50`, { headers: H });
  if (p.ok) {
    const b = await p.json();
    (b.values || []).forEach((x) => x.accountId && people.add(x.accountId));
  }
  return people;
}

export async function comment(issueKey, body, { isPublic = false } = {}) {
  const res = await api.asApp().requestJira(route`/rest/servicedeskapi/request/${issueKey}/comment`, {
    method: 'POST',
    headers: H,
    body: JSON.stringify({ body, public: isPublic }),
  });
  if (!res.ok) await asJson(res, `Commenting on ${issueKey}`);
}
