const test = require('node:test');
const assert = require('node:assert/strict');
const { encodeState, decodeState, canShare, MAX_SHARE_LENGTH } = require('./state.js');

test('encode then decode keeps direction and text', () => {
  const state = { dir: 'i2t', text: 'rāma + sītā & co. 100%' };
  const decoded = decodeState('#' + encodeState(state));
  assert.deepEqual(decoded, state, 'round trip of state');
});

test('Telugu text survives the URL', () => {
  const state = { dir: 't2i', text: 'తెలుగు' };
  assert.deepEqual(decodeState('#' + encodeState(state)), state, 'Telugu round trip');
});

test('empty or unknown hash gives defaults', () => {
  assert.deepEqual(decodeState(''), { dir: 't2i', text: '' }, 'empty hash');
  assert.deepEqual(decodeState('#d=zzz&t=x'), { dir: 't2i', text: 'x' }, 'unknown direction falls back to t2i');
});

test('canShare respects the length limit', () => {
  const base = 'https://kesava.github.io/iast-telugu/';
  assert.equal(canShare({ dir: 't2i', text: 'a' }, base), true, 'short text can be shared');
  assert.equal(canShare({ dir: 't2i', text: 'a'.repeat(MAX_SHARE_LENGTH) }, base), false, 'long text cannot be shared');
});
