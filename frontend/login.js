const passwordInput = document.getElementById('password');
const toggleButton = document.getElementById('togglePassword');
const eyeOpen = document.getElementById('eyeOpen');
const eyeClosed = document.getElementById('eyeClosed');
const loginForm = document.getElementById('loginForm');

toggleButton.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  eyeOpen.hidden = isHidden;
  eyeClosed.hidden = !isHidden;
  toggleButton.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
});

// Opening the login page means the user is signed out.
localStorage.removeItem('litlens-auth');

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  localStorage.setItem('litlens-auth', '1');
  window.location.href = 'index.html';
});
