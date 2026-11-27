import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readPublishedProjects } from '../src/lib/sanityProjects.js';
import { resolveProjectRoute } from '../src/data/projects.js';

const asset = (width, height, digit = 'a') => `image-${digit.repeat(40)}-${width}x${height}-webp`;
const photo = (width, height) => ({ assetId: asset(width, height), alt: 'A project screen' });
const design = {
  _id: 'project-test', slug: 'test-mobile', category: 'mobile-app', purpose: 'skill-practice', status: 'prototype',
  title: 'Mobile concept', role: 'UI/UX Design', summary: 'A mobile prototype.',
  practiceStory: { goal: 'Practice navigation', exploration: 'Compared two patterns' },
  problemStory: { problem: 'Do not display a saved inactive story' },
  aiDetails: { input: 'Do not display hidden AI data' },
  cover: photo(1600, 900),
  screenshots: [{ ...photo(750, 1624), _key: 'screen-1', caption: 'Mobile view' }],
  technologies: ['React', ' react ', 'Future framework'],
  links: { demoUrl: 'https://example.com/demo', repositoryUrl: 'javascript:alert(1)' },
};

test('published projects resolve new detail URLs, preserve mobile screenshots and only surface the active story', () => {
  const entries = readPublishedProjects([design]);
  const [project] = entries;
  assert.equal(resolveProjectRoute('/mobile-app/test-mobile', entries).project, project);
  assert.deepEqual(project.story.map(({ text }) => text), ['Practice navigation', 'Compared two patterns']);
  assert.equal(project.ai.length, 0);
  assert.equal(project.coverAlt, 'A project screen');
  assert.match(project.image, /cdn\.sanity\.io\/images\//);
  assert.deepEqual([project.screenshots[0].width, project.screenshots[0].height], [750, 1624]);
  assert.deepEqual(project.technologies, [{ name: 'React', icon: '/icons/react.svg' }, { name: 'Future framework' }]);
  assert.deepEqual(project.links, [{ label: 'Demo', href: 'https://example.com/demo' }]);
});

test('empty collections remain empty and duplicate routes or invalid documents fail safely', () => {
  assert.deepEqual(readPublishedProjects([]), []);
  assert.equal(resolveProjectRoute('/web-app/sesi-coffee', []).type, 'not-found');
  assert.throws(() => readPublishedProjects([design, { ...design, _id: 'duplicate' }]));
  assert.throws(() => readPublishedProjects([{ ...design, category: 'other' }]));
  assert.throws(() => readPublishedProjects([{ ...design, cover: { ...design.cover, assetId: 'https://example.com/image' } }]));
  assert.throws(() => readPublishedProjects([{ ...design, purpose: 'problem-solving', problemStory: { problem: 'A problem' } }]));
  assert.throws(() => readPublishedProjects([{ ...design, _id: 'drafts.project-test' }]));
});

test('AI Integration exposes only the verified case study and its AI workflow', () => {
  const [project] = readPublishedProjects([{
    ...design, category: 'ai-integration', purpose: 'problem-solving',
    problemStory: { problem: 'Slow triage', solution: 'Group support requests', outcome: 'Unverified claim' },
    aiDetails: { input: 'Support ticket', function: 'Assign a category', output: 'Category label' },
  }]);
  assert.deepEqual(project.story.map(({ text }) => text), ['Slow triage', 'Group support requests']);
  assert.deepEqual(project.ai.map(({ text }) => text), ['Support ticket', 'Assign a category', 'Category label']);
});
