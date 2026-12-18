import { api, saveSession } from './src/lib/api.js';

const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');
const eyeOpen = document.getElementById('eyeOpen');
const eyeClosed = document.getElementById('eyeClosed');

const confirmPasswordInput = document.getElementById('confirmPassword');
const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
const eyeOpen2 = document.getElementById('eyeOpen2');
const eyeClosed2 = document.getElementById('eyeClosed2');

const signupForm = document.getElementById('signupForm');
const formError = document.getElementById('formError');
const submitButton = signupForm.querySelector('button[type="submit"]');

const makeToggle = (input, toggleButton, eyeShow, eyeHide) => {
  toggleButton.addEventListener('click', () => {
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    eyeShow.hidden = isHidden;
    eyeHide.hidden = !isHidden;
    toggleButton.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  });
};

makeToggle(passwordInput, togglePassword, eyeOpen, eyeClosed);
makeToggle(confirmPasswordInput, toggleConfirmPassword, eyeOpen2, eyeClosed2);

const showError = (message) => {
  formError.textContent = message;
  formError.hidden = false;
};

signupForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = document.getElementById('fullname').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  const agreed = document.getElementById('agreeBox').checked;

  formError.hidden = true;

  if (!name || !email) {
    showError('Please enter your full name and email address.');
    return;
  }
  if (password.length < 6) {
    showError('Password must be at least 6 characters long.');
    return;
  }
  if (password !== confirmPassword) {
    showError('Passwords do not match. Please try again.');
    return;
  }
  if (!agreed) {
    showError('Please agree to the Terms and Privacy Policy.');
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Creating account…';

  try {
    const session = await api('/api/auth/signup', {
      method: 'POST',
      body: { name, email, password },
    });
    saveSession(session);
    window.location.href = 'index.html';
  } catch (error) {
    showError(error.message);
    submitButton.disabled = false;
    submitButton.textContent = 'Create Account';
  }
});
