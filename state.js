(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Telugu2IastState = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MAX_SHARE_LENGTH = 2000; // safe URL length across browsers and chat apps

  // dir: 't2i' (Telugu to IAST) or 'i2t' (IAST to Telugu)
  function encodeState(state) {
    return 'd=' + state.dir + '&t=' + encodeURIComponent(state.text);
  }

  function decodeState(hash) {
    const params = new URLSearchParams(String(hash).replace(/^#/, ''));
    return {
      dir: params.get('d') === 'i2t' ? 'i2t' : 't2i',
      text: params.get('t') || '',
    };
  }

  function canShare(state, base) {
    return (base + '#' + encodeState(state)).length <= MAX_SHARE_LENGTH;
  }

  return { encodeState, decodeState, canShare, MAX_SHARE_LENGTH };
});
