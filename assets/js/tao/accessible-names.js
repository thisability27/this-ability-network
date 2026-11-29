document.addEventListener('DOMContentLoaded', function () {
  var brand = document.querySelector('.hextra-nav-container nav > a:first-child');
  if (brand?.querySelector(':scope > span')?.textContent.trim()) {
    brand.querySelectorAll(':scope > img').forEach(function (image) { image.alt = ''; });
  }

  document.querySelectorAll('.hextra-language-switcher, .hextra-theme-toggle').forEach(function (button) {
    var labels = Array.from(button.querySelectorAll('span'));
    if (!labels.length) return;
    function updateName() {
      var label = labels.find(function (span) { return getComputedStyle(span).display !== 'none'; });
      if (label) button.setAttribute('aria-label', label.textContent.trim() + ', ' + button.title);
    }
    updateName();
    if (button.classList.contains('hextra-theme-toggle')) {
      new MutationObserver(updateName).observe(button.parentElement, {
        attributes: true, attributeFilter: ['data-theme']
      });
    }
  });
});
