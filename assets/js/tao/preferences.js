(function () {
  var isHome = document.currentScript.dataset.taoHome === 'true';
  var root = document.documentElement;

  window.addEventListener('pagehide', function () {
    root.classList.remove('tao-smooth-scroll');
  });

  function valid(theme) { return theme === 'light' || theme === 'dark' ? theme : null; }

  function saveThemeCookie() {
    var chosen = null;
    try { chosen = valid(localStorage.getItem('color-theme')); } catch (e) {}
    if (!chosen) return;
    var secure = location.protocol === 'https:' ? '; Secure' : '';
    try { document.cookie = 'tao-theme=' + chosen + '; Path=/; Max-Age=31536000; SameSite=Lax' + secure; } catch (e) {}
  }

  document.addEventListener('click', function (event) {
    var themeOption = event.target.closest('.hextra-theme-toggle-options button');
    if (themeOption) {
      // Wait for Hextra to update localStorage.
      setTimeout(saveThemeCookie, 0);
      return;
    }
    var link = event.target.closest('a[href]');
    if (!link) return;
    if (link.closest('.hextra-language-options')) {
      var target = (link.pathname.match(/^\/(?:preview\/)?(en|ko)(\/|$)/) || [])[1];
      if (target) { try { localStorage.setItem('tao-lang', target); } catch (e) {} }
      if (location.hash && !link.hash) link.hash = location.hash;
      return;
    }
    if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey &&
        !event.shiftKey && !event.altKey && (!link.target || link.target === '_self') &&
        link.origin === location.origin && link.pathname === location.pathname &&
        link.search === location.search) {
      if (link.hash) root.classList.add('tao-smooth-scroll');
      if (isHome && !link.hash && link.matches('.hextra-nav-container nav > a:first-of-type')) {
        event.preventDefault();
        if (location.hash) history.pushState(null, '', link.href);
        if (window.scrollY > 0) {
          root.classList.add('tao-smooth-scroll');
          window.scrollTo({ top: 0 });
        }
      }
    }
  });
})();
