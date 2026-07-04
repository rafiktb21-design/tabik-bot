/**
 * TABIK-Bot — FX Engine
 * Button Ripple Effect only
 */

(function () {
  'use strict';

  /* ============================================================
     BUTTON RIPPLE EFFECT
     ============================================================ */
  function initRipple() {
    function addRipple(btn) {
      if (btn.dataset.rippleOk) return;
      btn.dataset.rippleOk = '1';
      btn.style.overflow = 'hidden';
      btn.addEventListener('click', ev => {
        const rect   = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple-effect';
        const size = Math.max(rect.width, rect.height);
        ripple.style.cssText = `
          width: ${size}px; height: ${size}px;
          left: ${ev.clientX - rect.left - size / 2}px;
          top:  ${ev.clientY - rect.top  - size / 2}px;
        `;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
    }

    document.querySelectorAll('.quick-btn, .area-btn, #send-btn, .modal-maps-btn, .example-chip')
            .forEach(addRipple);

    // Catch dynamically added buttons
    document.addEventListener('click', e => {
      const btn = e.target.closest('.quick-btn, .area-btn, .example-chip');
      if (btn) addRipple(btn);
    });
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    initRipple();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
