import { test, expect } from '../../fixtures/lab.fixture.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { photoPath } from '../../configs/environment.js';
import { uniqueTitle, DESCRIPTION } from '../../helpers/testData.js';
import { trackCreateRequests } from '../../helpers/network.js';

test.describe('Часть 1. Публикация объявления', () => {
  test('Опубликованное объявление видно в профиле, в поиске и в карточке', async ({ authedPage, createdAds }) => {
    const ad = {
      title: uniqueTitle('Лаб велосипед'),
      description: DESCRIPTION,
      price: 1500,
      quantity: 3,
      photo: photoPath,
    };

    const createPage = new CreateAdPage(authedPage);
    await createPage.openForm();
    const id = await createPage.publish(ad);
    createdAds.add(id);

    // Профиль → «Мои объявления»
    // Меню пользователя → «Мои объявления»
    await new MainPage(authedPage).openMyAdvertisements();
    const myAds = new MyAdvertisementsPage(authedPage);
    
    await expect(
      myAds.advertisementTitle(ad.title),
      `В «Мои объявления» ожидалось объявление «${ad.title}»`
    ).toBeVisible();

    // Каталог → поиск по полному названию
    const catalog = new CatalogPage(authedPage);
    await catalog.openCatalog();
    await catalog.search(ad.title);
    await expect(
      catalog.card(ad.title),
      `В выдаче поиска ожидалась карточка «${ad.title}»`
    ).toBeVisible();

    // Карточка из выдачи
    await catalog.openCard(ad.title);
    const card = new AdvertisementPage(authedPage);

    await expect(card.title, `Название в карточке должно быть «${ad.title}»`).toHaveText(ad.title);
    await expect(card.description, `Описание в карточке должно быть «${DESCRIPTION}»`).toHaveText(DESCRIPTION);

    const priceDigits = (await card.price.innerText()).replace(/\D/g, '');
    expect(priceDigits, `Цена в карточке должна быть 1500, показано: «${await card.price.innerText()}»`).toBe('1500');

    const quantityDigits = (await card.quantity.innerText()).replace(/\D/g, '');
    expect(quantityDigits, `Количество в карточке должно быть 3, показано: «${await card.quantity.innerText()}»`).toBe('3');

    await expect(card.photo.first(), 'В карточке объявления ожидалась фотография').toBeVisible();
  });

  test('Пустая форма остаётся открытой и показывает три ошибки', async ({ authedPage }) => {
    const createPage = new CreateAdPage(authedPage);
    await createPage.openForm();
    const requests = trackCreateRequests(authedPage);

    await createPage.submit();

    await expect(authedPage, 'Форма должна остаться на /advertisements/create').toHaveURL(/\/advertisements\/create/);
    await expect(createPage.titleError, 'Ожидалось «Введите название объявления»').toBeVisible();
    await expect(createPage.descriptionError, 'Ожидалось «Добавьте описание»').toBeVisible();
    await expect(createPage.photoError, 'Ожидалось «Загрузите хотя бы одну фотографию»').toBeVisible();
    expect(requests.count(), 'Пустая форма не должна отправлять запрос на создание').toBe(0);
    requests.stop();
  });

  test('Цена 1 000 001 ₽ показывает ошибку и не отправляет форму', async ({ authedPage }) => {
    const createPage = new CreateAdPage(authedPage);
    await createPage.openForm();
    const requests = trackCreateRequests(authedPage);
    const title = uniqueTitle('Лаб цена');

    await createPage.fill({ title, description: DESCRIPTION, price: 1000001, photo: photoPath });
    await createPage.submit();

    await expect(createPage.priceError, 'Ожидалось «Цена не должна превышать 1 000 000 ₽»').toBeVisible();

    const values = await createPage.values();
    expect(values.title, 'Название должно остаться в форме').toBe(title);
    expect(values.description, 'Описание должно остаться в форме').toBe(DESCRIPTION);
    expect(values.price.replace(/\D/g, ''), `Цена должна остаться в форме, в поле: «${values.price}»`).toBe('1000001');
    expect(requests.count(), 'Запрос на создание не должен отправляться').toBe(0);
    requests.stop();
  });

  test('Количество 101 показывает ошибку и не отправляет форму', async ({ authedPage }) => {
    const createPage = new CreateAdPage(authedPage);
    await createPage.openForm();
    const requests = trackCreateRequests(authedPage);
    const title = uniqueTitle('Лаб количество');

    await createPage.fill({
      title,
      description: DESCRIPTION,
      price: 1000,
      quantity: 101,
      photo: photoPath,
    });
    await createPage.submit();

    await expect(createPage.quantityError, 'Ожидалось «Количество не должно превышать 100»').toBeVisible();

    const values = await createPage.values();
    expect(values.title, 'Название должно остаться в форме').toBe(title);
    expect(values.quantity, `Количество должно остаться 101, в поле: «${values.quantity}»`).toBe('101');
    expect(requests.count(), 'Запрос на создание не должен отправляться').toBe(0);
    requests.stop();
  });

  test('Гость при открытии формы публикации переходит на вход', async ({ page }) => {
    await page.goto('/advertisements/create');

    await expect(page, 'Гость должен быть перенаправлен на /auth/login').toHaveURL(/\/auth\/login/);
    await expect(new LoginPage(page).heading, 'Ожидался заголовок «Вход в аккаунт»').toBeVisible();
  });
});