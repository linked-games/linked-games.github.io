// Link Games — navegación, tema, compartir, historial, animaciones
(function () {
  var body = document.body;
  var toggle = document.querySelector('[data-toggle-nav]');
  var KEY_THEME = 'lg-theme';
  var KEY_RECENT = 'lg-recent';
  var KEY_PLAYS = 'lg-plays';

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
    if (e.key === 'Escape') {
      setOpen(false);
      closeShare();
    }
  });

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  function applyTheme(theme) {
    if (theme === 'light') {
      body.setAttribute('data-theme', 'light');
    } else if (theme === 'blue') {
      body.setAttribute('data-theme', 'blue');
    } else {
      body.removeAttribute('data-theme');
      theme = 'dark';
    }
    try { localStorage.setItem(KEY_THEME, theme); } catch (e) {}
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('data-active-theme', theme);
      btn.title = theme === 'dark' ? 'Tema: Oscuro (clic: Claro)' : (theme === 'light' ? 'Tema: Claro (clic: Azul)' : 'Tema: Azul (clic: Oscuro)');
    });
  }
  try {
    var savedTheme = localStorage.getItem(KEY_THEME);
    if (savedTheme === 'light' || savedTheme === 'blue' || savedTheme === 'dark') {
      applyTheme(savedTheme);
    } else {
      applyTheme('dark');
    }
  } catch (e) {
    applyTheme('dark');
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    if (btn.dataset.themeBound) return;
    btn.dataset.themeBound = '1';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var cur = body.getAttribute('data-theme') || 'dark';
      var next = cur === 'dark' ? 'light' : (cur === 'light' ? 'blue' : 'dark');
      applyTheme(next);
    }, true);
  });

  // —— Share sheet (estilo plataformas de streaming) ——
  var sheet = document.getElementById('share-sheet');
  var hint = document.getElementById('share-hint');
  var pageUrl = location.href.split('#')[0];
  var shareText = 'Mira Link Games: juegos online en el navegador, sin instalar nada. ';

  function openShare() {
    if (!sheet) return;
    sheet.hidden = false;
    requestAnimationFrame(function () {
      sheet.classList.add('is-open');
    });
    body.classList.add('sheet-open');
  }
  function closeShare() {
    if (!sheet) return;
    sheet.classList.remove('is-open');
    body.classList.remove('sheet-open');
    setTimeout(function () { sheet.hidden = true; }, 280);
    if (hint) { hint.hidden = true; hint.textContent = ''; }
  }
  function showHint(msg) {
    if (!hint) return;
    hint.hidden = false;
    hint.textContent = msg;
  }
  function copyLink() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(pageUrl).then(function () {
        showHint('Enlace copiado. Pégalo en Instagram, TikTok o donde quieras.');
      });
    }
    prompt('Copia este enlace:', pageUrl);
    showHint('Copia el enlace y pégalo donde quieras.');
    return Promise.resolve();
  }

  document.querySelectorAll('[data-open-share]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openShare();
    });
  });
  document.querySelectorAll('[data-share-close]').forEach(function (el) {
    el.addEventListener('click', closeShare);
  });

  if (sheet) {
    var encoded = encodeURIComponent(shareText + pageUrl);
    var wa = sheet.querySelector('[data-share="whatsapp"]');
    var tg = sheet.querySelector('[data-share="telegram"]');
    var x = sheet.querySelector('[data-share="x"]');
    var fb = sheet.querySelector('[data-share="facebook"]');
    if (wa) wa.href = 'https://wa.me/?text=' + encoded;
    if (tg) tg.href = 'https://t.me/share/url?url=' + encodeURIComponent(pageUrl) + '&text=' + encodeURIComponent(shareText.trim());
    if (x) x.href = 'https://twitter.com/intent/tweet?text=' + encoded;
    if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(pageUrl);

    sheet.querySelectorAll('[data-share]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var kind = el.getAttribute('data-share');
        if (kind === 'copy' || kind === 'instagram' || kind === 'tiktok') {
          e.preventDefault();
          copyLink().then(function () {
            if (kind === 'instagram') showHint('Enlace copiado. Ábrelo en Instagram (historia o mensaje) y pégalo.');
            if (kind === 'tiktok') showHint('Enlace copiado. Pégalo en un comentario o bio de TikTok.');
          });
        } else if (kind === 'native') {
          e.preventDefault();
          if (navigator.share) {
            navigator.share({ title: 'Link Games', text: shareText, url: pageUrl }).catch(function () {});
          } else {
            copyLink();
          }
        }
      });
    });
  }

  // Logo fallback
  document.querySelectorAll('.brand-logo').forEach(function (el) {
    if (el.textContent.trim() === 'LG' && !el.querySelector('svg')) {
      el.innerHTML = '<svg viewBox="0 0 40 40" width="28" height="28"><rect width="40" height="40" rx="10" fill="#f5a623"/><path d="M10 14c0-2 2-4 4-4h12c2 0 4 2 4 4v8c0 2-2 4-4 4H14c-2 0-4-2-4-4v-8z" fill="none" stroke="#111" stroke-width="2"/><circle cx="16" cy="20" r="2.2" fill="#111"/><circle cx="24" cy="20" r="2.2" fill="#111"/></svg>';
    }
  });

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
          var id = c.getAttribute('data-name');
          if (id) byId[id] = c;
        });
        function cardMini(c) {
          if (!c) return '';
          var name = (c.querySelector('h3') || {}).textContent || '';
          var img = c.querySelector('.game-cover img');
          var a = c.querySelector('a.btn');
          var href = a ? a.getAttribute('href') : 'juegos.html';
          var cover = img ? '<img src="' + img.getAttribute('src') + '" alt="">' : '';
          return '<a class="mini-card" href="' + href + '" data-play="' + (c.getAttribute('data-name') || '') + '"><div class="mini-cover">' + cover + '</div><span>' + name + '</span></a>';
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
          playedEl.innerHTML = ranked.map(function (id) { return cardMini(byId[id]); }).filter(Boolean).join('') || '<p class="muted">Juega a algo y aquí verás tus más jugados.</p>';
        }
        if (recentEl) {
          var recent = readJSON(KEY_RECENT, []);
          recentEl.innerHTML = recent.slice(0, 6).map(function (id) { return cardMini(byId[id]); }).filter(Boolean).join('') || '<p class="muted">Los juegos que abras aparecerán aquí.</p>';
        }
      })
      .catch(function () {});
  }
  renderHomeStrips();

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

  // Animación de entrada en tarjetas
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.game-card, .feature, .mini-card, .hero').forEach(function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in-view'); });
  }
})();
