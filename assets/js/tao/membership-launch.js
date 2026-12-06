(function () {
  var form = document.querySelector('[data-tao-membership-opens]');
  if (!form) return;

  var opensAt = Date.parse(form.dataset.taoMembershipOpens);

  function update() {
    var delay = opensAt - Date.now();
    if (delay > 0) {
      window.setTimeout(update, Math.min(delay, 2147483647));
      return;
    }
    form.replaceWith(form.querySelector('template').content.cloneNode(true));
  }

  update();
})();
