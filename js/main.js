// Link Games — navegación móvil y utilidades comunes
(function () {
  var body = document.body;
  var toggle = document.querySelector('[data-toggle-nav]');

  function setOpen(open) {
    body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    }
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setOpen(!body.classList.contains('nav-open'));
    });
  }

  document.querySelectorAll('[data-close-nav]').forEach(function (el) {
    el.addEventListener('click', function () { setOpen(false); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  document.querySelectorAll('.sidebar a[href*="gta-v-versions"], .hero-actions a[href*="gta-v-versions"]').forEach(function (a) {
    var li = a.closest('li');
    if (li) li.remove();
    else a.remove();
  });
})();
