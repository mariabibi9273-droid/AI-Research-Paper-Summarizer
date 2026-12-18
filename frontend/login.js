import { api, isLoggedIn, saveSession } from './src/lib/api.js';

const passwordInput = document.getElementById('password');
const toggleButton = document.getElementById('togglePassword');
const eyeOpen = document.getElementById('eyeOpen');
const eyeClosed = document.getElementById('eyeClosed');
const loginForm = document.getElementById('loginForm');
const formError = document.getElementById('formError');
const submitButton = loginForm.querySelector('button[type="submit"]');

if (isLoggedIn()) {
  window.location.replace('index.html');
}

toggleButton.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  eyeOpen.hidden = isHidden;
  eyeClosed.hidden = !isHidden;
  toggleButton.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
});

const showError = (message) => {
  formError.textContent = message;
  formError.hidden = false;
};

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.hidden = true;

  const email = document.getElementById('email').value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showError('Please enter your email and password.');
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Signing in…';

  try {
    const session = await api('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    saveSession(session);
    window.location.href = 'index.html';
  } catch (error) {
    if (error.status === 401) {
      showError('Email or password is incorrect. New here? Click "Sign Up" below to create an account first.');
    } else {
      showError(error.message);
    }
    submitButton.disabled = false;
    submitButton.textContent = 'Log In';
  }
});
