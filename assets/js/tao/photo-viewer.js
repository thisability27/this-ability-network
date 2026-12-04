(function () {
  document.querySelectorAll('.hextra-gallery--grid .hextra-gallery__link').forEach(function (link) {
    link.dataset.cropped = 'true';
  });

  var link = document.querySelector('.tao-hero a[href] > img');
  link = link && link.parentElement;
  if (!link) return;
  var img = link.querySelector('img');
  var holder = link.parentElement;
  if (!img.getAttribute('width') || !img.getAttribute('height')) return;

  holder.id = 'tao-hero-gallery';
  holder.setAttribute('data-pswp-gallery', '#tao-hero-gallery');
  link.dataset.pswpWidth = img.getAttribute('width');
  link.dataset.pswpHeight = img.getAttribute('height');
  link.dataset.cropped = 'true';
})();

(function () {
  if (!Element.prototype.animate || !window.CSS || !CSS.supports('clip-path', 'inset(0 round 4px)')) return;

  var clicked = null;
  document.addEventListener('click', function (event) {
    var a = event.target.closest && event.target.closest('a[data-pswp-width]');
    if (a) clicked = a;
  }, true);

  function thumbLink(root) {
    var cx = innerWidth / 2, cy = innerHeight / 2;
    var imgs = root.querySelectorAll('.pswp__img:not(.pswp__img--placeholder)');
    for (var i = 0; i < imgs.length; i++) {
      var r = imgs[i].getBoundingClientRect();
      if (r.left <= cx && cx <= r.right && r.top <= cy && cy <= r.bottom) {
        var path = new URL(imgs[i].src, location.href).pathname;
        var links = document.querySelectorAll('a[data-pswp-width]');
        for (var j = 0; j < links.length; j++) {
          if (new URL(links[j].href, location.href).pathname === path) return links[j];
        }
      }
    }
    return clicked;
  }

  function radii(el) {
    var cs = getComputedStyle(el);
    return ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(function (corner) {
      return (cs['border' + corner + 'Radius'] || '0px').split(' ')[0];
    }).join(' ');
  }

  function thumbnailClip(wrap, thumb) {
    var v = wrap.getBoundingClientRect();
    var t = thumb.getBoundingClientRect();
    return 'inset(' + (t.top - v.top) + 'px ' + (v.right - t.right) + 'px ' + (v.bottom - t.bottom) + 'px ' + (t.left - v.left) + 'px round ' + radii(thumb) + ')';
  }

  // PhotoSwipe prepares the cropped slide before its opening transition starts.
  new MutationObserver(function (changes) {
    if (clicked?.dataset.cropped !== 'true') return;
    var thumb = clicked.querySelector('img');
    if (!thumb) return;
    changes.forEach(function (change) {
      change.addedNodes.forEach(function (root) {
        if (!root.matches?.('.pswp')) return;
        var wrap = root.querySelector('.pswp__scroll-wrap');
        var container = root.querySelector('.pswp__container');
        if (!wrap || container?.style.overflow !== 'hidden') return;

        wrap.style.clipPath = thumbnailClip(wrap, thumb);
        var cleanup = new MutationObserver(function () {
          if (container.style.overflow === 'hidden') return;
          wrap.style.removeProperty('clip-path');
          cleanup.disconnect();
        });
        cleanup.observe(container, { attributes: true, attributeFilter: ['style'] });
      });
    });
  }).observe(document.body, { childList: true });

  document.addEventListener('transitionrun', function (event) {
    var container = event.target;
    if (event.propertyName !== 'transform' || !container.classList || !container.classList.contains('pswp__container')) return;
    // Inline overflow identifies the crop transition independently of slide changes.
    if (container.style.overflow !== 'hidden') return;

    var root = container.closest('.pswp');
    var wrap = root && root.querySelector('.pswp__scroll-wrap');
    var opening = root?.classList.contains('pswp--ui-visible');
    var link = opening ? clicked : root && thumbLink(root);
    var thumb = link && link.querySelector('img');
    if (!wrap || !thumb) return;

    var cs = getComputedStyle(container);
    var shape = (opening && wrap.style.clipPath) || thumbnailClip(wrap, thumb);
    var full = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)';

    wrap.getAnimations().forEach(function (old) { old.cancel(); });
    var animation = wrap.animate(
      { clipPath: opening ? [shape, full] : [full, shape] },
      { duration: parseFloat(cs.transitionDuration) * 1000, easing: cs.transitionTimingFunction, fill: 'both' }
    );
    if (opening) {
      wrap.style.removeProperty('clip-path');
      animation.onfinish = function () { animation.cancel(); };
    }
  }, true);
})();
(function () {
  var text = document.currentScript.dataset;
  var name = text.viewer;
  var activeViewer;
  var viewerEntries = new Map();
  var nextEntry = 0;

  window.addEventListener('popstate', function (event) {
    var entry = event.state?.taoPhotoViewer;
    if (activeViewer) {
      if (entry === activeViewer.entry) return;
      var viewer = activeViewer.instance;
      viewer.on('openingAnimationEnd', function () { viewer.close(); });
      viewer.close();
      return;
    }

    var trigger = viewerEntries.get(entry);
    if (trigger?.isConnected) trigger.click();
  });

  function trackHistory(dialog) {
    var viewer = window.pswp;
    var trigger = viewer?.currSlide?.data.element;
    if (!trigger) return;

    var entry = history.state?.taoPhotoViewer;
    if (!viewerEntries.has(entry)) {
      entry = ++nextEntry;
      try {
        history.pushState({ ...history.state, taoPhotoViewer: entry }, '');
      } catch {
        return;
      }
      viewerEntries.set(entry, trigger);
    }

    activeViewer = { dialog: dialog, instance: viewer, entry: entry };
  }

  var labels = {
    close: text.close,
    zoom: text.zoom,
    "arrow--prev": text.previous,
    "arrow--next": text.next
  };
  new MutationObserver(function (changes) {
    changes.forEach(function (change) {
      change.removedNodes.forEach(function (node) {
        if (node !== activeViewer?.dialog) return;
        var entry = activeViewer.entry;
        var trigger = viewerEntries.get(entry);
        activeViewer = null;
        var restoreFocus = function () { if (trigger?.isConnected) trigger.focus({ preventScroll: true }); };
        if (history.state?.taoPhotoViewer === entry) {
          window.addEventListener('popstate', function () { setTimeout(restoreFocus, 0); }, { once: true });
          history.back();
        } else {
          restoreFocus();
        }
      });

      change.addedNodes.forEach(function (dialog) {
        if (!dialog.matches?.('.pswp[role="dialog"]')) return;
        trackHistory(dialog);
        dialog.setAttribute('aria-label', name);
        dialog.setAttribute('aria-modal', 'true');
        Object.entries(labels).forEach(function (entry) {
          var button = dialog.querySelector('.pswp__button--' + entry[0]);
          if (!button) return;
          button.setAttribute('aria-label', entry[1]);
          button.title = entry[1];
        });
        dialog.addEventListener('keydown', function (event) {
          if (event.key !== 'Tab') return;
          var buttons = Array.from(dialog.querySelectorAll('button:not(:disabled)')).filter(function (button) {
            return button.getClientRects().length && getComputedStyle(button).visibility === 'visible';
          });
          var current = buttons.indexOf(document.activeElement);
          if (!buttons.length || current === -1 || current === (event.shiftKey ? 0 : buttons.length - 1)) {
            event.preventDefault();
            (buttons[event.shiftKey ? buttons.length - 1 : 0] || dialog).focus();
          }
        });
      });
    });
  }).observe(document.body, { childList: true });
})();
