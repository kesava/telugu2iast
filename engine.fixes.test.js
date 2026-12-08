const test = require('node:test');
const assert = require('node:assert/strict');
const { teluguToIast, iastToTelugu } = require('./engine.js');

test('ZWNJ and ZWJ are ignored in Telugu input', () => {
  assert.equal(teluguToIast('క‌ా'), 'kā', 'ZWNJ between consonant and sign');
  assert.equal(teluguToIast('క‍ా'), 'kā', 'ZWJ between consonant and sign');
  assert.equal(teluguToIast('క్‌ష'), 'kṣa', 'ZWNJ inside a conjunct leaves no invisible output');
  assert.ok(!/[‌‍]/.test(teluguToIast('క‌ా')), 'no zero-width characters in output');
});

test('standard IAST vocalics are accepted as input', () => {
  const krishna = 'కృష్ణ';
  assert.equal(iastToTelugu('kṛṣṇa'), krishna, 'U+1E5B acts as vocalic r');
  assert.equal(iastToTelugu('kr̥ṣṇa'), krishna, 'ring-below form still works');
  assert.equal(iastToTelugu('ṝ'), 'ౠ', 'U+1E5D is the long vocalic r');
  assert.equal(iastToTelugu('ḹ'), 'ౡ', 'U+1E39 is the long vocalic l');
});

test('dot-above m (U+1E41) is accepted as anusvara', () => {
  assert.equal(iastToTelugu('rāmaṁ'), 'రామం', 'rama + U+1E41 becomes రామం');
});

test('a mark after a bare consonant gets the virama first', () => {
  assert.equal(iastToTelugu('kṃ'), 'క్ం', 'k + anusvara is క + virama + anusvara');
  assert.equal(iastToTelugu('kḥ'), 'క్ః', 'k + visarga is క + virama + visarga');
  assert.equal(iastToTelugu('kaṃ'), 'కం', 'ka + anusvara is క + anusvara');
});
