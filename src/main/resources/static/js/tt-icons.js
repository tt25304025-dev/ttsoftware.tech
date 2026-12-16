/* ==========================================================================
   TECH TITANS SOFTWARE — UNIFIED CARBON ICON HELPER
   Renders local IBM Carbon SVG sprite symbols with consistent sizing & a11y.
   ========================================================================== */
(function () {
  'use strict';

  var SPRITE_URL = '/assets/icons/carbon/sprite.svg';

  function render(name, opts) {
    opts = opts || {};
    var size = opts.size || 20;
    var cls = 'tt-icon tt-icon--' + size + (opts.className ? ' ' + opts.className : '');
    var label = opts.label ? ' role="img" aria-label="' + String(opts.label).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"';
    return (
      '<svg class="' + cls + '" viewBox="0 0 32 32" fill="currentColor" focusable="false"' + label + '>' +
        '<use href="' + SPRITE_URL + '#carbon-' + name + '"></use>' +
      '</svg>'
    );
  }

  function hydrate(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-tt-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var name = el.getAttribute('data-tt-icon');
      if (!name) continue;
      var size = parseInt(el.getAttribute('data-tt-icon-size') || '20', 10);
      var extra = el.getAttribute('data-tt-icon-class') || '';
      var label = el.getAttribute('data-tt-icon-label') || '';
      el.innerHTML = render(name, { size: size, className: extra, label: label });
      el.removeAttribute('data-tt-icon');
    }
  }

  window.TTIcons = {
    render: render,
    hydrate: hydrate,
    spriteUrl: SPRITE_URL
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { hydrate(document); });
  } else {
    hydrate(document);
  }
})();
