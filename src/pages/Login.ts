/* ==========================================================================
   Halaman Login - Pecel Lele Arshaka
   ========================================================================== */

export function createLoginPage(onLoginSuccess: () => void): HTMLElement {
  const el = document.createElement('div');
  el.className = 'login-page';
  el.style.minHeight = '100dvh';
  el.style.height = '100vh';
  el.style.width = '100%';
  el.style.background = 'var(--color-bg-primary)';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.padding = 'var(--space-4)';
  el.style.boxSizing = 'border-box';

  el.innerHTML = `
    <div class="login-card glass-panel">
      <div class="login-card-header">
        <div class="login-card-logo">🍗</div>
        <div class="login-card-brand">PECEL LELE ARSHAKA</div>
      </div>
      <div class="login-card-body">
        <div class="login-card-welcome">
          <h2 class="login-card-title">Selamat Datang</h2>
          <p class="login-card-subtitle">Silakan masuk untuk melanjutkan.</p>
        </div>
        <form class="login-form" id="login-form" novalidate>
          <div class="form-group">
            <label class="form-label" for="login-username">Username atau Email</label>
            <input
              type="text"
              id="login-username"
              class="form-input"
              placeholder="Masukkan username atau email"
              autocomplete="username"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="login-password">Password</label>
            <div class="login-password-wrapper">
              <input
                type="password"
                id="login-password"
                class="form-input"
                placeholder="Masukkan password"
                autocomplete="current-password"
                required
              />
              <button type="button" class="login-toggle-password" id="login-toggle-password" aria-label="Tampilkan password">👁️</button>
            </div>
          </div>
          <div class="login-error" id="login-error" style="display: none;"></div>
          <button type="submit" class="login-submit-btn btn btn-primary" id="login-submit-btn">
            Masuk
          </button>
        </form>
        <div style="margin-top: var(--space-4); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--font-size-xs); color: var(--color-text-secondary); line-height: 1.7;">
          <strong style="color: var(--color-text-primary);">Akun demo (lokal):</strong><br>
          Admin — username <strong>admin</strong>, password <strong>admin</strong><br>
          Kasir — username <strong>kasir</strong>, password <strong>kasir</strong>
        </div>
      </div>
    </div>
  `;

  const form = el.querySelector('#login-form') as HTMLFormElement;
  const usernameInput = el.querySelector('#login-username') as HTMLInputElement;
  const passwordInput = el.querySelector('#login-password') as HTMLInputElement;
  const toggleBtn = el.querySelector('#login-toggle-password') as HTMLButtonElement;
  const errorDiv = el.querySelector('#login-error') as HTMLElement;
  const submitBtn = el.querySelector('#login-submit-btn') as HTMLButtonElement;

  toggleBtn.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      toggleBtn.textContent = '🙈';
    } else {
      passwordInput.type = 'password';
      toggleBtn.textContent = '👁️';
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorDiv.style.display = 'none';
    errorDiv.textContent = '';

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
      errorDiv.textContent = 'Username/email dan password harus diisi.';
      errorDiv.style.display = 'block';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Memproses...';

    setTimeout(() => {
      const users = [
        { username: 'admin', password: 'admin', role: 'admin' as const, name: 'Administrator' },
        { username: 'kasir', password: 'kasir', role: 'kasir' as const, name: 'Kasir' },
        { username: 'operator', password: 'operator', role: 'kasir' as const, name: 'Operator Kasir' },
      ];

      // Username harus cocok persis dengan akunnya (tidak boleh tertukar
      // antar-akun hanya karena password-nya cocok dengan akun lain).
      const normalizedUsername = username.toLowerCase();
      const found = users.find(
        (u) => u.username === normalizedUsername && u.password === password
      );

      if (found) {
        try {
          localStorage.setItem(
            'arskaka_session',
            JSON.stringify({
              user: found.username,
              name: found.name,
              role: found.role,
              loginAt: new Date().toISOString(),
            })
          );
        } catch (err) {
          // ignore
        }
        submitBtn.disabled = false;
        submitBtn.textContent = 'Masuk';
        onLoginSuccess();
      } else {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Masuk';
        errorDiv.textContent = 'Username/email atau password salah.';
        errorDiv.style.display = 'block';
      }
    }, 400);
  });

  return el;
}
