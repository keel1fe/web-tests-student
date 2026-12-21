import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';

export const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'Не заданы E2E_USER_EMAIL / E2E_USER_PASSWORD. Скопируйте .env.example в .env и заполните.'
    );
  }
  return { email, password };
}