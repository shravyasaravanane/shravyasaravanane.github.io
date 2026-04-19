/* ============================================================
   auth-script.js — Shared JavaScript for Login & Signup
   Travel Explorer Authentication Logic
   ============================================================ */

/* ──────────────────────────────────────────
   SECTION 1: UTILITY HELPERS
────────────────────────────────────────── */

/**
 * Show or hide a field-level error message.
 * @param {string} fieldId   - id of the input element
 * @param {string} message   - error text (empty string to clear)
 */
function showFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const errEl = document.getElementById(fieldId + '-error');
  if (!input || !errEl) return;

  if (message) {
    input.classList.add('invalid');
    input.classList.remove('valid');
    errEl.textContent = message;
    errEl.classList.add('show');
  } else {
    input.classList.remove('invalid');
    input.classList.add('valid');
    errEl.textContent = '';
    errEl.classList.remove('show');
  }
}

/**
 * Show a top-of-form alert banner.
 * @param {string} alertId  - id of the .alert element
 * @param {string} type     - 'error' or 'success'
 * @param {string} message  - text to display
 */
function showAlert(alertId, type, message) {
  const el = document.getElementById(alertId);
  if (!el) return;
  el.className = 'alert ' + type + ' show';
  el.textContent = message;
}

/** Hide an alert banner */
function hideAlert(alertId) {
  const el = document.getElementById(alertId);
  if (el) el.className = 'alert';
}

/* ──────────────────────────────────────────
   SECTION 2: PASSWORD VISIBILITY TOGGLE
────────────────────────────────────────── */

/**
 * Toggle a password input between text and password type.
 * Also swaps the eye icon.
 * @param {string} inputId  - id of the <input>
 * @param {string} btnId    - id of the toggle <button>
 */
function togglePassword(inputId, btnId) {
  const input = document.getElementById(inputId);
  const btn   = document.getElementById(btnId);
  if (!input || !btn) return;

  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';  // hide icon
  } else {
    input.type = 'password';
    btn.textContent = '👁';   // show icon
  }
}

/* ──────────────────────────────────────────
   SECTION 3: PASSWORD STRENGTH METER
────────────────────────────────────────── */

/**
 * Analyse the password and return an object with:
 *   score (0–4), label ('Weak'|'Medium'|'Strong'), and tip flags.
 */
function analysePassword(pw) {
  const tips = {
    length:    pw.length >= 8,
    upper:     /[A-Z]/.test(pw),
    lower:     /[a-z]/.test(pw),
    number:    /[0-9]/.test(pw),
    special:   /[^A-Za-z0-9]/.test(pw)
  };

  // Count how many criteria are met
  const score = Object.values(tips).filter(Boolean).length;

  let label = 'Weak';
  if (score >= 5) label = 'Strong';
  else if (score >= 3) label = 'Medium';

  return { score, label, tips };
}

/**
 * Update the visual strength meter (bars + label + tips list).
 * Expects specific IDs in the HTML.
 */
function updateStrengthMeter(pw) {
  const { score, label, tips } = analysePassword(pw);
  const bars  = document.querySelectorAll('.strength-bar');
  const lbl   = document.getElementById('strength-label');
  if (!bars.length || !lbl) return;

  // Map score → how many bars to fill
  // score 0-1 → 1 bar (weak), 2-3 → 2 bars (medium), 4-5 → 3 bars (strong)
  let fill = 0;
  let cls  = '';
  if (score <= 1) { fill = 1; cls = 'weak'; }
  else if (score <= 3) { fill = 2; cls = 'medium'; }
  else { fill = 3; cls = 'strong'; }

  bars.forEach((bar, i) => {
    bar.className = 'strength-bar';
    if (i < fill) bar.classList.add(cls);
  });

  lbl.className = 'strength-label ' + cls;
  lbl.textContent = pw.length === 0 ? '' : label;

  // Update tip checkmarks
  const tipMap = {
    'tip-length':  tips.length,
    'tip-upper':   tips.upper,
    'tip-lower':   tips.lower,
    'tip-number':  tips.number,
    'tip-special': tips.special
  };

  for (const [id, met] of Object.entries(tipMap)) {
    const el = document.getElementById(id);
    if (el) el.className = met ? 'met' : '';
  }
}

/* ──────────────────────────────────────────
   SECTION 4: LOCALSTORAGE USER MANAGEMENT
────────────────────────────────────────── */

/** Return all registered users from localStorage (array). */
function getUsers() {
  return JSON.parse(localStorage.getItem('te_users') || '[]');
}

/** Save a user object to localStorage. */
function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem('te_users', JSON.stringify(users));
}

/** Find a user by email OR username (case-insensitive). */
function findUser(identifier) {
  const id = identifier.toLowerCase();
  return getUsers().find(u =>
    u.email.toLowerCase() === id || u.username.toLowerCase() === id
  );
}

/** Check if email is already registered. */
function emailExists(email) {
  return getUsers().some(u => u.email.toLowerCase() === email.toLowerCase());
}

/** Check if username is already taken. */
function usernameExists(username) {
  return getUsers().some(u => u.username.toLowerCase() === username.toLowerCase());
}

/* ──────────────────────────────────────────
   SECTION 5: SIGN-UP FORM LOGIC
────────────────────────────────────────── */

/**
 * Full form validation for signup.
 * Returns true only if every field passes.
 */
function validateSignup() {
  const fullname  = document.getElementById('fullname')?.value.trim()  || '';
  const email     = document.getElementById('email')?.value.trim()     || '';
  const username  = document.getElementById('username')?.value.trim()  || '';
  const password  = document.getElementById('password')?.value         || '';
  const confirm   = document.getElementById('confirm')?.value          || '';

  let valid = true;

  // Full Name
  if (!fullname) {
    showFieldError('fullname', 'Full name is required.');
    valid = false;
  } else {
    showFieldError('fullname', '');
  }

  // Email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    showFieldError('email', 'Email is required.');
    valid = false;
  } else if (!emailRegex.test(email)) {
    showFieldError('email', 'Enter a valid email address.');
    valid = false;
  } else if (emailExists(email)) {
    showFieldError('email', 'This email is already registered.');
    valid = false;
  } else {
    showFieldError('email', '');
  }

  // Username
  if (!username) {
    showFieldError('username', 'Username is required.');
    valid = false;
  } else if (username.length < 4) {
    showFieldError('username', 'Username must be at least 4 characters.');
    valid = false;
  } else if (usernameExists(username)) {
    showFieldError('username', 'This username is already taken.');
    valid = false;
  } else {
    showFieldError('username', '');
  }

  // Password (strength check)
  const { score } = analysePassword(password);
  if (!password) {
    showFieldError('password', 'Password is required.');
    valid = false;
  } else if (password.length < 8) {
    showFieldError('password', 'Password must be at least 8 characters.');
    valid = false;
  } else if (score < 4) {
    showFieldError('password', 'Password is too weak. Follow the tips below.');
    valid = false;
  } else {
    showFieldError('password', '');
  }

  // Confirm Password
  if (!confirm) {
    showFieldError('confirm', 'Please confirm your password.');
    valid = false;
  } else if (confirm !== password) {
    showFieldError('confirm', 'Passwords do not match.');
    valid = false;
  } else {
    showFieldError('confirm', '');
  }

  return valid;
}

/** Called when the signup form is submitted. */
function handleSignup(event) {
  event.preventDefault();
  hideAlert('signup-alert');

  if (!validateSignup()) return;

  // Build user object (never store plain passwords in real apps!)
  const user = {
    fullname: document.getElementById('fullname').value.trim(),
    email:    document.getElementById('email').value.trim(),
    username: document.getElementById('username').value.trim(),
    password: document.getElementById('password').value   // demo only
  };

  saveUser(user);

  showAlert('signup-alert', 'success',
    '🎉 Account created! Redirecting to login…');

  // Redirect after 1.5s
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 1500);
}

/* ──────────────────────────────────────────
   SECTION 6: LOGIN FORM LOGIC
────────────────────────────────────────── */

/** Called when the login form is submitted. */
function handleLogin(event) {
  event.preventDefault();
  hideAlert('login-alert');

  const identifier = document.getElementById('identifier')?.value.trim() || '';
  const password   = document.getElementById('login-password')?.value     || '';
  const remember   = document.getElementById('remember')?.checked;

  let valid = true;

  if (!identifier) {
    showFieldError('identifier', 'Email or username is required.');
    valid = false;
  } else {
    showFieldError('identifier', '');
  }

  if (!password) {
    showFieldError('login-password', 'Password is required.');
    valid = false;
  } else {
    showFieldError('login-password', '');
  }

  if (!valid) return;

  // Look up user
  const user = findUser(identifier);

  if (!user || user.password !== password) {
    showAlert('login-alert', 'error', '✗ Invalid username/email or password.');
    return;
  }

  // Successful login — store session
  const sessionData = { username: user.username, fullname: user.fullname };
  sessionStorage.setItem('te_session', JSON.stringify(sessionData));

  // Remember Me → persist to localStorage too
  if (remember) {
    localStorage.setItem('te_remember', JSON.stringify(sessionData));
  } else {
    localStorage.removeItem('te_remember');
  }

  showAlert('login-alert', 'success',
    '✓ Welcome back, ' + user.fullname + '! Redirecting…');

  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1200);
}

/* ──────────────────────────────────────────
   SECTION 7: FORGOT PASSWORD (SIMULATED)
────────────────────────────────────────── */

/**
 * Simulate a password reset via prompt().
 * In a real app this would send an email.
 */
function forgotPassword() {
  const email = prompt('Enter your registered email address:');
  if (!email) return;

  const user = getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    alert('No account found with that email address.');
    return;
  }

  const newPass = prompt(
    'Enter your new password (min 8 chars, upper + lower + number + special):'
  );
  if (!newPass) return;

  const { score } = analysePassword(newPass);
  if (newPass.length < 8 || score < 4) {
    alert('Password is too weak! Please try again with a stronger password.');
    return;
  }

  // Update password in localStorage
  const users = getUsers();
  const idx   = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  users[idx].password = newPass;
  localStorage.setItem('te_users', JSON.stringify(users));

  alert('✓ Password reset successful! You can now log in with your new password.');
}

/* ──────────────────────────────────────────
   SECTION 8: LOGOUT
────────────────────────────────────────── */

/** Log the user out and redirect to login page. */
function logout() {
  sessionStorage.removeItem('te_session');
  localStorage.removeItem('te_remember');
  window.location.href = 'login.html';
}

/* ──────────────────────────────────────────
   SECTION 9: AUTO-FILL "REMEMBER ME" ON PAGE LOAD
────────────────────────────────────────── */

/**
 * On the login page, pre-fill the identifier field
 * if the user had previously checked "Remember Me".
 */
function autoFillRemember() {
  const remembered = localStorage.getItem('te_remember');
  if (!remembered) return;
  try {
    const data = JSON.parse(remembered);
    const idField = document.getElementById('identifier');
    const cbField = document.getElementById('remember');
    if (idField) idField.value = data.username || '';
    if (cbField) cbField.checked = true;
  } catch (e) { /* ignore */ }
}
