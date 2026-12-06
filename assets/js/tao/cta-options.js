(function () {
  const widget = document.querySelector('.tao-cta-widget');
  if (!widget) return;

  const link = widget.querySelector('.tao-floating-cta');
  const toggle = widget.querySelector('.tao-cta-options');
  const actions = widget.querySelector('.tao-cta-actions');
  const storageKey = 'tao-korea-join-hidden-until';
  let press;
  let suppressClick = false;

  try {
    widget.hidden = Number(localStorage.getItem(storageKey)) > Date.now();
  } catch {}
  toggle.hidden = false;

  function showOptions(open) {
    actions.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) actions.querySelector('button').focus();
  }

  function cancelPress() {
    clearTimeout(press?.timer);
    press = undefined;
  }

  toggle.addEventListener('click', () => showOptions(actions.hidden));
  link.addEventListener('pointerdown', (event) => {
    suppressClick = false;
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    const timer = setTimeout(() => {
      suppressClick = true;
      showOptions(true);
    }, 550);
    press = { timer, x: event.clientX, y: event.clientY };
  });
  link.addEventListener('pointermove', (event) => {
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) cancelPress();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    link.addEventListener(event, cancelPress);
  }
  link.addEventListener('contextmenu', (event) => {
    if (!press && !suppressClick && event.pointerType !== 'touch') return;
    event.preventDefault();
    cancelPress();
    suppressClick = true;
    if (actions.hidden) showOptions(true);
  });
  link.addEventListener('click', (event) => {
    if (!suppressClick || event.detail === 0) return;
    event.preventDefault();
    suppressClick = false;
  });

  actions.addEventListener('click', (event) => {
    const action = event.target.closest('[data-tao-cta-dismiss]');
    if (!action) return;
    if (action.dataset.taoCtaDismiss === 'today') {
      const nextMidnight = new Date();
      nextMidnight.setHours(24, 0, 0, 0);
      try {
        localStorage.setItem(storageKey, String(nextMidnight.getTime()));
      } catch {}
    }
    showOptions(false);
    widget.hidden = true;
    const main = document.querySelector('main');
    if (main) {
      if (!main.hasAttribute('tabindex')) main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (!actions.hidden && !widget.contains(event.target)) showOptions(false);
  });
  widget.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !actions.hidden) {
      showOptions(false);
      toggle.focus();
    }
  });
})();
