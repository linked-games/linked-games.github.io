// Ojos ámbar siguen el cursor + parpadeo (todas las páginas)
(function () {
  function getRoots() {
    return document.querySelectorAll('.logo-live, .auth-hero-logo, .lg-auth-badge.logo-live, .brand-logo.logo-live');
  }

  var max = 1.25;

  function onMove(e) {
    getRoots().forEach(function (wrap) {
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
    eyes.forEach(blinkOnce);
    setTimeout(scheduleBlink, 1800 + Math.random() * 4200);
  }
  setTimeout(scheduleBlink, 1000);

  function bindHover() {
    document.querySelectorAll('.brand, .lg-auth-badge, .auth-hero-logo').forEach(function (el) {
      if (el.dataset.logoHoverBound) return;
      el.dataset.logoHoverBound = '1';
      var face = el.querySelector('.logo-face');
      if (!face) return;
      el.addEventListener('mouseenter', function () { face.classList.add('is-happy'); });
      el.addEventListener('mouseleave', function () { face.classList.remove('is-happy'); });
    });
  }
  bindHover();
  document.addEventListener('DOMContentLoaded', bindHover);
})();
