import { test, expect } from '../../fixtures/advertisement.fixture.js';
import { isAdvertisementCreation } from '../../helpers/advertisements.js';
import { MainPage } from '../../pages/mainPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { LoginPage } from '../../pages/loginPage.js';

test('публикация объявления через форму, поиск и просмотр карточки', async ({ authedPage, advertisements }) => {
  const mainPage = new MainPage(authedPage);
  const form = new CreateAdvertisementPage(authedPage);
  const detail = new AdvertisementPage(authedPage);
  const myAdvertisements = new MyAdvertisementsPage(authedPage);
  const data = advertisements.data;

  await mainPage.openCreateAdvertisement();
  await form.fill(data);
  const responsePromise = authedPage.waitForResponse((response) => isAdvertisementCreation(response.request()));
  await form.publish();
  const response = await responsePromise;
  const created = await response.json();
  expect(response.status(), 'Публикация через UI должна создать объявление').toBe(201);
  expect(created.id, 'Ответ публикации должен содержать ID').toBeTruthy();

  await mainPage.openProfile();
  await mainPage.openMyAdvertisements();
  await expect(myAdvertisements.heading).toBeVisible();
  await expect(myAdvertisements.advertisementTitle(data.title)).toHaveText(data.title);

  await mainPage.open();
  await mainPage.search(data.title);
  await expect(mainPage.cards).toHaveCount(1);
  const card = mainPage.card(created.id);
  await expect(card.title).toHaveText(data.title);
  await card.open();

  await expect(detail.title).toHaveText(data.title);
  await expect(detail.description).toHaveText(data.description);
  await expect(detail.price).toHaveText(`${Number(data.price).toLocaleString('ru-RU')} ₽`);
  await expect(detail.quantity).toHaveText(`В наличии ${data.quantity} шт.`);
  await expect(detail.photo).toBeVisible();
  await expect.poll(() => detail.photo.evaluate((image) => image.naturalWidth), {
    message: 'Фотография объявления должна загрузиться',
  }).toBeGreaterThan(0);
});

test('пустая форма объявления показывает три обязательные ошибки', async ({ authedPage }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();
  await form.publish();

  await expect(form.form).toBeVisible();
  await expect(form.titleError).toHaveText('Введите название объявления');
  await expect(form.descriptionError).toHaveText('Добавьте описание');
  await expect(form.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
});

test('цена выше максимума блокирует публикацию и сохраняет форму', async ({ authedPage, advertisements }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const data = { ...advertisements.data, price: '1000001' };
  await form.open();
  await form.fill(data);
  await form.publish();

  await expect(form.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expect(form.form).toBeVisible();
  await expect(form.title).toHaveValue(data.title);
  await expect(form.description).toHaveValue(data.description);
  await expect(form.price).toHaveValue(data.price);
  await expect(form.quantity).toHaveValue(data.quantity);
  await expect(form.photoPreview).toBeVisible();
  expect(advertisements.creationRequests, 'При невалидной цене POST создания должен отсутствовать').toHaveLength(0);
});

test('количество выше максимума блокирует публикацию и сохраняет форму', async ({ authedPage, advertisements }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const data = { ...advertisements.data, quantity: '101' };
  await form.open();
  await form.fill(data);
  await form.publish();

  await expect(form.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(form.form).toBeVisible();
  await expect(form.title).toHaveValue(data.title);
  await expect(form.description).toHaveValue(data.description);
  await expect(form.price).toHaveValue(data.price);
  await expect(form.quantity).toHaveValue(data.quantity);
  await expect(form.photoPreview).toBeVisible();
  expect(advertisements.creationRequests, 'При невалидном количестве POST создания должен отсутствовать').toHaveLength(0);
});

test('гость перенаправляется на вход при открытии создания объявления', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  const loginPage = new LoginPage(page);
  await form.open();

  await expect(page).toHaveURL(/\/auth\/login(?:\?.*)?$/);
  await expect(loginPage.heading).toBeVisible();
  await expect(loginPage.heading).toHaveText('Вход в аккаунт');
});
