// Pure helpers: turn the raw facts about a Jira work item into a short,
// ordered list of proof a client can open. No Forge imports, fully tested.

const KIND_ORDER = ['criteria', 'pr', 'deploy', 'loom', 'doc', 'design', 'repo', 'link'];

export const KIND_LABEL = {
  criteria: 'Acceptance criteria',
  pr: 'Pull request',
  deploy: 'Deployment',
  loom: 'Loom walkthrough',
  doc: 'Document',
  design: 'Design',
  repo: 'Repository',
  link: 'Link',
};

/** Classify a URL into the kind of proof it is. */
export function classifyUrl(url = '') {
  const u = String(url).toLowerCase();
  if (!/^https?:\/\//.test(u)) return null;
  if (/loom\.com\/(share|embed)\//.test(u)) return 'loom';
  if (/github\.com\/[^/]+\/[^/]+\/pull\/\d+/.test(u)) return 'pr';
  if (/bitbucket\.org\/[^/]+\/[^/]+\/pull-requests\/\d+/.test(u)) return 'pr';
  if (/gitlab\.[^/]+\/.+\/-\/merge_requests\/\d+/.test(u)) return 'pr';
  if (/\/wiki\/(spaces|x)\//.test(u) || /atlassian\.net\/wiki\//.test(u)) return 'doc';
  if (/docs\.google\.com|notion\.so|dropbox\.com\/paper/.test(u)) return 'doc';
  if (/figma\.com\/(file|design|proto)\//.test(u)) return 'design';
  if (/vercel\.app|netlify\.app|herokuapp\.com|\/deployments?\//.test(u)) return 'deploy';
  if (/github\.com\/[^/]+\/[^/]+\/?$/.test(u) || /bitbucket\.org\/[^/]+\/[^/]+\/?$/.test(u)) return 'repo';
  return 'link';
}

/** Walk an Atlassian Document Format tree and collect every URL in it. */
export function linksFromAdf(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    node.forEach((n) => linksFromAdf(n, out));
    return out;
  }
  if (node.type === 'inlineCard' || node.type === 'blockCard' || node.type === 'embedCard') {
    if (node.attrs && node.attrs.url) out.push({ url: node.attrs.url, title: null });
  }
  if (node.type === 'text') {
    for (const m of node.marks || []) {
      if (m.type === 'link' && m.attrs && m.attrs.href) out.push({ url: m.attrs.href, title: node.text || null });
    }
    const bare = String(node.text || '').match(/https?:\/\/[^\s<>()"']+/g) || [];
    bare.forEach((url) => out.push({ url, title: null }));
  }
  if (node.content) linksFromAdf(node.content, out);
  return out;
}

/** Plain text from ADF, for previews and keyword checks. */
export function textFromAdf(node) {
  if (!node || typeof node !== 'object') return '';
  if (Array.isArray(node)) return node.map(textFromAdf).join('');
  if (node.type === 'text') return node.text || '';
  const inner = node.content ? textFromAdf(node.content) : '';
  const block = ['paragraph', 'heading', 'listItem', 'taskItem', 'blockquote', 'codeBlock'];
  return block.includes(node.type) ? inner + '\n' : inner;
}

/**
 * Acceptance criteria: ADF task items (checkboxes) anywhere in the description,
 * or list items under a heading that mentions "acceptance criteria".
 */
export function criteriaFromAdf(doc) {
  const items = [];
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    if (n.type === 'taskItem') {
      const text = textFromAdf(n.content || []).trim();
      if (text) items.push({ text, done: n.attrs && n.attrs.state === 'DONE' });
      return;
    }
    if (n.content) walk(n.content);
  };
  walk(doc);
  if (items.length) return items;

  const blocks = (doc && doc.content) || [];
  let inSection = false;
  for (const b of blocks) {
    if (b.type === 'heading') {
      inSection = /acceptance criteria/i.test(textFromAdf(b));
      continue;
    }
    if (inSection && (b.type === 'bulletList' || b.type === 'orderedList')) {
      for (const li of b.content || []) {
        const text = textFromAdf(li).trim();
        if (text) items.push({ text, done: null });
      }
    }
  }
  return items;
}

function cleanUrl(url) {
  return String(url).replace(/[.,;:)\]]+$/, '');
}

function defaultTitle(kind, url) {
  try {
    const u = new URL(url);
    if (kind === 'pr') {
      const n = u.pathname.match(/(pull|pull-requests|merge_requests)\/(\d+)/);
      const repo = u.pathname.split('/').filter(Boolean).slice(0, 2).join('/');
      return n ? `${repo} #${n[2]}` : repo;
    }
    if (kind === 'loom') return 'Loom walkthrough';
    return u.hostname.replace(/^www\./, '') + (u.pathname.length > 1 ? u.pathname.slice(0, 40) : '');
  } catch {
    return url;
  }
}

/**
 * Merge proof from every source into one ordered, de-duplicated list.
 * sources: { remoteLinks, descriptionLinks, commentLinks, graph, criteria }
 * graph items look like { kind, title, url, source: 'teamwork-graph' }.
 */
export function mergeEvidence({ remoteLinks = [], descriptionLinks = [], commentLinks = [], graph = [], criteria = [] } = {}) {
  const seen = new Map();
  const add = (item) => {
    const key = item.url ? cleanUrl(item.url).toLowerCase() : `${item.kind}:${item.title}`;
    if (seen.has(key)) {
      const prev = seen.get(key);
      if (!prev.title && item.title) prev.title = item.title;
      if (item.source === 'teamwork-graph') prev.source = 'teamwork-graph';
      return;
    }
    seen.set(key, { ...item, url: item.url ? cleanUrl(item.url) : null });
  };

  for (const g of graph) add({ kind: g.kind || 'link', title: g.title || null, url: g.url || null, source: 'teamwork-graph' });
  for (const r of remoteLinks) {
    const kind = classifyUrl(r.url);
    if (kind) add({ kind, title: r.title || null, url: r.url, source: 'jira-link' });
  }
  for (const l of [...descriptionLinks, ...commentLinks]) {
    const kind = classifyUrl(l.url);
    if (kind && kind !== 'link') add({ kind, title: l.title || null, url: l.url, source: 'jira-text' });
  }

  const list = [...seen.values()].map((e) => ({ ...e, title: e.title || defaultTitle(e.kind, e.url) }));
  if (criteria.length) {
    const met = criteria.filter((c) => c.done === true).length;
    const known = criteria.filter((c) => c.done !== null).length;
    list.push({
      kind: 'criteria',
      title: known ? `${met} of ${criteria.length} criteria checked` : `${criteria.length} acceptance criteria`,
      url: null,
      source: 'jira-description',
      items: criteria.slice(0, 12),
    });
  }
  list.sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
  return list.slice(0, 12);
}

/** How strong the proof is, for the agency's own review: 0 (none) to 3. */
export function proofStrength(evidence = []) {
  const kinds = new Set(evidence.map((e) => e.kind));
  let s = 0;
  if (kinds.has('pr') || kinds.has('deploy') || kinds.has('repo')) s += 1;
  if (kinds.has('loom') || kinds.has('design') || kinds.has('doc')) s += 1;
  if (kinds.has('criteria')) s += 1;
  return s;
}
