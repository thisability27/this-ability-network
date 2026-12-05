document.addEventListener('DOMContentLoaded', function () {
  var logoSwitches = document.querySelectorAll('[data-tao-logo-switch]');
  var syncLogoSwitches = function () {
    var checked = document.documentElement.classList.contains('tao-new-logo');
    logoSwitches.forEach(function (input) { input.checked = checked; });
  };
  logoSwitches.forEach(function (input) {
    input.addEventListener('change', function () {
      document.documentElement.classList.toggle('tao-new-logo', input.checked);
      try { localStorage.setItem('tao-logo', input.checked ? 'new' : 'old'); } catch (e) {}
      syncLogoSwitches();
    });
  });
  syncLogoSwitches();
  window.addEventListener('pageshow', syncLogoSwitches);

  document.querySelectorAll('img[data-tao-dark-src]').forEach(function (logo) {
    var lightSrc = logo.getAttribute('src');
    var preview = logo.closest('a.tao-photo-preview');
    var lightOriginal = preview?.getAttribute('href');
    var syncLogo = function () {
      var dark = document.documentElement.classList.contains('dark');
      var next = dark ? logo.dataset.taoDarkSrc : lightSrc;
      if (logo.getAttribute('src') !== next) logo.setAttribute('src', next);
      if (preview) preview.setAttribute('href', dark ? (preview.dataset.taoDarkOriginal || next) : lightOriginal);
    };
    new MutationObserver(syncLogo).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    syncLogo();
  });
});
