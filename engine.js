(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Telugu2Iast = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VIRAMA = '్';

  // Telugu consonant -> IAST consonant (without inherent a)
  const CONSONANTS = {
    'క': 'k', 'ఖ': 'kh', 'గ': 'g', 'ఘ': 'gh', 'ఙ': 'ṅ',
    'చ': 'c', 'ఛ': 'ch', 'జ': 'j', 'ఝ': 'jh', 'ఞ': 'ñ',
    'ట': 'ṭ', 'ఠ': 'ṭh', 'డ': 'ḍ', 'ఢ': 'ḍh', 'ణ': 'ṇ',
    'త': 't', 'థ': 'th', 'ద': 'd', 'ధ': 'dh', 'న': 'n',
    'ప': 'p', 'ఫ': 'ph', 'బ': 'b', 'భ': 'bh', 'మ': 'm',
    'య': 'y', 'ర': 'r', 'ఱ': 'ṟ', 'ల': 'l', 'ళ': 'ḷ', 'ఴ': 'ḻ',
    'వ': 'v', 'శ': 'ś', 'ష': 'ṣ', 'స': 's', 'హ': 'h',
  };

  // Independent vowels
  const VOWELS = {
    'అ': 'a', 'ఆ': 'ā', 'ఇ': 'i', 'ఈ': 'ī', 'ఉ': 'u', 'ఊ': 'ū',
    'ఋ': 'r̥', 'ౠ': 'r̥̄', 'ఌ': 'l̥', 'ౡ': 'l̥̄',
    'ఎ': 'e', 'ఏ': 'ē', 'ఐ': 'ai', 'ఒ': 'o', 'ఓ': 'ō', 'ఔ': 'au',
  };

  // Dependent vowel signs (matras)
  const SIGNS = {
    'ా': 'ā', 'ి': 'i', 'ీ': 'ī', 'ు': 'u', 'ూ': 'ū',
    'ృ': 'r̥', 'ౄ': 'r̥̄', 'ౢ': 'l̥', 'ౣ': 'l̥̄',
    'ె': 'e', 'ే': 'ē', 'ై': 'ai', 'ొ': 'o', 'ో': 'ō', 'ౌ': 'au',
  };

  // Anusvara, visarga, candrabindu
  const MARKS = { 'ం': 'ṃ', 'ః': 'ḥ', 'ఁ': 'm̐' };

  // Telugu digits -> ASCII digits
  const DIGITS = {
    '౦': '0', '౧': '1', '౨': '2', '౩': '3', '౪': '4',
    '౫': '5', '౬': '6', '౭': '7', '౮': '8', '౯': '9',
  };

  // ---------- Telugu -> IAST ----------

  // Splits text into tokens: { type: 'syllable' | 'other', src, iast }.
  function tokenizeTelugu(text) {
    const chars = Array.from(String(text).normalize('NFC').replace(/[\u200C\u200D]/g, ''));
    const tokens = [];
    let i = 0;

    function takeMark(token) {
      if (MARKS[chars[i]]) {
        token.src += chars[i];
        token.iast += MARKS[chars[i]];
        i++;
      }
    }

    while (i < chars.length) {
      const c = chars[i];

      if (CONSONANTS[c]) {
        const token = { type: 'syllable', src: c, iast: CONSONANTS[c] };
        i++;
        let closed = false;
        while (chars[i] === VIRAMA) {
          if (CONSONANTS[chars[i + 1]]) {
            token.src += VIRAMA + chars[i + 1];
            token.iast += CONSONANTS[chars[i + 1]];
            i += 2;
          } else {
            token.src += VIRAMA; // final virama: no vowel
            i++;
            closed = true;
            break;
          }
        }
        if (!closed) {
          if (SIGNS[chars[i]]) {
            token.src += chars[i];
            token.iast += SIGNS[chars[i]];
            i++;
          } else {
            token.iast += 'a'; // inherent vowel
          }
          takeMark(token);
        }
        tokens.push(token);
      } else if (VOWELS[c]) {
        const token = { type: 'syllable', src: c, iast: VOWELS[c] };
        i++;
        takeMark(token);
        tokens.push(token);
      } else if (MARKS[c]) {
        tokens.push({ type: 'other', src: c, iast: MARKS[c] });
        i++;
      } else if (DIGITS[c]) {
        tokens.push({ type: 'other', src: c, iast: DIGITS[c] });
        i++;
      } else {
        tokens.push({ type: 'other', src: c, iast: c });
        i++;
      }
    }
    return tokens;
  }

  function teluguToIast(text) {
    return tokenizeTelugu(text).map((t) => t.iast).join('');
  }

  // ---------- IAST -> Telugu ----------

  function invert(map) {
    const out = {};
    Object.keys(map).forEach((k) => { out[map[k]] = k; });
    return out;
  }

  const IAST_CONSONANT = invert(CONSONANTS);
  const IAST_VOWEL = invert(VOWELS); // independent forms
  const IAST_SIGN = invert(SIGNS); // dependent forms (no entry for 'a')
  const IAST_MARK = invert(MARKS);

  // Every IAST token, longest first, so digraphs and r̥ win over single letters.
  const IAST_TOKENS = [];
  Object.keys(IAST_CONSONANT).forEach((k) => IAST_TOKENS.push({ key: k, kind: 'c' }));
  Object.keys(IAST_VOWEL).forEach((k) => IAST_TOKENS.push({ key: k, kind: 'v' }));
  Object.keys(IAST_MARK).forEach((k) => IAST_TOKENS.push({ key: k, kind: 'm' }));
  IAST_TOKENS.sort((a, b) => b.key.length - a.key.length);

  function iastToTelugu(text) {
    // Normalise: NFC, lower case, drop ZWJ/ZWNJ, fold dot-above m (U+1E41) to dot-below (U+1E43),
    // and accept the standard IAST vocalics (U+1E5B, U+1E5D, U+1E39) as aliases of the ring-below forms.
    const s = String(text).normalize('NFC').toLowerCase()
      .replace(/[\u200C\u200D]/g, '')
      .replace(/\u1E41/g, '\u1E43')
      .replace(/\u1E5B/g, 'r\u0325')
      .replace(/\u1E5D/g, 'r\u0325\u0304')
      .replace(/\u1E39/g, 'l\u0325\u0304');
    let out = '';
    let pending = false; // a consonant was written and still needs a vowel or virama
    let i = 0;

    while (i < s.length) {
      const hit = IAST_TOKENS.find((t) => s.startsWith(t.key, i));
      if (!hit) {
        if (pending) { out += VIRAMA; pending = false; }
        out += s[i];
        i++;
        continue;
      }
      i += hit.key.length;
      if (hit.kind === 'c') {
        if (pending) out += VIRAMA;
        out += IAST_CONSONANT[hit.key];
        pending = true;
      } else if (hit.kind === 'v') {
        if (pending) {
          if (hit.key !== 'a') out += IAST_SIGN[hit.key];
          pending = false;
        } else {
          out += IAST_VOWEL[hit.key];
        }
      } else {
        if (pending) { out += VIRAMA; pending = false; } // a mark cannot follow a bare consonant
        out += IAST_MARK[hit.key];
      }
    }
    if (pending) out += VIRAMA;
    return out;
  }

  // ---------- Script detection ----------

  function detectScript(text) {
    let telugu = 0;
    let latin = 0;
    for (const ch of String(text)) {
      const code = ch.codePointAt(0);
      if (code >= 0x0c00 && code <= 0x0c7f) telugu++;
      else if (/\p{L}/u.test(ch)) latin++;
    }
    if (telugu === 0 && latin === 0) return 'none';
    return telugu >= latin ? 'telugu' : 'latin';
  }

  return { teluguToIast, iastToTelugu, tokenizeTelugu, detectScript };
});
