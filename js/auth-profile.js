// Link Games — cuenta local + UI de perfil
(function () {
  var KEY_USERS = 'lg-users-v1';
  var KEY_SESSION = 'lg-session-v1';
  var MAX_BYTES = 400000;

  function readUsers() {
    try { return JSON.parse(localStorage.getItem(KEY_USERS) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeUsers(users) {
    try { localStorage.setItem(KEY_USERS, JSON.stringify(users)); }
    catch (e) { alert('No se pudo guardar. Prueba una foto más pequeña.'); throw e; }
  }
  function hash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    return 'h' + (h >>> 0).toString(16);
  }
  function currentUser() {
    try {
      var name = localStorage.getItem(KEY_SESSION) || '';
      if (!name) return null;
      var u = readUsers()[name];
      if (!u) return null;
      return { name: name, avatar: u.avatar || '' };
    } catch (e) { return null; }
  }

  var panel = document.getElementById('profile-panel');
  if (!panel) return;

  var viewGate = document.getElementById('profile-view-gate');
  var viewAccount = document.getElementById('profile-view-account');
  var tabLogin = document.getElementById('tab-login');
  var tabRegister = document.getElementById('tab-register');
  var formLogin = document.getElementById('form-login');
  var formRegister = document.getElementById('form-register');
  var errLogin = document.getElementById('err-login');
  var errRegister = document.getElementById('err-register');
  var errProfile = document.getElementById('err-profile');
  var avatarPreview = document.getElementById('avatar-preview');
  var avatarInput = document.getElementById('avatar-input');
  var profileName = document.getElementById('profile-name');
  var btnLogout = document.getElementById('btn-logout');

  function openPanel() {
    panel.hidden = false;
    requestAnimationFrame(function () { panel.classList.add('is-open'); });
    document.body.classList.add('sheet-open');
    refreshUI();
  }
  function closePanel() {
    panel.classList.remove('is-open');
    document.body.classList.remove('sheet-open');
    setTimeout(function () { panel.hidden = true; }, 280);
  }

  document.querySelectorAll('[data-open-profile]').forEach(function (btn) {
    btn.addEventListener('click', function (e) { e.preventDefault(); openPanel(); });
  });
  document.querySelectorAll('[data-close-profile]').forEach(function (el) {
    el.addEventListener('click', closePanel);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) closePanel();
  });

  function showTab(which) {
    var login = which === 'login';
    if (tabLogin) tabLogin.classList.toggle('is-active', login);
    if (tabRegister) tabRegister.classList.toggle('is-active', !login);
    if (formLogin) formLogin.hidden = !login;
    if (formRegister) formRegister.hidden = login;
    if (errLogin) errLogin.textContent = '';
    if (errRegister) errRegister.textContent = '';
  }
  if (tabLogin) tabLogin.addEventListener('click', function () { showTab('login'); });
  if (tabRegister) tabRegister.addEventListener('click', function () { showTab('register'); });

  function updateChrome() {
    var user = currentUser();
    document.querySelectorAll('[data-profile-btn]').forEach(function (btn) {
      var img = btn.querySelector('img');
      var fb = btn.querySelector('[data-profile-fallback]');
      btn.classList.toggle('is-logged', !!user);
      if (user && user.avatar) {
        if (img) { img.src = user.avatar; img.hidden = false; }
        if (fb) fb.hidden = true;
      } else if (user) {
        if (img) img.hidden = true;
        if (fb) { fb.hidden = false; fb.textContent = (user.name.charAt(0) || '?').toUpperCase(); }
      } else {
        if (img) { img.removeAttribute('src'); img.hidden = true; }
        if (fb) { fb.hidden = false; fb.textContent = ''; }
      }
    });
    if (user) {
      document.body.classList.add('dl-unlocked');
      document.body.classList.remove('dl-locked');
      document.querySelectorAll('[data-session-name]').forEach(function (el) { el.textContent = user.name; });
    } else {
      document.body.classList.add('dl-locked');
      document.body.classList.remove('dl-unlocked');
    }
  }

  function refreshUI() {
    var user = currentUser();
    if (user) {
      if (viewGate) viewGate.hidden = true;
      if (viewAccount) viewAccount.hidden = false;
      if (profileName) profileName.textContent = user.name;
      if (avatarPreview) {
        if (user.avatar) { avatarPreview.src = user.avatar; avatarPreview.hidden = false; }
        else avatarPreview.hidden = true;
      }
    } else {
      if (viewGate) viewGate.hidden = false;
      if (viewAccount) viewAccount.hidden = true;
      showTab('login');
    }
    updateChrome();
  }

  function resizeImage(file, cb) {
    if (!file || !/^image\//.test(file.type || '')) { cb(new Error('Elige una imagen.')); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 256, canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        var ctx = canvas.getContext('2d');
        var min = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);
        var data = canvas.toDataURL('image/jpeg', 0.82);
        if (data.length > MAX_BYTES) data = canvas.toDataURL('image/jpeg', 0.6);
        if (data.length > MAX_BYTES) { cb(new Error('Foto demasiado grande.')); return; }
        cb(null, data);
      };
      img.onerror = function () { cb(new Error('No se pudo leer la imagen.')); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  if (formLogin) {
    formLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ((document.getElementById('login-user') || {}).value || '').trim().toLowerCase();
      var pass = (document.getElementById('login-pass') || {}).value || '';
      var users = readUsers();
      if (!users[name] || users[name].pass !== hash(pass)) {
        if (errLogin) errLogin.textContent = 'Usuario o contraseña incorrectos.';
        return;
      }
      localStorage.setItem(KEY_SESSION, name);
      if (errLogin) errLogin.textContent = '';
      refreshUI();
    });
  }

  if (formRegister) {
    formRegister.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ((document.getElementById('reg-user') || {}).value || '').trim().toLowerCase();
      var pass = (document.getElementById('reg-pass') || {}).value || '';
      var pass2 = (document.getElementById('reg-pass2') || {}).value || '';
      if (!/^[a-z0-9_]{3,20}$/.test(name)) {
        if (errRegister) errRegister.textContent = 'Usuario: 3–20 letras, números o _.';
        return;
      }
      if (pass.length < 4) { if (errRegister) errRegister.textContent = 'Mínimo 4 caracteres.'; return; }
      if (pass !== pass2) { if (errRegister) errRegister.textContent = 'Las contraseñas no coinciden.'; return; }
      var users = readUsers();
      if (users[name]) { if (errRegister) errRegister.textContent = 'Ese usuario ya existe.'; return; }
      users[name] = { pass: hash(pass), avatar: window.__lgPendingAvatar || '', created: new Date().toISOString() };
      try { writeUsers(users); } catch (err) { return; }
      window.__lgPendingAvatar = '';
      localStorage.setItem(KEY_SESSION, name);
      if (errRegister) errRegister.textContent = '';
      refreshUI();
    });
  }

  var regAvatar = document.getElementById('reg-avatar');
  var regPreview = document.getElementById('reg-avatar-preview');
  if (regAvatar) {
    regAvatar.addEventListener('change', function () {
      var file = regAvatar.files && regAvatar.files[0];
      if (!file) return;
      resizeImage(file, function (err, data) {
        if (err) { if (errRegister) errRegister.textContent = err.message; return; }
        window.__lgPendingAvatar = data;
        if (regPreview) { regPreview.src = data; regPreview.hidden = false; }
      });
    });
  }

  if (avatarInput) {
    avatarInput.addEventListener('change', function () {
      var file = avatarInput.files && avatarInput.files[0];
      if (!file) return;
      resizeImage(file, function (err, data) {
        if (err) { if (errProfile) errProfile.textContent = err.message; return; }
        var name = localStorage.getItem(KEY_SESSION);
        var users = readUsers();
        if (!users[name]) return;
        users[name].avatar = data;
        try { writeUsers(users); } catch (e) { return; }
        if (avatarPreview) { avatarPreview.src = data; avatarPreview.hidden = false; }
        if (errProfile) errProfile.textContent = 'Foto actualizada.';
        updateChrome();
      });
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', function () {
      localStorage.removeItem(KEY_SESSION);
      refreshUI();
    });
  }
  document.querySelectorAll('[data-logout]').forEach(function (b) {
    b.addEventListener('click', function () {
      localStorage.removeItem(KEY_SESSION);
      refreshUI();
    });
  });

  refreshUI();
})();
