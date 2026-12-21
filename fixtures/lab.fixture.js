import { test as authTest, expect } from './auth.fixture.js';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';
import {
  createAdvertisementApi,
  getAdvertisementApi,
  deleteAdvertisementApi,
} from '../helpers/api.js';
import { uniqueTitle, DESCRIPTION } from '../helpers/testData.js';

// Удаляет объявление только если его владелец — учебный пользователь этого прогона.
async function deleteOwnAd(request, auth, id) {
  try {
    const ad = await getAdvertisementApi(request, id);
    if (!ad) return;
    if (ad.user_id !== auth.user.id) {
      console.warn(`Очистка пропущена: объявление ${id} принадлежит другому пользователю`);
      return;
    }
    await deleteAdvertisementApi(request, auth.token, id);
  } catch (error) {
    console.warn(`Не удалось очистить объявление ${id}: ${error.message}`);
  }
}

export const test = authTest.extend({
  studentAuth: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },

  // Реестр ID объявлений теста. Выполняется и после падения теста.
  createdAds: async ({ request, studentAuth }, use) => {
    const ids = new Set();
    await use({
      add: (id) => ids.add(id),
      ids: () => [...ids],
    });
    for (const id of ids) {
      await deleteOwnAd(request, studentAuth, id);
    }
  },

  // Создаёт объявление через API от имени учебного пользователя и сразу регистрирует его на очистку.
  seedAd: async ({ request, studentAuth, createdAds }, use) => {
    await use(async (overrides = {}) => {
      const ad = await createAdvertisementApi(request, studentAuth.token, {
        title: uniqueTitle('Лаб избранное'),
        description: DESCRIPTION,
        price: 500,
        quantity: 1,
        ...overrides,
      });
      createdAds.add(ad.id);
      return ad;
    });
  },
});

export { expect };