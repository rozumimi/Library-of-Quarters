// Register
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();
    const msgEl = document.getElementById('registerMsg');
    if (msgEl) msgEl.textContent = data.message || data.error;

    if (res.ok) {
      window.location.href = 'login.html'; // immediate redirect
    }
  });
}

// Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    const msgEl = document.getElementById('loginMsg');
    if (msgEl) msgEl.textContent = data.message || data.error;

    if (res.ok) {
      window.location.href = 'index.html'; // immediate redirect
    }
  });
}
