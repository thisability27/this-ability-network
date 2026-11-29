document.addEventListener('DOMContentLoaded', function () {
  var hamburger = document.querySelector('.hextra-hamburger-menu');
  if (hamburger) {
    var syncInert = function () {
      var open = hamburger.getAttribute('aria-expanded') === 'true' && getComputedStyle(hamburger).display !== 'none';
      document.querySelectorAll('main, .hextra-footer').forEach(function (region) { region.inert = open; });
    };
    new MutationObserver(syncInert).observe(hamburger, { attributes: true, attributeFilter: ['aria-expanded'] });
    window.addEventListener('resize', syncInert);
    syncInert();
  }
});

// Hextra v0.13 requires fragment-only links in the mobile sidebar for same-page navigation.
if (document.currentScript.dataset.taoHome === 'true') {
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.hextra-sidebar-container a[href]').forEach(function (link) {
      if (link.origin === location.origin && link.pathname === location.pathname && link.hash) link.setAttribute('href', link.hash);
    });
  });
}
