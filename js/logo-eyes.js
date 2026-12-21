// Ojos ámbar siguen el cursor + parpadeo aleatorio
(function () {
  var roots = document.querySelectorAll('.logo-live, .auth-hero-logo');
  if (!roots.length) return;
  var max = 1.25;

  function pupils() {
    return document.querySelectorAll('.eye-pupil');
  }

  function onMove(e) {
    roots.forEach(function (wrap) {
      wrap.querySelectorAll('.logo-eye').forEach(function (eye) {
        var lid = eye.querySelector('.eye-lid');
        var pupil = eye.querySelector('.eye-pupil');
        if (!lid || !pupil || eye.classList.contains('is-blink')) return;
        var rect = lid.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = e.clientX - cx;
        var dy = e.clientY - cy;
        var dist = Math.sqrt(dx * dx + dy * dy) || 1;
        var scale = Math.min(max, dist / 90);
        pupil.style.transform = 'translate(' + (dx / dist) * scale + 'px,' + (dy / dist) * scale + 'px)';
      });
    });
  }

  window.addEventListener('mousemove', onMove, { passive: true });

  function blinkOnce(eye) {
    if (!eye || eye.classList.contains('is-blink')) return;
    eye.classList.add('is-blink');
    setTimeout(function () { eye.classList.remove('is-blink'); }, 140);
  }

  function scheduleBlink() {
    var eyes = document.querySelectorAll('.logo-eye');
    if (!eyes.length) return;
    // blink both eyes together
    eyes.forEach(blinkOnce);
    var next = 1800 + Math.random() * 4200;
    setTimeout(scheduleBlink, next);
  }
  setTimeout(scheduleBlink, 1200 + Math.random() * 1500);

  document.querySelectorAll('.brand, .auth-hero-logo').forEach(function (el) {
    var face = el.querySelector('.logo-face');
    if (!face) return;
    el.addEventListener('mouseenter', function () { face.classList.add('is-happy'); });
    el.addEventListener('mouseleave', function () { face.classList.remove('is-happy'); });
  });
})();
