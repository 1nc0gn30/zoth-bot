import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ZothBotShare = require('../public/zothbot_share.js');

test('parseBotView reads ring+harness, drops invalid', () => {
  assert.deepEqual(
    ZothBotShare.parseBotView('?ring=2&harness=ollama'),
    { ring: 2, harness: 'ollama' }
  );
  assert.equal(ZothBotShare.parseBotView('?ring=9&harness=skynet'), null);
  assert.deepEqual(ZothBotShare.parseBotView('?harness=GROK'), { harness: 'grok' });
  assert.deepEqual(ZothBotShare.parseBotView('?ring=0'), { ring: 0 });
  assert.equal(ZothBotShare.parseBotView(''), null);
});

test('buildBotQuery round-trips through parseBotView', () => {
  const o = { ring: 3, harness: 'copilot' };
  assert.deepEqual(ZothBotShare.parseBotView(ZothBotShare.buildBotQuery(o)), o);
});

test('buildBotQuery drops invalid values silently', () => {
  assert.equal(ZothBotShare.buildBotQuery({ ring: 7, harness: 'x' }), '');
  assert.ok(ZothBotShare.buildBotQuery({ ring: 1 }).includes('ring=1'));
});

test('RINGS and HARNESSES match the studio controls', () => {
  assert.deepEqual(ZothBotShare.RINGS, { 0: 'SOVEREIGN', 1: 'SYSADMIN', 2: 'TOOLMASTER', 3: 'SPECTRE' });
  assert.deepEqual(Object.keys(ZothBotShare.HARNESSES), ['hermes', 'grok', 'ollama', 'copilot']);
});
