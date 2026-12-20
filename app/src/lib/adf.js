// Small builders for Atlassian Document Format (used for dispute work items).
export const text = (t, marks) => ({ type: 'text', text: String(t), ...(marks ? { marks } : {}) });
export const link = (t, href) => text(t, [{ type: 'link', attrs: { href } }]);
export const strong = (t) => text(t, [{ type: 'strong' }]);
export const para = (...content) => ({ type: 'paragraph', content: content.filter(Boolean) });
export const heading = (level, t) => ({ type: 'heading', attrs: { level }, content: [text(t)] });
export const quote = (t) => ({ type: 'blockquote', content: [para(text(t))] });
export const bullets = (items) => ({
  type: 'bulletList',
  content: items.map((i) => ({ type: 'listItem', content: [para(...(Array.isArray(i) ? i : [text(i)]))] })),
});
export const doc = (...content) => ({ type: 'doc', version: 1, content: content.filter(Boolean) });
