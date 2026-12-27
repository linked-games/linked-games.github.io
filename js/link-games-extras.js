(function () {
  var KEY = 'lg_disclaimer_cookies_accepted_v3';
  var EMAIL = 'linkedgames33@gmail.com';
  var IG_URL = 'https://www.instagram.com/linked_games_oficial/';

  var LEGAL_PARAGRAPHS = [
    '<strong>1. Naturaleza del servicio (índice de enlaces):</strong> Link Games actúa exclusivamente como un directorio o agregador de enlaces públicos hacia sitios web, repositorios y plataformas operadas por terceros. Link Games no aloja, sube, replica, almacena, modifica ni distribuye archivos de juegos, ROMs, ISOs, binarios, ejecutables ni obras protegidas en infraestructura propia.',
    '<strong>2. Ausencia de afiliación, licencia o respaldo:</strong> Link Games no mantiene relación societaria, comercial, de agencia, patrocinio, licencia ni afiliación oficial con los desarrolladores, estudios, editores, distribuidores, marcas ni titulares de derechos de los recursos enlazados, salvo mención expresa en contrario.',
    '<strong>3. Limitación de responsabilidad sobre terceros:</strong> Los destinos externos quedan fuera del control editorial y técnico de Link Games. No garantizamos disponibilidad continuada, integridad de URLs, ausencia de interrupciones, cambios de dominio, publicidad, ventanas emergentes, prácticas de privacidad ni condiciones de servicio de terceros. El acceso a dichos sitios no implica que Link Games haya entrado en contacto con software malicioso por el mero hecho de visitar este portal.',
    '<strong>4. Seguridad técnica y diligencia del usuario:</strong> Aunque procuramos mantener un entorno limpio, el usuario asume la responsabilidad de verificar la compatibilidad, legalidad, restricciones geográficas o de edad y seguridad de cada enlace externo mediante medidas propias (como navegadores actualizados o análisis de seguridad) antes de ejecutar o descargar cualquier contenido.',
    '<strong>5. Propiedad intelectual y notificaciones (DMCA / retirada):</strong> Las marcas, nombres comerciales, logotipos y obras audiovisuales pertenecen a sus respectivos titulares. Si eres titular de derechos o representante autorizado y consideras que algún enlace o referencia resulta inadecuado, puedes comunicarlo a <strong>linkedgames33@gmail.com</strong> indicando la URL exacta y la acreditación correspondiente para su revisión.',
    '<strong>6. Cookies, almacenamiento local y alcance legal:</strong> Utilizamos cookies técnicas y mecanismos de almacenamiento local (<em>localStorage</em>) estrictamente necesarios para el funcionamiento del sitio (recordar este aviso, favoritos, historial reciente y preferencias de interfaz). Este texto tiene carácter informativo y de descargo general y no constituye asesoramiento jurídico vinculante; su aplicación puede verse modulada por la normativa imperativa del país o territorio desde el que se acceda.'
  ];

  var IG_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true" style="width:16px;height:16px;flex:0 0 auto"><rect x="2.2" y="2.2" width="19.6" height="19.6" rx="5.5" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2.2"/><circle cx="17.6" cy="6.4" r="1.45" fill="currentColor"/></svg>';
  var MAIL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4z"/><path d="m22 6-10 7L2 6"/></svg>';

  function setOverlayOpen(el, open) {
    if (!el) return;
    el.classList.toggle('is-open', open);
    el.style.setProperty('display', open ? 'flex' : 'none', 'important');
    el.style.setProperty('opacity', open ? '1' : '0', 'important');
    el.style.setProperty('visibility', open ? 'visible' : 'hidden', 'important');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function injectUI() {
    var topActions = document.querySelector('.topbar-actions, .header-actions, header');
    if (topActions) {
      if (!topActions.querySelector('.lg-ig-btn')) {
        var ig = document.createElement('a');
        ig.href = IG_URL;
        ig.target = '_blank';
        ig.rel = 'noopener noreferrer';
        ig.className = 'lg-ig-btn';
        ig.title = 'Instagram oficial: @linked_games_oficial';
        ig.innerHTML = IG_ICON + '<span class="lg-btn-text">@linked_games_oficial</span>';
        topActions.appendChild(ig);
      }
      if (!topActions.querySelector('.lg-report-trigger')) {
        var rep = document.createElement('button');
        rep.type = 'button';
        rep.className = 'lg-report-trigger';
        rep.title = 'Reportar juego caído';
        rep.innerHTML = MAIL_ICON + '<span class="lg-btn-text">Reportar</span>';
        rep.addEventListener('click', function () {
          setOverlayOpen(document.getElementById('lg-rep-overlay'), true);
        });
        topActions.appendChild(rep);
      }
    }

    var footer = document.querySelector('.site-footer, footer');
    if (footer && !footer.querySelector('.lg-legal-link')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lg-legal-link';
      btn.style.marginLeft = '8px';
      btn.textContent = 'Cookies y aviso';
      btn.addEventListener('click', function () {
        setOverlayOpen(document.getElementById('lg-cookie-overlay'), true);
      });
      footer.appendChild(btn);
    }

    if (!document.getElementById('lg-cookie-overlay')) {
      var cookieOverlay = document.createElement('div');
      cookieOverlay.id = 'lg-cookie-overlay';
      cookieOverlay.className = 'lg-overlay';
      cookieOverlay.innerHTML =
        '<div class="lg-box" role="dialog" aria-modal="true">' +
          '<h2>Cookies y Aviso Legal · Link Games</h2>' +
          '<p class="lg-sub">Acepta las condiciones para continuar navegando por el directorio.</p>' +
          '<div class="lg-terms">' + LEGAL_PARAGRAPHS.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div>' +
          '<label class="lg-agree"><input type="checkbox" id="lg-agree-chk" /><span>Entiendo que Link Games solo recopila enlaces externos, no se afilia ni asume responsabilidad por terceros, y acepto las cookies técnicas.</span></label>' +
          '<div class="lg-actions">' +
            '<button type="button" class="lg-btn-ghost" id="lg-cookie-exit">Salir</button>' +
            '<button type="button" class="lg-btn-amber" id="lg-cookie-ok" disabled>Aceptar y entrar</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(cookieOverlay);

      var chk = document.getElementById('lg-agree-chk');
      var okBtn = document.getElementById('lg-cookie-ok');
      chk.addEventListener('change', function () { okBtn.disabled = !chk.checked; });
      okBtn.addEventListener('click', function () {
        try { localStorage.setItem(KEY, '1'); } catch (e) {}
        setOverlayOpen(cookieOverlay, false);
      });
      document.getElementById('lg-cookie-exit').addEventListener('click', function () {
        window.location.href = 'https://www.google.com';
      });
    }

    if (!document.getElementById('lg-rep-overlay')) {
      var repOverlay = document.createElement('div');
      repOverlay.id = 'lg-rep-overlay';
      repOverlay.className = 'lg-overlay';
      repOverlay.innerHTML =
        '<div class="lg-box" role="dialog" aria-modal="true">' +
          '<h2>Reportar juego que no funciona</h2>' +
          '<p class="lg-sub">Se enviará por correo a <strong>' + EMAIL + '</strong>.</p>' +
          '<form id="lg-rep-form">' +
            '<div class="lg-field"><label for="lg-g-name">Juego</label><input id="lg-g-name" required placeholder="Ej. 1v1.LOL, GTA V, Smash Karts..." /></div>' +
            '<div class="lg-field"><label for="lg-g-type">Problema</label><select id="lg-g-type"><option>Enlace caído / 404</option><option>No carga / pantalla negra</option><option>No va en móvil</option><option>Otro</option></select></div>' +
            '<div class="lg-field"><label for="lg-g-notes">Detalles</label><textarea id="lg-g-notes" rows="3" placeholder="URL o comentario..."></textarea></div>' +
            '<div class="lg-actions">' +
              '<button type="button" class="lg-btn-ghost" id="lg-g-copy">Copiar</button>' +
              '<button type="button" class="lg-btn-ghost" id="lg-g-close">Cerrar</button>' +
              '<button type="submit" class="lg-btn-amber">Enviar correo</button>' +
            '</div>' +
          '</form>' +
        '</div>';
      document.body.appendChild(repOverlay);

      document.addEventListener('click', function (ev) {
        var igLink = ev.target && ev.target.closest ? ev.target.closest('.lg-ig-btn') : null;
        if (igLink) {
          ev.preventDefault();
          window.open(IG_URL, '_blank', 'noopener,noreferrer');
          return;
        }
        var repBtn = ev.target && ev.target.closest ? ev.target.closest('.lg-report-trigger') : null;
        if (repBtn) {
          ev.preventDefault();
          setOverlayOpen(document.getElementById('lg-rep-overlay'), true);
          return;
        }
        var closeBtn = ev.target && ev.target.closest ? ev.target.closest('#lg-g-close') : null;
        if (closeBtn) {
          ev.preventDefault();
          setOverlayOpen(document.getElementById('lg-rep-overlay'), false);
          return;
        }
        var ov = document.getElementById('lg-rep-overlay');
        if (ov && ev.target === ov) {
          setOverlayOpen(ov, false);
        }
      }, true);
      function getReport() {
        var name = document.getElementById('lg-g-name').value.trim();
        var type = document.getElementById('lg-g-type').value;
        var notes = document.getElementById('lg-g-notes').value.trim();
        return {
          subj: '[Link Games] Juego caído: ' + name,
          body: 'Juego: ' + name + '\nProblema: ' + type + '\nNotas: ' + (notes || 'Sin notas')
        };
      }
      document.getElementById('lg-g-copy').addEventListener('click', function () {
        var r = getReport();
        var txt = 'Para: ' + EMAIL + '\nAsunto: ' + r.subj + '\n\n' + r.body;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { alert('Copiado para ' + EMAIL); });
        }
      });
      document.getElementById('lg-rep-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var r = getReport();
        var gmailUrl =
          'https://mail.google.com/mail/?view=cm&fs=1' +
          '&to=' + encodeURIComponent(EMAIL) +
          '&su=' + encodeURIComponent(r.subj) +
          '&body=' + encodeURIComponent(r.body);
        var win = window.open(gmailUrl, '_blank', 'noopener,noreferrer');
        if (!win) {
          window.location.href = gmailUrl;
        }
      });
    }

    var accepted = false;
    try { accepted = localStorage.getItem(KEY) === '1'; } catch (e) {}
    var cookieOv = document.getElementById('lg-cookie-overlay');
    if (!accepted && cookieOv) {
      setOverlayOpen(cookieOv, true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectUI);
  } else {
    injectUI();
  }
  window.addEventListener('load', injectUI);
  setTimeout(injectUI, 300);
})();
(function () {
  function initLkEyes() {
    var logos = document.querySelectorAll('.brand-logo.lk-404-logo');
    if (!logos.length) return;
    window.addEventListener('pointermove', function (e) {
      logos.forEach(function (box) {
        var r = box.getBoundingClientRect();
        var dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 180));
        var dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 180));
        box.style.setProperty('--lx', (dx * 4.5).toFixed(2) + 'px');
        box.style.setProperty('--ly', (dy * 3).toFixed(2) + 'px');
      });
    }, { passive: true });
    setInterval(function () {
      logos.forEach(function (box) {
        box.classList.add('is-blink');
        setTimeout(function () { box.classList.remove('is-blink'); }, 130);
      });
    }, 3800);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLkEyes);
  } else {
    initLkEyes();
  }
})();
