import assert from 'node:assert/strict';
import test from 'node:test';
import { createSchema, validateDocument } from 'sanity';
import { createStructureBuilder } from 'sanity/structure';
import config from '../sanity.config.js';
import { portfolioStructure, projectTemplates } from '../projectStructure.js';

const workspace = {
  schema: createSchema({ name: 'test', types: config.schema.types }),
};

const experience = {
  _id: 'experience-validation-check',
  _type: 'experience',
  organization: 'Community organization',
  role: 'Developer',
  startYear: 2025,
};

function validate(fields, base = experience) {
  return validateDocument({
    document: { ...base, ...fields },
    workspace,
    getClient: () => ({ fetch: async () => true, withConfig() { return this; } }),
    getDocumentExists: async ({ id }) => id.startsWith('image-'),
  });
}

test('Studio registers Experience with an optional end year and an explicit Present toggle', async () => {
  const type = workspace.schema.get('experience');
  assert.ok(type, 'Experience is missing from the Studio workspace');
  assert.equal(type.fields.find(({ name }) => name === 'isCurrent').type.jsonType, 'boolean');
  assert.equal(type.initialValue?.isCurrent, undefined);
  assert.deepEqual(await validate({}), []);
  assert.deepEqual(await validate({ isCurrent: true }), []);
  assert.deepEqual(await validate({ endYear: 2025 }), []);
});

test('Experience requires an organization, role, and a four-digit start year', async () => {
  const missing = await validate({ organization: ' ', role: undefined, startYear: undefined });
  assert.deepEqual(missing.map(({ path }) => path[0]).sort(), ['organization', 'role', 'startYear']);

  for (const startYear of [25, 2025.5, 10000]) {
    assert.ok((await validate({ startYear })).some(({ path }) => path[0] === 'startYear'));
  }
});

test('Experience requires a valid end year when one is entered', async () => {
  const earlierYear = await validate({ endYear: 2024 });
  assert.ok(earlierYear.some(({ path, message }) => path[0] === 'endYear' && /start year/i.test(message)));

  const currentRole = await validate({ isCurrent: true, endYear: 2026 });
  assert.ok(currentRole.some(({ path, message }) => path[0] === 'endYear' && /current role/i.test(message)));

  assert.ok((await validate({ endYear: 2026.5 })).some(({ path }) => path[0] === 'endYear'));
});

test('Education uses a program and validates dates like Experience', async () => {
  const type = workspace.schema.get('education');
  assert.ok(type);
  assert.equal(type.fields.find(({ name }) => name === 'role').type.title, 'Program');
  const education = {
    _id: 'education-validation-check', _type: 'education', organization: 'University', role: 'Informatics', startYear: 2024,
  };
  assert.deepEqual(await validate({ isCurrent: true }, education), []);
  assert.ok((await validate({ endYear: 2023 }, education)).some(({ path }) => path[0] === 'endYear'));
});

test('Profile is a singleton with a required heading and nonblank paragraphs', async () => {
  assert.ok(config.document.singletons.includes('profile'));
  const profile = { _id: 'profile', _type: 'profile', bioHeading: 'Making AI easier to use.', biography: ['First paragraph.'] };
  assert.deepEqual(await validate({}, profile), []);
  assert.ok((await validate({ biography: [] }, profile)).some(({ path }) => path[0] === 'biography'));
  const blank = await validate({ bioHeading: '  ', biography: ['  '] }, profile);
  assert.ok(blank.some(({ path }) => path[0] === 'bioHeading'));
  assert.ok(blank.some(({ path }) => path[0] === 'biography'));
});

const contact = { _id: 'contact', _type: 'contact' };
const contactFields = {
  email: 'business@example.com',
  whatsappNumber: '+12025550123',
  githubUsername: 'sample-profile',
  instagramUsername: 'sample.profile_1',
};

test('Studio has one Contact document with four required fields and an email input', async () => {
  assert.ok(config.document.singletons.includes('contact'));
  const type = workspace.schema.get('contact');
  assert.deepEqual(type.fields.map(({ name }) => name), Object.keys(contactFields));
  assert.equal(type.fields[0].type.name, 'email');
  assert.deepEqual(await validate(contactFields, contact), []);
  const missing = await validate({}, contact);
  assert.deepEqual(missing.map(({ path }) => path[0]).sort(), Object.keys(contactFields).sort());
});

test('Contact rejects values that cannot be used to build its public links', async () => {
  const invalid = {
    email: ['mailto:business@example.com', 'business@', '   '],
    whatsappNumber: ['081234567890', '+62 81234567890', '+0123456789', '+1234567890123456'],
    githubUsername: ['@sample-profile', 'https://github.com/sample-profile', 'sample.profile', '-sample'],
    instagramUsername: ['@sample.profile', 'https://instagram.com/sample.profile', '..', 'a'.repeat(31)],
  };

  for (const [field, values] of Object.entries(invalid)) {
    for (const value of values) {
      const problems = await validate({ ...contactFields, [field]: value }, contact);
      assert.ok(problems.some(({ path, level }) => path[0] === field && level === 'error'), `${field} accepted ${value}`);
    }
  }
});

const gallery = { _id: 'gallery', _type: 'gallery' };
const photos = Array.from({ length: 13 }, (_, index) => ({
  _key: `photo-${index}`,
  _type: 'galleryPhoto',
  asset: { _type: 'reference', _ref: `image-${index.toString(16).padStart(40, '0')}-800x1000-webp` },
  alt: 'Participants posing together after a workshop.',
}));

test('Gallery accepts up to twelve photos in a singleton', async () => {
  assert.ok(config.document.singletons.includes('gallery'));
  assert.ok(workspace.schema.get('gallery'));
  assert.deepEqual(await validate({ photos: [] }, gallery), []);
  assert.deepEqual(await validate({ photos: photos.slice(0, 12) }, gallery), []);
  const overflow = await validate({ photos }, gallery);
  assert.ok(overflow.some(({ path, level, message }) => path[0] === 'photos' && level === 'error' && /12/.test(message)));
});

test('Gallery requires an uploaded image and meaningful alt text for each photo', async () => {
  const missing = await validate({ photos: [{ ...photos[0], asset: undefined, alt: undefined }] }, gallery);
  assert.ok(missing.some(({ path, level, message }) => path[0] === 'photos' && level === 'error' && /upload|image|asset/i.test(message)));
  assert.ok(missing.some(({ path, level }) => path.at(-1) === 'alt' && level === 'error'));
  const blank = await validate({ photos: [{ ...photos[0], alt: '  ' }] }, gallery);
  assert.ok(blank.some(({ path, level }) => path.at(-1) === 'alt' && level === 'error'));
});

const project = {
  _id: 'project-validation-check',
  _type: 'project',
  title: 'Furniture studio',
  slug: { _type: 'slug', current: 'furniture-studio' },
  category: 'web-app',
  purpose: 'skill-practice',
  status: 'prototype',
  order: 100,
  summary: 'A furniture studio design prototype.',
  role: 'UI/UX Design',
  practiceStory: { goal: 'Practice catalog design', exploration: 'Compare two filters' },
  cover: { _type: 'image', asset: photos[0].asset, alt: 'Furniture studio home page' },
  technologies: ['React'],
};

test('Projects adds three filtered lists with matching creation templates and preserves existing Studio menus', () => {
  const source = {
    schema: workspace.schema,
    templates: projectTemplates,
    document: {
      singletons: config.document.singletons.map((id) => ({ id, schemaType: id, documentId: id })),
      resolveNewDocumentOptions: () => [],
    },
    i18n: { t: (key) => key },
  };
  const builder = createStructureBuilder({ source, perspectiveStack: ['published'] });
  const { items } = portfolioStructure(builder).serialize();
  assert.deepEqual(items.map(({ id }) => id), ['education', 'experience', 'profile', 'gallery', 'contact', 'projects']);
  const [all, ...categories] = items.at(-1).child.items;
  assert.equal(all.id, 'all-projects');
  assert.deepEqual(categories.map(({ id }) => id), ['web-app', 'mobile-app', 'ai-integration']);
  for (const { id, child } of categories) {
    assert.match(child.options.filter, /category == \$category/);
    assert.equal(child.options.params.category, id);
    assert.deepEqual(child.initialValueTemplates.map(({ templateId }) => templateId), [`project-${id}`]);
  }
});

test('Projects supports all three categories independently of the story format', async () => {
  const type = workspace.schema.get('project');
  assert.ok(type);
  assert.equal(config.document.singletons.includes('project'), false);
  assert.deepEqual(type.fields.find(({ name }) => name === 'category').type.options.list.map(({ value }) => value),
    ['web-app', 'mobile-app', 'ai-integration']);
  assert.deepEqual(config.schema.templates([]), projectTemplates);
  assert.deepEqual(projectTemplates.map(({ value }) => value.category), ['web-app', 'mobile-app', 'ai-integration']);
  assert.deepEqual(await validate({}, project), []);
  assert.deepEqual(await validate({ category: 'mobile-app', purpose: 'problem-solving',
    problemStory: { problem: 'Users cannot compare prices', solution: 'Show prices side by side' }, practiceStory: {} }, project), []);
  const missing = await validate({ practiceStory: undefined }, project);
  assert.ok(missing.some(({ path }) => path[0] === 'practiceStory'));
  const incomplete = await validate({ purpose: 'problem-solving', problemStory: { problem: 'Missing search' } }, project);
  assert.ok(incomplete.some(({ path }) => path.at(-1) === 'solution'));
});

test('AI details are required for AI Integration and hidden data does not block other categories', async () => {
  const incomplete = await validate({ category: 'ai-integration', aiDetails: { input: 'A message' } }, project);
  assert.ok(incomplete.some(({ path }) => path.at(-1) === 'function'));
  assert.ok(incomplete.some(({ path }) => path.at(-1) === 'output'));
  assert.deepEqual(await validate({ category: 'ai-integration',
    aiDetails: { input: 'A message', function: 'Classify the intent', output: 'An intent label' } }, project), []);
  assert.deepEqual(await validate({ aiDetails: {} }, project), []);
});

test('Projects validates route, sample claims, screenshot text, and external links', async () => {
  const invalid = await validate({
    purpose: 'problem-solving', category: 'other', slug: { current: 'Invalid/path' },
    problemStory: { problem: 'Missing search', solution: 'Add filters', outcome: 'Faster results' },
    screenshots: [{ ...photos[0], _type: 'projectScreenshot', alt: '  ' }],
    links: { demoUrl: 'mailto:guest@example.com' },
  }, project);
  for (const name of ['category', 'slug', 'evidence', 'alt', 'caption', 'demoUrl']) {
    assert.ok(invalid.some(({ path }) => path.includes(name)), `${name} accepted an invalid value`);
  }
});
