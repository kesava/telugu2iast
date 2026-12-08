const test = require('node:test');
const assert = require('node:assert/strict');
const { teluguToIast, iastToTelugu } = require('./engine.js');

// Explicit \u escapes, so the input is guaranteed to be in the form each test names.
test('decomposed ai sign (U+0C46 U+0C56) is normalised before converting', () => {
  const decomposed = 'కై'; // KA + E sign + length mark
  const precomposed = 'కై'; // KA + AI sign
  assert.notEqual(decomposed, precomposed, 'input really is decomposed');
  assert.equal(teluguToIast(decomposed), 'kai', 'decomposed ai sign becomes ai');
  assert.equal(teluguToIast(precomposed), 'kai', 'precomposed ai sign becomes ai');
});

test('candrabindu and ring-below use the expected code points', () => {
  assert.equal(teluguToIast('అఁ'), 'am̐', 'candrabindu is m + U+0310');
  assert.equal(teluguToIast('ఋ'), 'r̥', 'vocalic r is r + U+0325');
  assert.equal(iastToTelugu('r̥̄'), 'ౠ', 'r + ring + macron is the long vocalic r');
});
