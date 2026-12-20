import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyUrl, linksFromAdf, criteriaFromAdf, mergeEvidence, proofStrength } from '../src/lib/evidence.js';

test('classifies the proof a client can open', () => {
  assert.equal(classifyUrl('https://www.loom.com/share/abc123'), 'loom');
  assert.equal(classifyUrl('https://github.com/acme/shop/pull/42'), 'pr');
  assert.equal(classifyUrl('https://bitbucket.org/acme/shop/pull-requests/7'), 'pr');
  assert.equal(classifyUrl('https://gitlab.com/acme/shop/-/merge_requests/3'), 'pr');
  assert.equal(classifyUrl('https://acme.atlassian.net/wiki/spaces/ENG/pages/1/Spec'), 'doc');
  assert.equal(classifyUrl('https://www.figma.com/design/x/hero'), 'design');
  assert.equal(classifyUrl('https://shop-preview.vercel.app/'), 'deploy');
  assert.equal(classifyUrl('https://github.com/acme/shop'), 'repo');
  assert.equal(classifyUrl('https://example.com/x'), 'link');
  assert.equal(classifyUrl('not a url'), null);
});

test('collects links from ADF: marks, smart links and bare URLs', () => {
  const doc = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'PR', marks: [{ type: 'link', attrs: { href: 'https://github.com/a/b/pull/1' } }] }] },
      { type: 'paragraph', content: [{ type: 'inlineCard', attrs: { url: 'https://www.loom.com/share/x' } }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'see https://acme.atlassian.net/wiki/x/abc for spec' }] },
    ],
  };
  const urls = linksFromAdf(doc).map((l) => l.url);
  assert.deepEqual(urls, ['https://github.com/a/b/pull/1', 'https://www.loom.com/share/x', 'https://acme.atlassian.net/wiki/x/abc']);
});

test('reads acceptance criteria from task lists, with checked state', () => {
  const doc = { type: 'doc', content: [{ type: 'taskList', content: [
    { type: 'taskItem', attrs: { state: 'DONE' }, content: [{ type: 'text', text: 'Works on mobile' }] },
    { type: 'taskItem', attrs: { state: 'TODO' }, content: [{ type: 'text', text: 'Under 300 ms' }] },
  ] }] };
  assert.deepEqual(criteriaFromAdf(doc), [{ text: 'Works on mobile', done: true }, { text: 'Under 300 ms', done: false }]);
});

test('reads acceptance criteria from a list under the heading', () => {
  const doc = { type: 'doc', content: [
    { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'Acceptance Criteria' }] },
    { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Exports CSV' }] }] }] },
    { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'Notes' }] },
    { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'not a criterion' }] }] }] },
  ] };
  assert.deepEqual(criteriaFromAdf(doc), [{ text: 'Exports CSV', done: null }]);
});

test('merges proof from every source without duplicates, graph first, criteria summarised', () => {
  const ev = mergeEvidence({
    graph: [{ kind: 'pr', title: 'shop #42', url: 'https://github.com/a/shop/pull/42' }],
    remoteLinks: [{ url: 'https://github.com/a/shop/pull/42', title: 'dupe' }, { url: 'https://www.loom.com/share/z', title: 'Walkthrough' }],
    descriptionLinks: [{ url: 'https://example.com/random' }],
    criteria: [{ text: 'a', done: true }, { text: 'b', done: false }],
  });
  assert.deepEqual(ev.map((e) => e.kind), ['criteria', 'pr', 'loom']);
  assert.equal(ev.find((e) => e.kind === 'pr').source, 'teamwork-graph');
  assert.equal(ev.find((e) => e.kind === 'criteria').title, '1 of 2 criteria checked');
});

test('proof strength rewards code, show-and-tell and criteria', () => {
  assert.equal(proofStrength([]), 0);
  assert.equal(proofStrength([{ kind: 'pr' }, { kind: 'loom' }, { kind: 'criteria' }]), 3);
  assert.equal(proofStrength([{ kind: 'link' }]), 0);
});
