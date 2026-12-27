// Ojos LK reactivos al cursor + parpadeo fluido (rAF)
(function () {
  var rafId = null;
  var lastX = null;
  var lastY = null;
  var states = new WeakMap();

  function getState(el) {
    var st = states.get(el);
    if (!st) {
      st = { x: 0, y: 0, tx: 0, ty: 0 };
      states.set(el, st);
    }
    return st;
  }

  function updateTargets(clientX, clientY) {
    lastX = clientX;
    lastY = clientY;
    var logos = document.querySelectorAll('.lk-404-logo, .lk-404-eyes-box');
    logos.forEach(function (box) {
      var r = box.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var dx = Math.max(-1, Math.min(1, (clientX - cx) / 140));
      var dy = Math.max(-1, Math.min(1, (clientY - cy) / 140));
      var st = getState(box);
      st.tx = dx * 5.2;
      st.ty = dy * 3.2;
    });
  }

  function tick() {
    var logos = document.querySelectorAll('.lk-404-logo, .lk-404-eyes-box');
    var anyActive = false;
    logos.forEach(function (box) {
      var st = getState(box);
      var nx = st.x + (st.tx - st.x) * 0.24;
      var ny = st.y + (st.ty - st.y) * 0.24;
      if (Math.abs(nx - st.x) > 0.02 || Math.abs(ny - st.y) > 0.02) {
        anyActive = true;
      }
      st.x = nx;
      st.y = ny;
      box.style.setProperty('--lx', st.x.toFixed(2) + 'px');
      box.style.setProperty('--ly', st.y.toFixed(2) + 'px');
    });
    if (anyActive) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function scheduleTick() {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function onPointer(e) {
    if (typeof e.clientX !== 'number' || typeof e.clientY !== 'number') return;
    updateTargets(e.clientX, e.clientY);
    scheduleTick();
  }

  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('mousemove', onPointer, { passive: true });

  window.addEventListener('scroll', function () {
    if (lastX === null || lastY === null) return;
    updateTargets(lastX, lastY);
    scheduleTick();
  }, { passive: true });

  setInterval(function () {
    if (document.hidden) return;
    var logos = document.querySelectorAll('.lk-404-logo, .lk-404-eyes-box');
    logos.forEach(function (box) {
      box.classList.add('is-blink');
      setTimeout(function () { box.classList.remove('is-blink'); }, 140);
    });
  }, 3800);
})();