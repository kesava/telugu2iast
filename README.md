# telugu2iast

Live Telugu ⇄ IAST transliteration. Static page, no build step.

- `engine.js` — conversion (`teluguToIast`, `iastToTelugu`, `tokenizeTelugu`, `detectScript`)
- `state.js` — share-link state in the URL hash
- `app.js` — wires the page to the two modules
- `npm test` runs the Node tests; `npm start` serves the page at http://localhost:4001

Design: `plans/2026-12-08-telugu2iast-design.md`.

## Conventions and known limits

- **Output uses ring-below vocalics** (`r̥ r̥̄ l̥ l̥̄`, as the original tool did, and as ISO 15919 does), not the dot-below `ṛ ṝ` many IAST texts use. **Input accepts both** (`ṛ`, `ṝ`, `ḹ` as well as the ring-below forms). `ḷ` on input means ళ.
- IAST input is strict: use proper diacritics (ā ī ū ṭ ḍ ś ṣ ṃ ḥ). ASCII shortcuts like `sh` are not converted. `ṁ` is accepted as `ṃ`.
- A few strings are ambiguous in IAST without a separator, so they do not round-trip: `క్హ` and `kh` (→ ఖ), `చ్హ` and `ch` (→ ఛ), and `అఇ`/`అఉ` and `ai`/`au` (→ ఐ/ఔ).
- Telugu digits convert to ASCII digits; ASCII digits are left alone on the way back.
- Zero-width joiners/non-joiners in Telugu input are dropped.
- The avagraha `ఽ` and a few rare characters (U+0C58–U+0C5A) pass through unchanged.
- Very large pastes (over 5,000 syllables) render as plain text, with no syllable-break markers.
