// Link Games — cuentas locales + perfil con foto (navegador)
(function () {
  var KEY_USERS = 'lg-users-v1';
  var KEY_SESSION = 'lg-session-v1';
  var MAX_BYTES = 450000; // ~450 KB

  function readUsers() {
    try {
      return JSON.parse(localStorage.getItem(KEY_USERS) || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function writeUsers(users) {
    try {
      localStorage.setItem(KEY_USERS, JSON.stringify(users));
    } catch (e) {
      alert('No se pudo guardar. La foto puede ser demasiado grande.');
      throw e;
    }
  }
  function getSession() {
    try {
      return localStorage.getItem(KEY_SESSION) || '';
    } catch (e) {
      return '';
    }
  }
  function setSession(user) {
    try {
      if (user) localStorage.setItem(KEY_SESSION, user);
      else localStorage.removeItem(KEY_SESSION);
    } catch (e) {}
  }
  function simpleHash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    }
    return 'h' + (h >>> 0).toString(16);
  }

  function currentUser() {
    var name = getSession();
    if (!name) return null;
    var users = readUsers();
    var u = users[name];
    if (!u) return null;
    return { name: name, avatar: u.avatar || '', created: u.created || '' };
  }

  // —— UI ——
  var panel = document.getElementById('profile-panel');
  if (!panel) return;

  var viewGate = document.getElementById('profile-view-gate');
  var viewAccount = document.getElementById('profile-view-account');
  var tabLogin = document.getElementById('tab-login');
  var tabRegister = document.getElementById('tab-register');
  var formLogin = document.getElementById('form-login');
  var formRegister = document.getElementById('form-register');
  var formProfile = document.getElementById('form-profile');
  var errLogin = document.getElementById('err-login');
  var errRegister = document.getElementById('err-register');
  var errProfile = document.getElementById('err-profile');
  var avatarPreview = document.getElementById('avatar-preview');
  var avatarInput = document.getElementById('avatar-input');
  var profileName = document.getElementById('profile-name');
  var btnLogout = document.getElementById('btn-logout');

  function openPanel() {
    panel.hidden = false;
    requestAnimationFrame(function () {
      panel.classList.add('is-open');
    });
    document.body.classList.add('sheet-open');
    refreshUI();
  }
  function closePanel() {
    panel.classList.remove('is-open');
    document.body.classList.remove('sheet-open');
    setTimeout(function () {
      panel.hidden = true;
    }, 280);
  }

  document.querySelectorAll('[data-open-profile]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openPanel();
    });
  });
  document.querySelectorAll('[data-close-profile]').forEach(function (el) {
    el.addEventListener('click', closePanel);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel && !panel.hidden) closePanel();
  });

  function showTab(which) {
    if (!tabLogin || !tabRegister) return;
    var loginMode = which === 'login';
    tabLogin.classList.toggle('is-active', loginMode);
    tabRegister.classList.toggle('is-active', !loginMode);
    formLogin.hidden = !loginMode;
    formRegister.hidden = loginMode;
    if (errLogin) errLogin.textContent = '';
    if (errRegister) errRegister.textContent = '';
  }
  if (tabLogin) tabLogin.addEventListener('click', function () { showTab('login'); });
  if (tabRegister) tabRegister.addEventListener('click', function () { showTab('register'); });

  function updateTopbar() {
    var user = currentUser();
    document.querySelectorAll('[data-profile-btn]').forEach(function (btn) {
      var img = btn.querySelector('img');
      var fallback = btn.querySelector('[data-profile-fallback]');
      if (user && user.avatar) {
        if (img) {
          img.src = user.avatar;
          img.hidden = false;
        }
        if (fallback) fallback.hidden = true;
        btn.title = user.name;
        btn.setAttribute('aria-label', 'Perfil de ' + user.name);
      } else if (user) {
        if (img) img.hidden = true;
        if (fallback) {
          fallback.hidden = false;
          fallback.textContent = (user.name.charAt(0) || '?').toUpperCase();
        }
        btn.title = user.name;
        btn.setAttribute('aria-label', 'Perfil de ' + user.name);
      } else {
        if (img) {
          img.removeAttribute('src');
          img.hidden = true;
        }
        if (fallback) {
          fallback.hidden = false;
          fallback.textContent = '👤';
        }
        btn.title = 'Perfil / Entrar';
        btn.setAttribute('aria-label', 'Abrir perfil o iniciar sesión');
      }
    });
  }

  function refreshUI() {
    var user = currentUser();
    if (user) {
      if (viewGate) viewGate.hidden = true;
      if (viewAccount) viewAccount.hidden = false;
      if (profileName) profileName.textContent = user.name;
      if (avatarPreview) {
        if (user.avatar) {
          avatarPreview.src = user.avatar;
          avatarPreview.hidden = false;
        } else {
          avatarPreview.hidden = true;
        }
      }
    } else {
      if (viewGate) viewGate.hidden = false;
      if (viewAccount) viewAccount.hidden = true;
      showTab('login');
    }
    updateTopbar();
  }

  if (formLogin) {
    formLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('login-user') || {}).value || '';
      var pass = (document.getElementById('login-pass') || {}).value || '';
      name = name.trim().toLowerCase();
      var users = readUsers();
      if (!users[name] || users[name].pass !== simpleHash(pass)) {
        if (errLogin) errLogin.textContent = 'Usuario o contraseña incorrectos.';
        return;
      }
      setSession(name);
      if (errLogin) errLogin.textContent = '';
      refreshUI();
    });
  }

  if (formRegister) {
    formRegister.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('reg-user') || {}).value || '';
      var pass = (document.getElementById('reg-pass') || {}).value || '';
      var pass2 = (document.getElementById('reg-pass2') || {}).value || '';
      name = name.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(name)) {
        if (errRegister) errRegister.textContent = 'Usuario: 3–20 caracteres (letras, números, _).';
        return;
      }
      if (pass.length < 4) {
        if (errRegister) errRegister.textContent = 'La contraseña debe tener al menos 4 caracteres.';
        return;
      }
      if (pass !== pass2) {
        if (errRegister) errRegister.textContent = 'Las contraseñas no coinciden.';
        return;
      }
      var users = readUsers();
      if (users[name]) {
        if (errRegister) errRegister.textContent = 'Ese usuario ya existe. Prueba a iniciar sesión.';
        return;
      }
      users[name] = {
        pass: simpleHash(pass),
        avatar: window.__lgPendingAvatar || '',
        created: new Date().toISOString()
      };
      try {
        writeUsers(users);
      } catch (err) {
        if (errRegister) errRegister.textContent = 'No se pudo guardar la cuenta (foto muy grande).';
        return;
      }
      window.__lgPendingAvatar = '';
      setSession(name);
      if (errRegister) errRegister.textContent = '';
      refreshUI();
    });
  }

  function resizeImage(file, cb) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      cb(new Error('Elige una imagen (JPG, PNG o WebP).'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      cb(new Error('Máximo 5 MB.'));
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 256;
        var canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext('2d');
        var min = Math.min(img.width, img.height);
        var sx = (img.width - min) / 2;
        var sy = (img.height - min) / 2;
        ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
        var data = canvas.toDataURL('image/jpeg', 0.85);
        if (data.length > MAX_BYTES) {
          data = canvas.toDataURL('image/jpeg', 0.65);
        }
        if (data.length > MAX_BYTES) {
          cb(new Error('La imagen sigue siendo demasiado grande.'));
          return;
        }
        cb(null, data);
      };
      img.onerror = function () {
        cb(new Error('No se pudo leer la imagen.'));
      };
      img.src = reader.result;
    };
    reader.onerror = function () {
      cb(new Error('No se pudo leer el archivo.'));
    };
    reader.readAsDataURL(file);
  }

  // Avatar al registrarse
  var regAvatar = document.getElementById('reg-avatar');
  var regAvatarPreview = document.getElementById('reg-avatar-preview');
  if (regAvatar) {
    regAvatar.addEventListener('change', function () {
      var file = regAvatar.files && regAvatar.files[0];
      if (!file) return;
      resizeImage(file, function (err, data) {
        if (err) {
          if (errRegister) errRegister.textContent = err.message;
          return;
        }
        window.__lgPendingAvatar = data;
        if (regAvatarPreview) {
          regAvatarPreview.src = data;
          regAvatarPreview.hidden = false;
        }
        if (errRegister) errRegister.textContent = '';
      });
    });
  }

  // Cambiar avatar en perfil
  if (avatarInput) {
    avatarInput.addEventListener('change', function () {
      var file = avatarInput.files && avatarInput.files[0];
      if (!file) return;
      resizeImage(file, function (err, data) {
        if (err) {
          if (errProfile) errProfile.textContent = err.message;
          return;
        }
        var name = getSession();
        var users = readUsers();
        if (!users[name]) return;
        users[name].avatar = data;
        try {
          writeUsers(users);
        } catch (e) {
          if (errProfile) errProfile.textContent = 'No se pudo guardar la foto.';
          return;
        }
        if (avatarPreview) {
          avatarPreview.src = data;
          avatarPreview.hidden = false;
        }
        if (errProfile) errProfile.textContent = '';
        updateTopbar();
      });
    });
  }

  if (formProfile) {
    formProfile.addEventListener('submit', function (e) {
      e.preventDefault();
      // foto se guarda al elegir archivo
      if (errProfile) errProfile.textContent = 'Perfil actualizado.';
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', function () {
      setSession('');
      window.__lgPendingAvatar = '';
      refreshUI();
    });
  }

  // Desktop sidebar button if present
  updateTopbar();
})();
