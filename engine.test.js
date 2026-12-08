const test = require('node:test');
const assert = require('node:assert/strict');
const { teluguToIast, iastToTelugu, tokenizeTelugu, detectScript } = require('./engine.js');

const CONSONANTS = 'కఖగఘఙచఛజఝఞటఠడఢణతథదధనపఫబభమయరఱలళవశషసహ';
const SIGNS = ['', 'ా', 'ి', 'ీ', 'ు', 'ూ', 'ృ', 'ౄ', 'ె', 'ే', 'ై', 'ొ', 'ో', 'ౌ'];
const VOWELS = 'అఆఇఈఉఊఋౠఎఏఐఒఓఔ';

test('golden words, Telugu to IAST', () => {
  const cases = [
    ['తెలుగు', 'telugu'],
    ['క్షమ', 'kṣama'],
    ['రామాయణం', 'rāmāyaṇaṃ'],
    ['శ్రీ', 'śrī'],
    ['కృష్ణ', 'kr̥ṣṇa'],
    ['దుఃఖం', 'duḥkhaṃ'],
    ['ళ', 'ḷa'],
    ['భగవద్గీత', 'bhagavadgīta'],
    ['సెంటిమెంట్లు', 'seṃṭimeṃṭlu'],
    ['౧౯౭౬', '1976'],
  ];
  cases.forEach(([te, iast]) => {
    assert.equal(teluguToIast(te), iast, `teluguToIast(${te})`);
  });
});

test('golden words, IAST to Telugu', () => {
  const cases = [
    ['telugu', 'తెలుగు'],
    ['kṣama', 'క్షమ'],
    ['rāmāyaṇaṃ', 'రామాయణం'],
    ['śrī', 'శ్రీ'],
    ['kr̥ṣṇa', 'కృష్ణ'],
    ['duḥkhaṃ', 'దుఃఖం'],
    ['Telugu', 'తెలుగు'],
    ['rāmaṁ', 'రామం'],
  ];
  cases.forEach(([iast, te]) => {
    assert.equal(iastToTelugu(iast), te, `iastToTelugu(${iast})`);
  });
});

test('every consonant x vowel sign round-trips', () => {
  for (const c of CONSONANTS) {
    for (const sign of SIGNS) {
      const te = c + sign;
      const back = iastToTelugu(teluguToIast(te));
      assert.equal(back, te, `round trip of ${te} (via ${teluguToIast(te)})`);
    }
  }
});

test('independent vowels round-trip', () => {
  for (const v of VOWELS) {
    assert.equal(iastToTelugu(teluguToIast(v)), v, `round trip of ${v}`);
  }
});

test('conjuncts, doubled consonants and final virama round-trip', () => {
  ['క్ష', 'త్త', 'ప్రపంచ', 'స్వామి', 'ధర్మ', 'అమ్మ', 'గొప్ప', 'వాక్', 'కర్మ్'].forEach((te) => {
    assert.equal(iastToTelugu(teluguToIast(te)), te, `round trip of ${te}`);
  });
});

test('anusvara, visarga and candrabindu', () => {
  assert.equal(teluguToIast('అం'), 'aṃ');
  assert.equal(teluguToIast('అః'), 'aḥ');
  assert.equal(teluguToIast('అఁ'), 'am̐');
  assert.equal(iastToTelugu('aṃ'), 'అం');
  assert.equal(iastToTelugu('am̐'), 'అఁ');
});

test('non-Telugu characters pass through', () => {
  assert.equal(teluguToIast('hello, తెలుగు! 42'), 'hello, telugu! 42');
  assert.equal(iastToTelugu('Hello, telugu! 42'), 'హెల్లొ, తెలుగు! 42');
});

test('decomposed vowel sign is normalised', () => {
  // ై can arrive as ె + ౖ
  assert.equal(teluguToIast('కై'), 'kai');
});

test('empty and whitespace input', () => {
  assert.equal(teluguToIast(''), '');
  assert.equal(iastToTelugu(''), '');
  assert.equal(teluguToIast('  \n '), '  \n ');
});

test('tokenizeTelugu groups syllables', () => {
  const syllables = tokenizeTelugu('తెలుగు భాష').filter((t) => t.type === 'syllable').map((t) => t.src);
  assert.deepEqual(syllables, ['తె', 'లు', 'గు', 'భా', 'ష']);
});

test('detectScript', () => {
  assert.equal(detectScript('తెలుగు'), 'telugu');
  assert.equal(detectScript('telugu'), 'latin');
  assert.equal(detectScript('1976 !'), 'none');
  assert.equal(detectScript('తెలుగు telugu'), 'telugu');
});

test('Sri Sri quote, Telugu to IAST (page example)', () => {
  const telugu = 'ముత్యాలలాంటి తెలుగక్షరాలంటూ లిపిమీద లేనిపోని సెంటిమెంట్లు పెట్టుకోవడం మాని రోమన్ లిపిలో తెలుగును నేర్పితే అప్పుడు మన దేశం ఆధునిక యుగం లోనికి ప్రవేశిస్తుందని నా నిశ్ఛితాభిప్రాయం.';
  const expected = 'mutyālalāṃṭi telugakṣarālaṃṭū lipimīda lēnipōni seṃṭimeṃṭlu peṭṭukōvaḍaṃ māni rōman lipilō telugunu nērpitē appuḍu mana dēśaṃ ādhunika yugaṃ lōniki pravēśistuṃdani nā niśchitābhiprāyaṃ.';
  assert.equal(teluguToIast(telugu), expected);
});
