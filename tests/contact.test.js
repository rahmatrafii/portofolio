import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { contact } from '../src/data/portfolio.js';

test('contact offers the business email, three social destinations and an independent accessible copy action', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: Contact } = await server.ssrLoadModule('/src/components/Contact.jsx');
    const html = renderToStaticMarkup(createElement(Contact));
    assert.match(html, /<footer class="contact" id="contact" aria-labelledby="contact-heading"/);
    assert.match(html, /<h2 id="contact-heading">Let’s talk about your AI project\.<\/h2>/);
    assert.equal(contact.whatsapp.url, 'https://wa.me/62881026908422', 'the supplied local number must use country code 62 without its leading zero');
    assert.ok(html.includes(contact.whatsapp.number));
    assert.equal(contact.email.address, 'business.rahmatrafiindrayani@gmail.com');
    assert.ok(html.includes(`href="mailto:${contact.email.address}"`));
    assert.ok(html.includes(`id="contact-email-address">${contact.email.address}</span>`));
    for (const url of ['https://wa.me/62881026908422', 'https://github.com/rahmatrafii', 'https://www.instagram.com/rt_rafii/']) {
      assert.ok(html.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`));
    }
    assert.equal([...html.matchAll(/\(opens in a new tab\)/g)].length, 3);
    assert.equal([...html.matchAll(/<a\b/g)].length, 5);
    assert.match(html, /href="#home">Back to top/);
    assert.doesNotMatch(html, /<form|href="#"|onClick|tabindex="0"|disabled=""/);
    assert.equal([...html.matchAll(/<button\b/g)].length, 1);
    assert.match(html, /type="button" command="--copy" command[Ff]or="contact-email-address"/);
    assert.match(html, /<p class="contact-copy-status" role="status" aria-atomic="true"><\/p>/);
    for (const [link] of html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)) assert.doesNotMatch(link, /<button/, 'copy must not be nested in a link');
    for (const [, path] of html.matchAll(/<img src="([^"]+)"[^>]*alt=""/g)) {
      assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), `Missing ${path}`);
    }
    assert.equal([...html.matchAll(/<img\b/g)].length, 4);
    assert.ok(html.includes(`© ${new Date().getFullYear()} Rafi`));

    const updated = renderToStaticMarkup(createElement(Contact, { contact: {
      ...contact, email: { address: 'edited+contact@example.com', url: 'mailto:edited%2Bcontact@example.com' },
    } }));
    assert.match(updated, /href="mailto:edited%2Bcontact@example\.com"/);
    assert.match(updated, /id="contact-email-address">edited\+contact@example\.com<\/span>/);
    assert.match(updated, /command="--copy" command[Ff]or="contact-email-address"/);
    assert.ok(!updated.includes(contact.email.address));
  } finally { await server.close(); }
});
