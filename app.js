(function () {
  'use strict';

  const { tokenizeTelugu, iastToTelugu, detectScript } = Telugu2Iast;
  const { encodeState, decodeState, canShare } = Telugu2IastState;

  const MAX_SPANS = 5000; // above this, render plain text instead of one span per syllable

  const $ = (id) => document.getElementById(id);
  const input = $('input');
  const output = $('output');
  const breaks = $('breaks');
  const breaksLabel = $('breaks-label');
  const note = $('note');
  const pasteHint = $('paste-hint');
  const status = $('status');

  let dir = 't2i'; // 't2i' = Telugu to IAST, 'i2t' = IAST to Telugu
  let timer = null;
  let manual = false; // true once the user picked a direction (Undo or Swap); stops auto-detect

  function showNote(message, undo) {
    note.replaceChildren(document.createTextNode(message + ' '));
    if (undo) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Undo';
      button.addEventListener('click', undo);
      note.appendChild(button);
    }
    note.hidden = false;
  }

  function hideNote() {
    note.hidden = true;
    pasteHint.hidden = true;
  }

  function render() {
    const text = input.value;
    output.replaceChildren();
    if (dir === 't2i') {
      const tokens = tokenizeTelugu(text);
      if (tokens.length > MAX_SPANS) {
        output.textContent = tokens.map((t) => t.iast).join('');
        output.classList.remove('syllable-breaks');
        return;
      }
      tokens.forEach((token) => {
        const span = document.createElement('span');
        span.className = token.type === 'syllable' ? 'syllable' : 'punctuation';
        span.textContent = token.iast;
        output.appendChild(span);
      });
    } else {
      output.textContent = iastToTelugu(text);
    }
    output.classList.toggle('syllable-breaks', dir === 't2i' && breaks.checked);
  }

  // Render now, cancelling any pending debounced update.
  function flush() {
    clearTimeout(timer);
    render();
  }

  function applyDirection() {
    const toIast = dir === 't2i';
    $('in-title').textContent = toIast ? 'Telugu' : 'IAST';
    $('out-title').textContent = toIast ? 'IAST' : 'Telugu';
    input.lang = toIast ? 'te' : 'te-Latn';
    output.lang = toIast ? 'te-Latn' : 'te';
    breaksLabel.hidden = !toIast;
    $('swap').setAttribute(
      'aria-label',
      'Swap direction. Currently ' + (toIast ? 'Telugu to IAST' : 'IAST to Telugu')
    );
  }

  // Keep the query string; only touch history when the URL actually changes.
  function saveState(push) {
    const state = { dir, text: input.value };
    const url = location.pathname + location.search + (input.value ? '#' + encodeState(state) : '');
    const current = location.pathname + location.search + location.hash;
    if (url === current) return;
    if (push) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }

  function update() {
    render();
    saveState(false);
    status.textContent = input.value ? 'Converted ' + output.textContent.length + ' characters.' : '';
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(update, 120);
  }

  function flip() {
    dir = dir === 't2i' ? 'i2t' : 't2i';
    applyDirection();
  }

  function autoFlip(message) {
    flip();
    showNote(message, () => {
      flip();
      manual = true; // the user chose this direction; do not flip again
      hideNote();
      flush();
      saveState(false);
      input.focus();
    });
  }

  function onInput() {
    if (!input.value) manual = false; // emptied: auto-detect works again
    if (!manual) {
      const script = detectScript(input.value);
      if (dir === 't2i' && script === 'latin') autoFlip('Switched to IAST → Telugu.');
      else if (dir === 'i2t' && script === 'telugu') autoFlip('Switched to Telugu → IAST.');
    }
    schedule();
  }

  function writeClipboard(text) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      return Promise.reject(new Error('Clipboard API unavailable'));
    }
    return navigator.clipboard.writeText(text);
  }

  function swap() {
    flush();
    const result = output.textContent;
    flip();
    manual = true;
    input.value = result;
    hideNote();
    render();
    saveState(true);
  }

  function copy() {
    flush();
    if (!output.textContent) { showNote('Nothing to copy yet.'); return; }
    writeClipboard(output.textContent).then(
      () => showNote('Copied ✓'),
      () => showNote('Copy is not available here. Select the text and press Cmd/Ctrl+C.')
    );
  }

  function share() {
    flush();
    const state = { dir, text: input.value };
    const base = location.origin + location.pathname;
    if (!input.value) { showNote('Nothing to share yet.'); return; }
    if (!canShare(state, base)) {
      showNote('Too long for a link; use Copy or Print.');
      return;
    }
    const link = base + '#' + encodeState(state);
    if (navigator.share) {
      navigator.share({ title: 'Telugu ⇄ IAST', url: link }).catch(() => {});
    } else {
      writeClipboard(link).then(
        () => showNote('Link copied ✓'),
        () => showNote('Copy this link: ' + link)
      );
    }
  }

  function paste() {
    if (!navigator.clipboard || !navigator.clipboard.readText) { pasteHint.hidden = false; return; }
    navigator.clipboard.readText().then(
      (text) => { input.value = text; onInput(); update(); },
      () => { pasteHint.hidden = false; }
    );
  }

  function clearAll() {
    clearTimeout(timer);
    input.value = '';
    manual = false;
    hideNote();
    render();
    saveState(false);
    status.textContent = '';
    input.focus();
  }

  function tryExample() {
    clearTimeout(timer);
    dir = 't2i';
    manual = true;
    applyDirection();
    input.value = $('example').dataset.text;
    hideNote();
    render();
    saveState(false);
  }

  input.addEventListener('input', onInput);
  breaks.addEventListener('change', render);
  $('swap').addEventListener('click', swap);
  $('copy').addEventListener('click', copy);
  $('share').addEventListener('click', share);
  $('paste').addEventListener('click', paste);
  $('clear').addEventListener('click', clearAll);
  $('try').addEventListener('click', tryExample);
  $('print').addEventListener('click', () => { flush(); window.print(); });
  window.addEventListener('popstate', () => {
    clearTimeout(timer);
    hideNote();
    const state = decodeState(location.hash);
    dir = state.dir;
    input.value = state.text;
    applyDirection();
    render();
  });

  // Start from the URL, if it carries state.
  const initial = decodeState(location.hash);
  dir = initial.dir;
  input.value = initial.text;
  manual = Boolean(initial.text); // a shared link already says which direction it means
  applyDirection();
  render();
})();
