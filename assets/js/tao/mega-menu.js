document.addEventListener('DOMContentLoaded', function () {
  var brand = document.querySelector('.tao-navbar nav > a:first-child');
  var brandPress;
  brand?.addEventListener('pointerdown', function (event) {
    brandPress = [event.clientX, event.clientY];
  });
  brand?.addEventListener('click', function (event) {
    var selection = window.getSelection();
    if (event.detail && brandPress && Math.hypot(event.clientX - brandPress[0], event.clientY - brandPress[1]) > 4 &&
        selection && !selection.isCollapsed && selection.containsNode(brand, true)) {
      event.preventDefault();
    }
  });
  var panel = document.querySelector('.tao-home-nav');
  var information = document.querySelector('.tao-information-trigger');
  var triggers = document.querySelectorAll('[data-tao-menu-trigger]');
  if (panel && triggers.length) {
    var header = panel.closest('.hextra-nav-container');
    var origin = triggers[0];
    var hoverCloseTimer;
    var owns = function (element) {
      return !!element && (panel.contains(element) || !!element.closest('[data-tao-menu-trigger]'));
    };
    var setMenu = function (open) {
      clearTimeout(hoverCloseTimer);
      panel.inert = !open;
      if (information) information.setAttribute('aria-expanded', String(open));
    };
    var closeMenu = function () {
      if (panel.contains(document.activeElement)) origin.focus();
      setMenu(false);
    };
    // Pointer-only shortcut to the shared links; keyboard and screen reader users get the same links in the footer.
    triggers.forEach(function (trigger) {
      trigger.addEventListener('pointerenter', function (event) {
        if (event.pointerType !== 'mouse') return;
        if (!panel.contains(document.activeElement)) origin = trigger;
        setMenu(true);
      });
    });
    information?.addEventListener('click', function (event) {
      origin = information;
      if (event.detail && !panel.inert && information.matches(':hover')) return;
      var open = panel.inert;
      setMenu(open);
      // Focus fails until the panel has rendered once, so wait two frames.
      if (open && !event.detail) requestAnimationFrame(function () {
        requestAnimationFrame(function () { panel.querySelector('.tao-information-group a')?.focus(); });
      });
    });
    setMenu(false);
    header.addEventListener('pointerenter', function () { clearTimeout(hoverCloseTimer); });
    header.addEventListener('pointerleave', function (event) {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = setTimeout(function () {
        var focused = document.activeElement;
        if (!header.matches(':hover') && !(owns(focused) && focused.matches(':focus-visible'))) setMenu(false);
      }, 140);
    });
    header.addEventListener('focusout', function (event) {
      if (!owns(event.relatedTarget) && !header.matches(':hover')) setMenu(false);
    });
    document.addEventListener('click', function (event) {
      if (!owns(event.target) || (panel.contains(event.target) && event.target.closest('a'))) closeMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !panel.inert) closeMenu();
    });
  }
});
