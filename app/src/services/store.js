// Forge key-value storage. Packs live on Atlassian: nothing leaves the site.
import { kvs, WhereConditions } from '@forge/kvs';

const k = {
  pack: (id) => `pack:${id}`,
  project: (key) => `project:${key}`,
  request: (key) => `request:${key}`,
  settings: (key) => `settings:${key}`,
  issue: (key) => `issue:${key}`,
};

export async function getPack(id) {
  return (await kvs.get(k.pack(id))) || null;
}

export async function savePack(pack, { indexLines = false } = {}) {
  pack.updatedAt = new Date().toISOString();
  await kvs.set(k.pack(pack.id), pack);
  const ids = (await kvs.get(k.project(pack.projectKey))) || [];
  const isNew = !ids.includes(pack.id);
  if (isNew) {
    ids.unshift(pack.id);
    await kvs.set(k.project(pack.projectKey), ids.slice(0, 200));
  }
  // Work item -> pack index: written when a pack is created or sent, not on every edit.
  if (isNew || indexLines) {
    await Promise.all((pack.lines || []).map((l) => kvs.set(k.issue(l.issueKey), { packId: pack.id, lineId: l.id })));
  }
  if (pack.sent && pack.sent.requestKey && indexLines) await kvs.set(k.request(pack.sent.requestKey), pack.id);
  return pack;
}

export async function deletePack(pack) {
  await kvs.delete(k.pack(pack.id));
  const ids = ((await kvs.get(k.project(pack.projectKey))) || []).filter((x) => x !== pack.id);
  await kvs.set(k.project(pack.projectKey), ids);
  for (const l of pack.lines || []) {
    const ref = await kvs.get(k.issue(l.issueKey));
    if (ref && ref.packId === pack.id) await kvs.delete(k.issue(l.issueKey));
  }
}

export async function listPacks(projectKey, limit = 30) {
  const ids = ((await kvs.get(k.project(projectKey))) || []).slice(0, limit);
  const packs = await Promise.all(ids.map(getPack));
  return packs.filter(Boolean);
}

export async function packForRequest(requestKey) {
  const id = await kvs.get(k.request(requestKey));
  return id ? getPack(id) : null;
}

export async function lineForIssue(issueKey) {
  const ref = await kvs.get(k.issue(issueKey));
  if (!ref) return null;
  const pack = await getPack(ref.packId);
  if (!pack) return null;
  const line = (pack.lines || []).find((l) => l.id === ref.lineId);
  return line ? { pack, line } : null;
}

export async function getSettings(projectKey) {
  return (
    (await kvs.get(k.settings(projectKey))) || {
      mode: 'time',
      hourlyRate: 0,
      fixedFee: 0,
      currency: 'USD',
      agencyName: '',
      serviceDeskId: null,
      requestTypeId: null,
      clientEmail: '',
      clientName: '',
    }
  );
}

export async function saveSettings(projectKey, patch) {
  const cur = await getSettings(projectKey);
  const next = { ...cur, ...patch };
  await kvs.set(k.settings(projectKey), next);
  return next;
}

export async function allProjectKeys() {
  const out = [];
  let cursor;
  do {
    let q = kvs.query().where('key', WhereConditions.beginsWith('project:')).limit(50);
    if (cursor) q = q.cursor(cursor);
    const page = await q.getMany();
    page.results.forEach((r) => out.push(r.key.slice('project:'.length)));
    cursor = page.nextCursor;
  } while (cursor);
  return out;
}
