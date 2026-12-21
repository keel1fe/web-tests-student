import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const photo = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

// Готовит корректные данные с уникальным названием для одного объявления.
export function advertisementData() {
  return {
    title: `UI4 ${randomUUID()}`,
    description: 'Объявление для четвёртой лабораторной работы',
    price: '1234',
    quantity: '2',
    photo,
  };
}

// Определяет запрос публикации объявления, отправленный интерфейсом.
export function isAdvertisementCreation(request) {
  return request.method() === 'POST'
    && new URL(request.url()).pathname === '/api/v1/advertisement';
}

// Создаёт объявление через API для подготовки гостевых UI-сценариев.
export async function createAdvertisement(request, auth, data) {
  const response = await request.post('/api/v1/advertisement', {
    headers: { Authorization: `Bearer ${auth.token}` },
    multipart: {
      title: data.title,
      description: data.description,
      price: data.price,
      quantity: data.quantity,
      photos: {
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: await readFile(data.photo),
      },
    },
  });

  if (response.status() !== 201) {
    throw new Error(`Подготовка объявления: HTTP ${response.status()}, ${await response.text()}`);
  }

  return response.json();
}

// Удаляет сохранённый ID теста только после проверки владельца объявления.
export async function deleteOwnedAdvertisement(request, auth, id) {
  const response = await request.get('/api/v1/advertisement', { params: { id } });
  if (response.status() === 404) {
    return;
  }
  if (!response.ok()) {
    throw new Error(`Чтение объявления ${id} перед очисткой: HTTP ${response.status()}`);
  }

  const advertisement = await response.json();
  if (advertisement.user_id !== auth.user.id) {
    throw new Error(`Очистка ${id}: владелец отличается от учебного пользователя`);
  }

  const deleted = await request.delete('/api/v1/advertisement', {
    params: { id },
    headers: { Authorization: `Bearer ${auth.token}` },
  });
  if (deleted.status() !== 204) {
    throw new Error(`Удаление объявления ${id}: HTTP ${deleted.status()}`);
  }
}
