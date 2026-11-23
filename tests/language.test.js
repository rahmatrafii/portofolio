import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { projectCategories, projects, resolveProjectRoute } from '../src/data/projects.js';

function assertEnglishCopy(markup, page) {
  const attributes = [...markup.matchAll(/\b(?:alt|aria-label|title)="([^"]*)"/g)].map((match) => match[1]);
  const copy = [markup.replace(/<[^>]*>/g, ' '), ...attributes].join(' ');
  assert.doesNotMatch(copy, /\b(saya|tentang|unduh|lihat|tutup|buka|salin|tersalin|teknologi|lainnya|belum|ditemukan|kembali|pratinjau|proyek|sekarang|perguruan|komunitas|jaringan)\b/i, `${page} must use English UI copy`);
}

test('English page language and UI copy cover Home, project collections, legacy details, dialogs and missing routes', async () => {
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(index, /<html lang="en">/);
  assert.match(index, /Rafi is an AI Engineer building AI apps/);
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.jsx');
    const { default: ProjectPage } = await server.ssrLoadModule('/src/components/ProjectPage.jsx');
    const { default: ProjectModal } = await server.ssrLoadModule('/src/components/ProjectModal.jsx');
    const home = renderToStaticMarkup(createElement(App));
    const navIds = [...home.matchAll(/class="navigation-item"[^>]*href="#([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(navIds, ['home', 'about', 'projects', 'contact']);
    assert.match(home, /id="journey"/);
    assert.doesNotMatch(home, /href="#journey"/);
    assertEnglishCopy(home, 'Home');
    for (const category of projectCategories) {
      assertEnglishCopy(renderToStaticMarkup(createElement(ProjectPage, { route: resolveProjectRoute(`/${category.slug}`) })), category.label);
    }
    for (const project of projects) {
      const route = resolveProjectRoute(`/${project.category}/${project.slug}`);
      assert.equal(route.type, 'detail', 'existing bookmarked URLs remain valid');
      assertEnglishCopy(renderToStaticMarkup(createElement(ProjectPage, { route })), project.title);
      assertEnglishCopy(renderToStaticMarkup(createElement(ProjectModal, { selection: { project }, onClose() {} })), `${project.title} dialog`);
    }
    for (const path of ['/missing', '/web-app/missing']) {
      assertEnglishCopy(renderToStaticMarkup(createElement(ProjectPage, { route: resolveProjectRoute(path) })), path);
    }
  } finally {
    await server.close();
  }
});
