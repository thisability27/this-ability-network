(function () {
  var banner = document.querySelector('[data-tao-consent]');
  if (!banner) return;

  var id = banner.getAttribute('data-tao-consent');
  var settings = document.querySelector('[data-tao-consent-open]');
  var version = banner.getAttribute('data-tao-consent-version');
  var lifetime = 180 * 24 * 60 * 60 * 1000;
  var loaded = false;

  // Keep keyboard and screen reader users from reaching the banner only after the whole page.
  var skip = document.querySelector('a[href="#content"]');
  if (skip) skip.after(banner);
  else document.body.prepend(banner);

  // A choice counts only for the same consent version and for 180 days.
  function saved() {
    try {
      var record = JSON.parse(localStorage.getItem('tao-consent'));
      var age = Date.now() - record.time;
      if (record.version === version && age >= 0 && age < lifetime) return record.choice;
    } catch (e) {}
  }

  // Nothing is requested from Google until this runs.
  function load() {
    if (loaded || !id) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
    document.head.appendChild(script);
  }

  function removeAnalyticsCookies() {
    var parts = location.hostname.split('.');
    var domains = [''];
    for (var i = 0; i < parts.length - 1; i++) domains.push('; Domain=.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (pair) {
      var name = pair.split('=')[0].trim();
      if (!/^_ga(_|$)|^_gid$/.test(name)) return;
      domains.forEach(function (domain) { document.cookie = name + '=; Path=/; Max-Age=0' + domain; });
    });
  }

  function show(visible) {
    banner.hidden = !visible;
    var space = visible ? banner.offsetHeight + 'px' : '';
    document.documentElement.style.scrollPaddingBottom = space;
    document.body.style.paddingBottom = space;
  }

  var more = banner.querySelector('[data-tao-consent-more]');
  var detail = banner.querySelector('.tao-consent-detail');
  var analytics = banner.querySelector('[data-tao-consent-analytics]');

  function expand(open) {
    detail.hidden = !open;
    banner.querySelector('[data-tao-consent-save]').hidden = !open;
    banner.querySelector('[data-tao-consent-choice="denied"]').hidden = open;
    more.setAttribute('aria-expanded', String(open));
    if (open) analytics.checked = saved() === 'granted';
    show(true);
  }

  function choose(choice) {
    try {
      localStorage.setItem('tao-consent', JSON.stringify({ choice: choice, version: version, time: Date.now() }));
    } catch (e) {}
    show(false);
    if (settings) settings.focus({ preventScroll: true });
    if (choice === 'granted') return load();
    removeAnalyticsCookies();
    if (loaded) location.reload();
  }

  banner.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    if (button === more) return expand(detail.hidden);
    if (button.hasAttribute('data-tao-consent-save')) return choose(analytics.checked ? 'granted' : 'denied');
    choose(button.getAttribute('data-tao-consent-choice'));
  });

  if (settings) {
    settings.hidden = false;
    settings.addEventListener('click', function () {
      expand(true);
      banner.querySelector('h2').focus({ preventScroll: true });
    });
  }

  var choice = saved();
  if (choice === 'granted') return load();
  removeAnalyticsCookies();
  if (!choice && !navigator.globalPrivacyControl) show(true);
})();
