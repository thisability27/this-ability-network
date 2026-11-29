document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.tao-staff').forEach(function (staff) {
    var button = staff.querySelector('.tao-staff-toggle');
    if (!button) return;
    var setPaused = function (paused) {
      staff.toggleAttribute('data-paused', paused);
      button.setAttribute('aria-pressed', String(paused));
    };
    try { setPaused(localStorage.getItem('tao-motion') === 'paused'); } catch (e) {}
    button.addEventListener('click', function () {
      var paused = !staff.hasAttribute('data-paused');
      setPaused(paused);
      try { localStorage.setItem('tao-motion', paused ? 'paused' : 'running'); } catch (e) {}
    });
    button.hidden = false;

    var stage = staff.querySelector('.tao-staff-stage');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var emojis = ['🎵', '🎶', '🎼', '🎻', '🎹', '🎺', '🎷', '🥁', '🎸', '🎤'];
    var last;
    var spawn = function () {
      if (!reduced.matches && !document.hidden && !staff.hasAttribute('data-paused')) {
        var choices = emojis.filter(function (emoji) { return emoji !== last; });
        last = choices[Math.floor(Math.random() * choices.length)];
        var track = document.createElement('span');
        var glyph = document.createElement('span');
        track.className = 'tao-staff-emoji';
        glyph.textContent = last;
        glyph.style.top = (4 + Math.random() * 18) + 'px';
        track.style.animationDuration = (9 + Math.random() * 5) + 's';
        track.addEventListener('animationend', function (event) {
          if (event.target === track) track.remove();
        });
        track.appendChild(glyph);
        stage.appendChild(track);
      }
      setTimeout(spawn, 4000 + Math.random() * 6000);
    };
    setTimeout(spawn, 1500);
  });
});
