import { existsSync } from 'node:fs';
<<<<<<< HEAD
import { fileURLToPath } from 'node:url';

const envFile = fileURLToPath(new URL('../.env', import.meta.url));

if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';

// Читает учебный аккаунт при подготовке авторизованного теста.
=======

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export const baseURL = process.env.baseURL || 'https://testboard.avito.com';

>>>>>>> ac7002410c570b231f642e6c366cbb9c3b0fcc13
export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;

  if (!email || !password) {
<<<<<<< HEAD
    throw new Error('Укажите E2E_USER_EMAIL и E2E_USER_PASSWORD в локальном .env');
  }

  return { email, password };
}
=======
    throw new Error(
      'Не заданы E2E_USER_EMAIL / E2E_USER_PASSWORD. Скопируйте .env.example в .env и заполните.'
    );
  }
  return { email, password };
}
>>>>>>> ac7002410c570b231f642e6c366cbb9c3b0fcc13
