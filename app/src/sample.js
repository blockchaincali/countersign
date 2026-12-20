// "Try it in 3 minutes": creates a month of finished, clearly-labelled sample
// deliverables in a project the judge chooses, so the full flow can be tried
// on an empty site. Every sample item is labelled countersign-sample.
import * as jira from './services/jira.js';
import * as store from './services/store.js';
import * as adf from './lib/adf.js';

const task = (t, done = true) => ({ type: 'taskItem', attrs: { localId: Math.random().toString(36).slice(2), state: done ? 'DONE' : 'TODO' }, content: [adf.text(t)] });
const tasks = (items) => ({ type: 'taskList', attrs: { localId: Math.random().toString(36).slice(2) }, content: items.map(([t, d]) => task(t, d)) });

export const SAMPLE = [
  {
    summary: 'Checkout: one-page flow with saved cards',
    hours: 14,
    links: [
      ['https://github.com/northwind-sample/storefront/pull/42', 'storefront #42 · One-page checkout'],
      ['https://www.loom.com/share/countersign-sample-checkout-walkthrough', 'Loom: checkout walkthrough (sample)'],
    ],
    criteria: [['Guest and signed-in checkout on one page', true], ['Saved cards shown for returning buyers', true], ['Works on mobile Safari and Chrome', true]],
  },
  {
    summary: 'Order confirmation emails in four languages',
    hours: 6.5,
    links: [['https://github.com/northwind-sample/storefront/pull/45', 'storefront #45 · Localised order emails']],
    criteria: [['English, French, German and Spanish templates', true], ['Client approved the copy', true]],
  },
  {
    summary: 'Product search: typo tolerance and filters',
    hours: 11,
    links: [
      ['https://github.com/northwind-sample/storefront/pull/47', 'storefront #47 · Search relevance'],
      ['https://northwind-sample-storefront.vercel.app/search', 'Preview deployment (sample)'],
    ],
    criteria: [['"sneekers" finds sneakers', true], ['Filter by size and colour', true], ['Results under 300 ms', false]],
  },
  {
    summary: 'Accessibility fixes from the November audit',
    hours: 8,
    links: [['https://www.loom.com/share/countersign-sample-a11y-before-after', 'Loom: before and after (sample)']],
    criteria: [['All images have alt text', true], ['Keyboard focus visible everywhere', true]],
  },
  {
    summary: 'Admin: export orders to CSV',
    hours: 3.5,
    links: [['https://github.com/northwind-sample/storefront/pull/51', 'storefront #51 · CSV export']],
    criteria: [],
  },
  {
    summary: 'Homepage hero redesign',
    hours: 5,
    links: [['https://www.figma.com/design/countersign-sample/homepage-hero', 'Figma: hero, final (sample)']],
    criteria: [['Client signed off on the design', false]],
  },
];

export async function loadSample(projectKey) {
  if (!projectKey) throw new Error('Choose a project first.');
  const made = [];
  for (const s of SAMPLE) {
    const blocks = [
      adf.para(adf.strong('Sample deliverable created by Countersign'), adf.text(' so you can try the acceptance flow. Links are illustrative.')),
    ];
    if (s.criteria.length) blocks.push(adf.heading(3, 'Acceptance criteria'), tasks(s.criteria));
    const created = await jira.createIssue(projectKey, { summary: s.summary, descriptionAdf: adf.doc(...blocks), labels: ['countersign-sample'] }, 'user');
    for (const [url, title] of s.links) await jira.addRemoteLink(created.key, url, title, 'user').catch(() => {});
    await jira.addWorklog(created.key, Math.round(s.hours * 3600), 'user').catch(() => {});
    const done = await jira.moveToDone(created.key, 'user').catch(() => false);
    made.push({ key: created.key, done });
  }
  const settings = await store.getSettings(projectKey);
  if (!settings.hourlyRate) await store.saveSettings(projectKey, { hourlyRate: 95, currency: 'USD', mode: 'time', agencyName: settings.agencyName || 'Northwind Studio' });
  return { created: made, notDone: made.filter((m) => !m.done).map((m) => m.key) };
}
