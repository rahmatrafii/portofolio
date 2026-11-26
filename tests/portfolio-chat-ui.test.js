import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('Home omits the experimental chat while the standalone dialog and CV download remain available', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.jsx');
    const home = renderToStaticMarkup(createElement(App));
    assert.equal(home.includes('Ask about Rafi'), false, 'active Home must omit the experimental chat');

    const { default: PortfolioChat } = await server.ssrLoadModule('/src/components/PortfolioChat.jsx');
    const html = renderToStaticMarkup(createElement(PortfolioChat));
    assert.match(html, /aria-haspopup="dialog"[^>]*>Ask about Rafi<\/button>/);
    const [dialog] = html.match(/<dialog class="portfolio-chat"[\s\S]*?<\/dialog>/) ?? [];
    assert.ok(dialog);
    assert.doesNotMatch(dialog, /^<dialog[^>]*\bopen\b/);
    assert.match(dialog, /aria-labelledby="[^"]+"/);
    assert.match(dialog, /<label[^>]*>Your question<\/label>/);
    assert.match(dialog, /download="Rahmat-Rafi-Indrayani-CV\.pdf"/);
  } finally {
    await server.close();
  }
});
