import { test as base, expect } from './auth.fixture.js';
import {
  advertisementData,
  createAdvertisement,
  deleteOwnedAdvertisement,
  isAdvertisementCreation,
} from '../helpers/advertisements.js';

export const test = base.extend({
  advertisements: async ({ page, request, apiAuth }, use) => {
    const ids = new Set();
    const creationRequests = [];
    const pending = [];

    // Сохраняет ID до выполнения проверок сценария.
    function remember(advertisement) {
      if (!advertisement.id) {
        throw new Error('Созданное объявление не содержит ID для очистки');
      }
      ids.add(advertisement.id);
      return advertisement;
    }

    // Отслеживает публикацию через UI, включая запрос перед падением теста.
    function onRequest(createdRequest) {
      if (!isAdvertisementCreation(createdRequest)) {
        return;
      }
      creationRequests.push(createdRequest);
      const saved = createdRequest.response().then(async (response) => {
        if (response?.status() === 201) {
          remember(await response.json());
        }
      });
      pending.push(saved.then(() => null, (error) => error));
    }

    page.on('request', onRequest);
    try {
      await use({
        data: advertisementData(),
        creationRequests,
        create: async () => remember(await createAdvertisement(request, apiAuth, advertisementData())),
      });
    } finally {
      page.off('request', onRequest);
      const errors = (await Promise.all(pending)).filter(Boolean);
      for (const id of ids) {
        try {
          await deleteOwnedAdvertisement(request, apiAuth, id);
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length) {
        throw new AggregateError(errors, 'Не удалось полностью очистить данные текущего теста');
      }
    }
  },
});

export { expect };
