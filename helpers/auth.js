import { baseURL } from '../configs/environment.js';

// Получает сессию учебного аккаунта через API.
export async function login(request, credentials) {
  const res = await request.post('/api/v1/auth/login', {
    data: credentials,
  });

  if (!res.ok()) {
    throw new Error('Ошибка входа: ' + res.status());
  }

  return res.json();
}

// Записывает сессию до загрузки приложения и открывает главную страницу.
export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ origin, user, token }) => {
    if (window.location.origin !== origin) {
      return;
    }

    localStorage.setItem('auth-storage', JSON.stringify({
      state: { user, token },
      version: 0,
    }));
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }, {
    origin: new URL(baseURL).origin,
    user: auth.user,
    token: auth.token,
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
