// Logo Link Games: ojos siguen el cursor + animación al hover
(function () {
  var logos = document.querySelectorAll('.logo-live, .auth-brand-logo');
  if (!logos.length) return;

  var max = 1.35; // px pupil travel

  function onMove(e) {
    logos.forEach(function (wrap) {
      var eyes = wrap.querySelectorAll('.logo-eye');
      eyes.forEach(function (eye) {
        var white = eye.querySelector('.eye-white');
        var pupil = eye.querySelector('.eye-pupil');
        if (!white || !pupil) return;
        var rect = white.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = e.clientX - cx;
        var dy = e.clientY - cy;
        var dist = Math.sqrt(dx * dx + dy * dy) || 1;
        var scale = Math.min(max, dist / 80);
        var ox = (dx / dist) * scale;
        var oy = (dy / dist) * scale;
        pupil.style.transform = 'translate(' + ox + 'px, ' + oy + 'px)';
      });
    });
  }

  function onLeave() {
    document.querySelectorAll('.eye-pupil').forEach(function (p) {
      p.style.transform = 'translate(0, 0)';
    });
  }

  window.addEventListener('mousemove', onMove, { passive: true });
  document.addEventListener('mouseleave', onLeave);

  // Hover: bounce + smile
  document.querySelectorAll('.brand, .auth-brand-logo').forEach(function (el) {
    var face = el.querySelector('.logo-face') || el;
    el.addEventListener('mouseenter', function () {
      face.classList.add('is-happy');
    });
    el.addEventListener('mouseleave', function () {
      face.classList.remove('is-happy');
    });
  });
})();
