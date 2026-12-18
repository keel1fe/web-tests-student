import { test, expect } from '../../fixtures/advertisement.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('первое открытие избранного показывает пустой список', async ({ page }) => {
  const favorites = new FavoritesPage(page);
  const mainPage = new MainPage(page);
  await favorites.open();

  await expect(mainPage.loginButton).toBeVisible();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('гость добавляет объявление в избранное из каталога', async ({ page, advertisements }) => {
  const advertisement = await advertisements.create();
  const mainPage = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await mainPage.open();
  await expect(mainPage.loginButton).toBeVisible();
  await mainPage.search(advertisement.title);
  const card = mainPage.card(advertisement.id);
  await expect(card.title).toHaveText(advertisement.title);
  await card.toggleFavorite();
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  await mainPage.openFavorites();

  await expect(favorites.heading).toBeVisible();
  const saved = favorites.card(advertisement.id);
  await expect(saved.title).toHaveText(advertisement.title);
  await expect(saved.link).toHaveAttribute('href', `/advertisements/${advertisement.id}`);
  await expect(saved.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('избранное гостя сохраняется после обновления страницы', async ({ page, advertisements }) => {
  const advertisement = await advertisements.create();
  const mainPage = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await mainPage.open();
  await expect(mainPage.loginButton).toBeVisible();
  await mainPage.search(advertisement.title);
  const card = mainPage.card(advertisement.id);
  await card.toggleFavorite();
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  await mainPage.openFavorites();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.card(advertisement.id).title).toHaveText(advertisement.title);
  await favorites.reload();

  const saved = favorites.card(advertisement.id);
  await expect(favorites.heading).toBeVisible();
  await expect(saved.title).toHaveText(advertisement.title);
  await expect(saved.link).toHaveAttribute('href', `/advertisements/${advertisement.id}`);
  await expect(saved.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('гость удаляет объявление из избранного сердечком', async ({ page, advertisements }) => {
  const advertisement = await advertisements.create();
  const mainPage = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await mainPage.open();
  await expect(mainPage.loginButton).toBeVisible();
  await mainPage.search(advertisement.title);
  const card = mainPage.card(advertisement.id);
  await card.toggleFavorite();
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  await mainPage.openFavorites();
  await expect(favorites.heading).toBeVisible();
  const saved = favorites.card(advertisement.id);
  await expect(saved.title).toHaveText(advertisement.title);
  await saved.toggleFavorite();

  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await mainPage.open();
  await mainPage.search(advertisement.title);
  await expect(card.title).toHaveText(advertisement.title);
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'false');
});

test('поиск без совпадений скрывает избранное и очистка возвращает обе карточки', async ({ page, advertisements }) => {
  const first = await advertisements.create();
  const second = await advertisements.create();
  const mainPage = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await mainPage.open();
  await expect(mainPage.loginButton).toBeVisible();
  for (const advertisement of [first, second]) {
    await mainPage.search(advertisement.title);
    const card = mainPage.card(advertisement.id);
    await card.toggleFavorite();
    await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  }
  await mainPage.openFavorites();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.cards).toHaveCount(2);
  await favorites.search('Несуществующее объявление');

  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await favorites.search('');
  await expect(favorites.cards).toHaveCount(2);
  for (const advertisement of [first, second]) {
    const saved = favorites.card(advertisement.id);
    await expect(saved.title).toHaveText(advertisement.title);
    await expect(saved.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  }
});
