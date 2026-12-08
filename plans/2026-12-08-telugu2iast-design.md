# telugu2iast redesign — design

Date: 2026-12-08
Project: `iast-telugu/` (README title: telugu2iast). Single static page, no build step.
Styling: Kalamkari (`../DESIGN.md`), indigo accent. Already applied; this design changes behaviour and structure.

## Goal

A better converter. Chosen scope: live conversion, both directions, copy/paste/share, phone-first layout.
Chosen structure: **two panes + swap button** (approach A).

## 1. Layout and behaviour

- Left pane = input, right pane = output. Output updates live (short debounce). No Convert button.
- Swap button (⇄) between the panes flips direction and moves output into input. Labels above each pane show the direction (Telugu → IAST / IAST → Telugu).
- Auto-detect: pasting Telugu while in IAST → Telugu mode flips the direction and shows a note ("Switched to Telugu → IAST") with a one-tap undo.
- Controls: input pane has Paste and Clear; output pane has Copy, Share, Print. "Syllable breaks" toggle appears only for Telugu input.
- Phone: panes stack, swap sits between them. All tap targets 44px.
- The Sri Sri quote stays as an example, with a "Try it" button that loads it into the input.

## 2. Share links, paste, state

- State lives in the URL hash: `#d=t2i&t=<encoded text>`. Nothing is sent to a server.
- Share copies the link (Web Share API on phones, copy fallback). Opening a link restores state and converts immediately.
- Over ~2,000 characters Share is replaced by a note ("Too long for a link; use Copy or Print").
- Paste reads the clipboard on tap; if the browser refuses, show a hint to press Cmd/Ctrl+V.
- Copy copies output only, without syllable-break markers, then shows "Copied ✓".
- Clear empties both panes and removes the hash.
- Typing does not add history entries; only a swap does.

## 3. Conversion engine and tests

- New `engine.js`: pure functions `teluguToIast(text)` and `iastToTelugu(text)`, no DOM code. Table-driven, one syllable (aksharam) at a time. Replaces the long chain of `isTelugu…` checks.
- Telugu → IAST: inherent *a* dropped before a vowel sign or virama; conjuncts fall out of that rule; anusvara → ṃ, visarga → ḥ, candrabindu → m̐; digits map across; non-Telugu characters pass through.
- IAST → Telugu: longest-match scan (digraphs first: kh gh ṭh ai au…); `r̥` = letter + combining mark; vowel after consonant → vowel sign; consonant before consonant or word end → virama; word-initial vowel → independent vowel letter.
- Known bug to fix: the current map has ళ as `ḷ` (missing the *a*); it should be `ḷa`.
- Tests (Node, no framework): the Sri Sri quote as a golden pair in both directions; round trip Telugu → IAST → Telugu over every consonant × vowel-sign combination; edge cases (conjuncts, doubled consonants, final virama, mixed Latin and Telugu).

## 4. Out of scope (YAGNI)

- Other schemes (ISO 15919, Harvard-Kyoto, ITRANS, plain-English spelling)
- Accounts, server, saved history, file download
- Offline/PWA, dark mode, font picker, audio
- The "learning tool" idea (per-syllable breakdown on hover) — a possible later project

## 5. Risks and notes

- Auto-detect can misfire on mixed text. Mitigation: visible note with undo; swap always works.
- IAST input is strict: no ASCII shortcuts (`sh` for ś). Unknown characters pass through unchanged.
- Zero-width joiners/non-joiners in Telugu input: normalise before converting.
- Large pastes: debounce, and convert in one pass (no per-character DOM updates).
- Accessibility: output is an `aria-live="polite"` region; each pane has a label and `lang` (`te` / `en`); swap button has an accessible name that states the current direction; focus ring per DESIGN.md.
- Not seen rendered in a browser yet (sandbox blocks a local server); verify on desktop and at 375px before deploying.

## Open question

- Deploy target: `iast-telugu` has its own `.git`; the remote and branch were not checked. Confirm before pushing.
