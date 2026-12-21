// Запросы к API Testboard для подготовки и очистки данных (спецификация Swagger, basePath /api/v1).
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { photoPath } from '../configs/environment.js';

const API = '/api/v1';

function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

export async function createAdvertisementApi(request, token, data) {
  const res = await request.post(`${API}/advertisement`, {
    headers: authHeader(token),
    multipart: {
      title: data.title,
      description: data.description,
      price: String(data.price),
      quantity: String(data.quantity),
      photos: {
        name: basename(photoPath),
        mimeType: 'image/png',
        buffer: readFileSync(photoPath),
      },
    },
  });
  if (res.status() !== 201) {
    throw new Error(`Создание объявления через API: ожидался статус 201, получен ${res.status()}: ${await res.text()}`);
  }
  return res.json();
}

// Возвращает null, если объявления уже нет.
export async function getAdvertisementApi(request, id) {
  const res = await request.get(`${API}/advertisement`, { params: { id } });
  if (res.status() === 404) return null;
  if (!res.ok()) {
    throw new Error(`Получение объявления ${id}: статус ${res.status()}`);
  }
  return res.json();
}

export async function deleteAdvertisementApi(request, token, id) {
  const res = await request.delete(`${API}/advertisement`, {
    params: { id },
    headers: authHeader(token),
  });
  if (res.status() !== 204 && res.status() !== 200) {
    throw new Error(`Удаление объявления ${id}: статус ${res.status()}`);
  }
}