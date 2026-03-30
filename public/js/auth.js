const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const authMessage = document.getElementById('authMessage');
const showLoginBtn = document.getElementById('showLoginBtn');
const showRegisterBtn = document.getElementById('showRegisterBtn');
const detailsPanel = document.getElementById('detailsPanel');
const authPanel = document.getElementById('authPanel');

let authPanelRevealed = false;
const AUTH_REVEAL_DELAY_MS = 250;

const revealAuthPanel = () => {
  if (authPanelRevealed) {
    return;
  }

  authPanelRevealed = true;

  detailsPanel.classList.add('opacity-0', 'pointer-events-none');

  setTimeout(() => {
    requestAnimationFrame(() => {
      authPanel.classList.remove('max-h-0', 'opacity-0', 'translate-y-4', 'scale-95', 'blur-sm', 'pointer-events-none');
      authPanel.classList.add('max-h-[640px]', 'opacity-100', 'translate-y-0', 'scale-100', 'blur-0', 'pointer-events-auto');
    });
  }, AUTH_REVEAL_DELAY_MS);
};

const updateTabStyles = (showRegister) => {
  revealAuthPanel();

  if (showRegister) {
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    showRegisterBtn.className = 'rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white';
    showLoginBtn.className = 'rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300';
  } else {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    showLoginBtn.className = 'rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white';
    showRegisterBtn.className = 'rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300';
  }
};

showLoginBtn.addEventListener('click', () => updateTabStyles(false));
showRegisterBtn.addEventListener('click', () => updateTabStyles(true));

const redirectIfAuthenticated = async () => {
  const token = getToken();
  if (!token) return;

  try {
    await apiRequest('/auth/me');
    window.location.href = '/dashboard';
  } catch (_error) {
    clearToken();
  }
};

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  authMessage.textContent = 'Logging in...';

  try {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const payload = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    setToken(payload.token);
    authMessage.textContent = 'Login successful. Redirecting...';
    window.location.href = '/dashboard';
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  authMessage.textContent = 'Creating account...';

  try {
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const role = document.getElementById('registerRole').value;

    const payload = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });

    setToken(payload.token);
    authMessage.textContent = 'Registration successful. Redirecting...';
    window.location.href = '/dashboard';
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

redirectIfAuthenticated();
