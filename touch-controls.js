'use strict';

(() => {
  const pad = document.getElementById('touch-pad');
  const touches = new Map();

  function moveStick(button, event) {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const limit = (rect.width - button.firstElementChild.offsetWidth) / 2 - 2;
    const scale = Math.min(1, limit / (Math.hypot(x, y) || 1));
    button.style.setProperty('--dx', x * scale + 'px');
    button.style.setProperty('--dy', y * scale + 'px');
  }

  function release(id) {
    const button = touches.get(id);
    if (!button) return;
    touches.delete(id);
    button.removeAttribute('data-pressed');
    button.style.removeProperty('--dx');
    button.style.removeProperty('--dy');
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }

  function reset() {
    for (const id of touches.keys()) release(id);
  }

  pad.addEventListener('pointerdown', event => {
    const button = event.target.closest('button');
    if (!button || button.hasAttribute('data-pressed') || event.button !== 0) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    touches.set(event.pointerId, button);
    button.setAttribute('data-pressed', '');
    if (button.classList.contains('stick')) moveStick(button, event);
  });
  pad.addEventListener('pointermove', event => {
    const button = touches.get(event.pointerId);
    if (button?.classList.contains('stick')) moveStick(button, event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    pad.addEventListener(type, event => release(event.pointerId));
  }
  pad.addEventListener('click', event => event.stopPropagation());
  for (const type of ['keydown', 'keyup']) {
    pad.addEventListener(type, event => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    });
  }
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  pad.addEventListener('animationend', event => {
    if (event.animationName === 'touch-controls-enter') pad.setAttribute('data-entered', '');
  });
  new MutationObserver(() => {
    if (pad.hidden) {
      reset();
      pad.removeAttribute('data-entered');
    }
  }).observe(pad, {attributes:true, attributeFilter:['hidden']});
  matchMedia('(orientation: landscape)').addEventListener('change', reset);
})();
