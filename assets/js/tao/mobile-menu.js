document.addEventListener('DOMContentLoaded', function () {
  var source = document.querySelector('#tao-home-links > .tao-home-nav-links');
  var sidebarList = document.querySelector('.hextra-sidebar-container > .hextra-scrollbar > ul.hx\\:md\\:hidden');
  if (source && sidebarList) {
    var mobileNav = document.createElement('nav');
    mobileNav.className = 'tao-mobile-nav';
    mobileNav.setAttribute('aria-label', source.parentElement.getAttribute('aria-label'));
    var links = source.cloneNode(true);
    links.querySelectorAll('[id]').forEach(function (element) {
      element.id = 'mobile-' + element.id;
    });
    links.querySelectorAll('[aria-labelledby]').forEach(function (element) {
      var ids = element.getAttribute('aria-labelledby').split(/\s+/);
      element.setAttribute('aria-labelledby', ids.map(function (id) { return 'mobile-' + id; }).join(' '));
    });
    // Hextra v0.13 dismisses its mobile sidebar for fragment-only links.
    links.querySelectorAll('a[href]').forEach(function (link) {
      if (link.origin === location.origin && link.pathname === location.pathname && link.hash) link.setAttribute('href', link.hash);
    });
    mobileNav.append(...links.childNodes);
    sidebarList.replaceWith(mobileNav);
  }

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
