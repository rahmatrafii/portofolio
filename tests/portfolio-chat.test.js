import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findChatFaq, materializeChatReply } from '../src/data/chat.js';
import worker from '../worker/chat.js';

const address = 'https://portfolio.example/api/chat';
const limit = { limit: async () => ({ success: true }) };

function ask(question, env = {}, history = []) {
  return worker.fetch(new Request(address, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history }),
  }), env);
}

test('the local FAQ uses the real CV and identifies Sesi Coffee and the empty collections', () => {
  const cv = findChatFaq('Unduh CV!');
  assert.equal(cv.language, 'id');
  assert.deepEqual(cv.sources, [{ label: 'Unduh CV', href: '/documents/Rahmat-Rafi-Indrayani-CV.pdf', download: 'Rahmat-Rafi-Indrayani-CV.pdf' }]);
  const projects = findChatFaq('Projects');
  assert.match(projects.text, /Sesi Coffee/);
  assert.match(projects.text, /no projects/i);
  assert.ok(projects.sources.some(({ href }) => href === '/ai-integration'));
  assert.match(findChatFaq('About Rafi').text, /Rahmat Rafi Indrayani is an AI Engineer/);
  assert.match(findChatFaq('Siapa Rafi?').text, /Rahmat Rafi Indrayani adalah AI Engineer/);
  assert.equal(findChatFaq('Bagaimana cara menghubungi Rafi?').language, 'id');
  assert.equal(findChatFaq('How many clients did Rafi have?'), null);
});

test('Gemma selects grounded records and partial answers include a contact source', async () => {
  const env = { CHAT_RATE_LIMITER: limit, AI: { async run(model, options) {
    assert.equal(model, '@cf/google/gemma-4-26b-a4b-it');
    assert.equal(options.chat_template_kwargs.enable_thinking, false);
    assert.equal(options.response_format.type, 'json_schema');
    assert.equal(options.response_format.json_schema.name, 'portfolio_records');
    assert.deepEqual(options.response_format.json_schema.schema.required, ['ids', 'language', 'complete']);
    assert.match(options.messages[0].content, /GDGoC/);
    assert.doesNotMatch(options.messages[0].content, /@gmail|wa\.me/);
    assert.match(options.messages.at(-1).content, /GDGoC/);
    return { choices: [{ message: { content: JSON.stringify({ ids: ['gdgoc'], language: 'id', complete: false }) } }] };
  } } };
  const response = await ask('Kapan dan apa kontribusinya?', env, ['Ceritakan tentang GDGoC']);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const reply = await response.json();
  assert.equal(reply.status, 'partial');
  assert.match(reply.text, /GDGoC.*Developer & Speaker.*2025/);
  assert.match(reply.text, /belum/);
  assert.deepEqual(reply.sources.map(({ href }) => href), ['#journey', '#contact']);
});

test('invented record IDs and model text cannot become an answer', async () => {
  const env = { CHAT_RATE_LIMITER: limit, AI: { run: async () => ({ response: '{"ids":["constructor","https://untrusted.example"],"language":"en","complete":true,"text":"invented project"}' }) } };
  const response = await ask('What were his results?', env);
  const reply = await response.json();
  assert.equal(reply.status, 'unavailable');
  assert.doesNotMatch(JSON.stringify(reply), /invented|untrusted/);
  assert.equal(materializeChatReply({ ids: [], language: 'en', complete: false }).status, 'unknown');
});

test('FAQ survives missing AI, provider throttling and per-visitor limits', async () => {
  assert.equal((await (await ask('Experience')).json()).status, 'answered');
  const noAI = await ask('What did he build in the community?');
  assert.equal(noAI.status, 503);
  assert.equal((await noAI.json()).status, 'unavailable');
  const throttled = await ask('Boleh ceritakan soal karier Rafi?', {
    AI: { run() { assert.fail('rate-limited requests must not invoke Gemma'); } },
    CHAT_RATE_LIMITER: { limit: async () => ({ success: false }) },
  });
  assert.equal(throttled.status, 429);
  assert.equal((await throttled.json()).language, 'id');
  const providerFailure = await ask('What did he build?', { CHAT_RATE_LIMITER: limit, AI: { run: async () => { throw Error('provider unavailable'); } } });
  assert.equal(providerFailure.status, 503);
});

test('the endpoint bounds input and rejects foreign origins before inference', async () => {
  const env = { AI: { run() { assert.fail('invalid requests must not invoke Gemma'); } }, CHAT_RATE_LIMITER: limit };
  assert.equal((await ask('x'.repeat(501), env)).status, 400);
  assert.equal((await ask('Question', env, ['one', 'two', 'three'])).status, 400);
  const oversized = new Request(address, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'.padEnd(8200) });
  assert.equal((await worker.fetch(oversized, env)).status, 413);
  const foreign = new Request(address, { method: 'POST', headers: { Origin: 'https://other.example' } });
  assert.equal((await worker.fetch(foreign, env)).status, 403);
  assert.equal((await worker.fetch(new Request(address), env)).status, 405);
});
