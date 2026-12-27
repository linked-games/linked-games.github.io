// Ojos LK reactivos al cursor + parpadeo
(function () {
  function moveEyes(e) {
    var logos = document.querySelectorAll('.lk-404-logo, .lk-404-eyes-box');
    logos.forEach(function (box) {
      var r = box.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 160));
      var dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 160));
      box.style.setProperty('--lx', (dx * 6).toFixed(2) + 'px');
      box.style.setProperty('--ly', (dy * 4).toFixed(2) + 'px');
    });
  }

  window.addEventListener('pointermove', moveEyes, { passive: true });
  window.addEventListener('mousemove', moveEyes, { passive: true });

  setInterval(function () {
    var logos = document.querySelectorAll('.lk-404-logo, .lk-404-eyes-box');
    logos.forEach(function (box) {
      box.classList.add('is-blink');
      setTimeout(function () { box.classList.remove('is-blink'); }, 140);
    });
  }, 3600);
})();
