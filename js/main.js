// Link Games — navegación, tema, compartir, historial
(function () {
  var body = document.body;
  var toggle = document.querySelector('[data-toggle-nav]');
  var KEY_THEME = 'lg-theme';
  var KEY_RECENT = 'lg-recent';
  var KEY_PLAYS = 'lg-plays';
  var KEY_FAVS = 'lg-favs';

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

  // Theme
  function applyTheme(theme) {
    if (theme === 'light') body.setAttribute('data-theme', 'light');
    else body.removeAttribute('data-theme');
    try { localStorage.setItem(KEY_THEME, theme); } catch (e) {}
  }
  try {
    var saved = localStorage.getItem(KEY_THEME);
    if (saved === 'light') applyTheme('light');
  } catch (e) {}
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });
  });

  // Share
  var pageUrl = location.href.split('#')[0];
  document.querySelectorAll('[data-share-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pageUrl).then(function () {
          btn.setAttribute('title', '¡Copiado!');
          setTimeout(function () { btn.setAttribute('title', 'Copiar enlace'); }, 1500);
        });
      } else {
        prompt('Copia este enlace:', pageUrl);
      }
    });
  });
  document.querySelectorAll('[data-share-wa]').forEach(function (a) {
    a.href = 'https://wa.me/?text=' + encodeURIComponent('Mira Link Games: ' + pageUrl);
  });

  // Logo: replace text LG with SVG if still plain
  document.querySelectorAll('.brand-logo').forEach(function (el) {
    if (el.textContent.trim() === 'LG' && !el.querySelector('svg')) {
      el.innerHTML = '<svg viewBox="0 0 40 40" width="28" height="28"><rect width="40" height="40" rx="10" fill="#f5a623"/><path d="M10 14c0-2 2-4 4-4h12c2 0 4 2 4 4v8c0 2-2 4-4 4H14c-2 0-4-2-4-4v-8z" fill="none" stroke="#111" stroke-width="2"/><circle cx="16" cy="20" r="2.2" fill="#111"/><circle cx="24" cy="20" r="2.2" fill="#111"/></svg>';
    }
  });

  // Games count on home
  var gamesCount = document.getElementById('games-count');
  if (gamesCount) {
    fetch('juegos.html', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (html) {
        if (!html) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var total = doc.querySelectorAll('.game-card').length;
        if (total > 0) gamesCount.textContent = String(total);
      })
      .catch(function () {});
  }

  // Home strips: recent, most played, newly added
  function readJSON(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }

  function renderHomeStrips() {
    var recentEl = document.getElementById('home-recent');
    var playedEl = document.getElementById('home-played');
    var newEl = document.getElementById('home-new');
    if (!recentEl && !playedEl && !newEl) return;

    fetch('juegos.html', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (html) {
        if (!html) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var cards = Array.prototype.slice.call(doc.querySelectorAll('.game-card'));
        var byId = {};
        cards.forEach(function (c) {
          var id = c.getAttribute('data-name') || c.getAttribute('data-id');
          if (id) byId[id] = c;
        });

        function cardMini(c) {
          if (!c) return '';
          var name = (c.querySelector('h3') || {}).textContent || '';
          var img = c.querySelector('.game-cover img');
          var href = 'juegos.html';
          var a = c.querySelector('a.btn');
          if (a) href = a.getAttribute('href') || href;
          var cover = img ? '<img src="' + img.getAttribute('src') + '" alt="">' : '';
          return '<a class="mini-card" href="' + href + '" data-play="' + (c.getAttribute('data-name') || '') + '">' +
            '<div class="mini-cover">' + cover + '</div><span>' + name + '</span></a>';
        }

        if (newEl) {
          var newest = cards.slice().sort(function (a, b) {
            return (parseInt(b.getAttribute('data-added') || '0', 10)) - (parseInt(a.getAttribute('data-added') || '0', 10));
          }).slice(0, 6);
          newEl.innerHTML = newest.map(cardMini).join('') || '<p class="muted">Aún no hay juegos.</p>';
        }

        if (playedEl) {
          var plays = readJSON(KEY_PLAYS, {});
          var ranked = Object.keys(plays).sort(function (a, b) { return plays[b] - plays[a]; }).slice(0, 6);
          var htmlP = ranked.map(function (id) { return cardMini(byId[id]); }).filter(Boolean).join('');
          playedEl.innerHTML = htmlP || '<p class="muted">Juega a algo y aquí verás tus más jugados.</p>';
        }

        if (recentEl) {
          var recent = readJSON(KEY_RECENT, []);
          var htmlR = recent.slice(0, 6).map(function (id) { return cardMini(byId[id]); }).filter(Boolean).join('');
          recentEl.innerHTML = htmlR || '<p class="muted">Los juegos que abras aparecerán aquí.</p>';
        }
      })
      .catch(function () {});
  }
  renderHomeStrips();

  // Global: track play clicks
  document.addEventListener('click', function (e) {
    var play = e.target.closest('[data-play]');
    if (!play) return;
    var id = play.getAttribute('data-play');
    if (!id) return;
    try {
      var plays = readJSON(KEY_PLAYS, {});
      plays[id] = (plays[id] || 0) + 1;
      localStorage.setItem(KEY_PLAYS, JSON.stringify(plays));
      var recent = readJSON(KEY_RECENT, []).filter(function (x) { return x !== id; });
      recent.unshift(id);
      localStorage.setItem(KEY_RECENT, JSON.stringify(recent.slice(0, 12)));
    } catch (err) {}
  });
})();
