import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attachContactCopy } from '../src/lib/contactCopy.js';

function environment(native = false, mode = 'success') {
  const button = new EventTarget();
  const target = Object.assign(new EventTarget(), { innerText: 'business.rahmatrafiindrayani@gmail.com' });
  const page = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const timers = new Map();
  const states = [], writes = [];
  let nextTimer = 0, resolveWrite;
  const browser = { navigator: {},
    setTimeout(callback) { timers.set(++nextTimer, callback); return nextTimer; },
    clearTimeout(id) { timers.delete(id); },
  };
  if (native) browser.CommandEvent = Event;
  if (mode !== 'missing') browser.navigator.clipboard = { async writeText(text) {
    writes.push(text);
    if (mode === 'denied') throw new Error('Denied');
    if (mode === 'pending') await new Promise((resolve) => { resolveWrite = resolve; });
  } };
  const cleanup = attachContactCopy({ button, target, onFeedback: (state) => states.push(state) }, browser, page);
  function command(source = button, value = '--copy') {
    const event = new Event('command');
    Object.assign(event, { source, command: value });
    target.dispatchEvent(event);
  }
  async function copy() {
    if (native) command(); else button.dispatchEvent(new Event('click'));
    await Promise.resolve(); await Promise.resolve();
  }
  return { button, target, page, states, writes, timers, cleanup, copy, command,
    async finish() { resolveWrite?.(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); },
    flush() { const pending = [...timers.values()]; timers.clear(); pending.forEach((callback) => callback()); } };
}

for (const native of [true, false]) {
  test(`copy uses exactly one ${native ? 'native command' : 'click fallback'} path, announces repeat copies and cleans its feedback`, async () => {
    const e = environment(native);
    if (native) e.button.dispatchEvent(new Event('click')); else e.command();
    e.command(new EventTarget()); e.command(e.button, '--other');
    assert.equal(e.writes.length, 0);
    await e.copy();
    assert.deepEqual(e.writes, ['business.rahmatrafiindrayani@gmail.com']);
    assert.equal(e.states.at(-1).state, 'copied');
    const firstMessage = e.states.at(-1).message;
    assert.equal(e.timers.size, 1);
    await e.copy();
    assert.equal(e.writes.length, 2);
    assert.notEqual(e.states.at(-1).message, firstMessage, 'repeat copy is announced by VoiceOver too');
    assert.equal(e.timers.size, 1, 'repeat activation replaces its old feedback timer');
    e.flush();
    assert.deepEqual(e.states.at(-1), { state: 'idle', message: '' });
    e.cleanup();
    const count = e.states.length;
    await e.copy();
    assert.equal(e.states.length, count);
    assert.equal(e.timers.size, 0);
  });
}

test('denied or missing clipboard shows an actionable failure and permits retry', async () => {
  for (const mode of ['denied', 'missing']) {
    const e = environment(false, mode);
    await e.copy();
    assert.equal(e.states.at(-1).state, 'failed');
    assert.match(e.states.at(-1).message, /Use the email link/);
    await e.copy();
    assert.equal(e.states.at(-1).state, 'failed');
    assert.equal(e.timers.size, 1);
    e.cleanup();
  }
});

test('hidden tabs and StrictMode cleanup reject a pending clipboard result and remove timers/listeners', async () => {
  for (const hidden of [true, false]) {
    const e = environment(true, 'pending');
    await e.copy();
    assert.equal(e.states.at(-1).state, 'copying');
    if (hidden) { e.page.visibilityState = 'hidden'; e.page.dispatchEvent(new Event('visibilitychange')); }
    else e.cleanup();
    const count = e.states.length;
    await e.finish();
    assert.equal(e.states.length, count);
    assert.equal(e.timers.size, 0);
    e.cleanup();
  }
});
