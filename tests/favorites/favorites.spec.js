import { test, expect } from '../../fixtures/lab.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { uniqueTitle } from '../../helpers/testData.js';

test.describe('Часть 2. Избранное гостя', () => {
  test('Первое открытие избранного показывает пустой список', async ({ page }) => {
    const favorites = new FavoritesPage(page);

    await favorites.openFavorites();

    await expect(favorites.heading, 'Ожидался заголовок «Избранное»').toBeVisible();
    await expect(favorites.emptyMessage, 'Ожидалось «В избранном пока пусто»').toBeVisible();
    await expect(favorites.cards, 'Карточек в избранном быть не должно').toHaveCount(0);
  });

  test('Сердечко в каталоге добавляет карточку с тем же названием и ID', async ({ page, seedAd }) => {
    const ad = await seedAd();
    const catalog = new CatalogPage(page);
    await catalog.openCatalog();
    await catalog.search(ad.title);

    const heart = catalog.favoriteButton(ad.title);
    await heart.click();
    await expect(heart, 'Сердечко в каталоге должно стать выбранным').toHaveAttribute('aria-pressed', 'true');

    const favorites = new FavoritesPage(page);
    await favorites.openFavorites();

    await expect(favorites.card(ad.title), `В избранном ожидалась карточка «${ad.title}»`).toBeVisible();
    await expect(
      favorites.cardLinkById(ad.id),
      `В избранном ожидалась карточка с ID ${ad.id}`
    ).toBeVisible();
  });

  test('Избранное сохраняется после обновления страницы', async ({ page, seedAd }) => {
    const ad = await seedAd();
    const catalog = new CatalogPage(page);
    await catalog.openCatalog();
    await catalog.search(ad.title);
    await catalog.favoriteButton(ad.title).click();

    const favorites = new FavoritesPage(page);
    await favorites.openFavorites();
    await expect(favorites.card(ad.title), 'Карточка должна быть в избранном до обновления').toBeVisible();


    await expect(favorites.card(ad.title), 'После обновления карточка должна остаться в избранном').toBeVisible();
    await expect(
      favorites.favoriteButton(ad.title),
      'После обновления сердечко должно оставаться выбранным'
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('Сердечко в избранном удаляет карточку и снимает выбор в каталоге', async ({ page, seedAd }) => {
    const ad = await seedAd();
    const catalog = new CatalogPage(page);
    await catalog.openCatalog();
    await catalog.search(ad.title);
    await catalog.favoriteButton(ad.title).click();

    const favorites = new FavoritesPage(page);
    await favorites.openFavorites();
    await expect(favorites.card(ad.title), 'Карточка должна быть в избранном перед удалением').toBeVisible();

    await favorites.favoriteButton(ad.title).click();

    await expect(favorites.card(ad.title), 'Карточка должна исчезнуть из избранного').toHaveCount(0);
    await expect(favorites.emptyMessage, 'Список избранного должен стать пустым').toBeVisible();

    await catalog.openCatalog();
    await catalog.search(ad.title);
    await expect(
      catalog.favoriteButton(ad.title),
      'В каталоге сердечко у объявления не должно быть выбрано'
    ).not.toHaveAttribute('aria-pressed', 'true');
  });

  test('Поиск в избранном без совпадений пуст, после очистки обе карточки видны', async ({ page, seedAd }) => {
    const first = await seedAd({ title: uniqueTitle('Лаб избранное А') });
    const second = await seedAd({ title: uniqueTitle('Лаб избранное Б') });
    const catalog = new CatalogPage(page);

    for (const ad of [first, second]) {
      await catalog.openCatalog();
      await catalog.search(ad.title);
      await catalog.favoriteButton(ad.title).click();
      await expect(catalog.favoriteButton(ad.title), `Сердечко «${ad.title}» должно быть выбрано`).toHaveAttribute('aria-pressed', 'true');
    }

    const favorites = new FavoritesPage(page);
    await favorites.openFavorites();
    await expect(favorites.card(first.title)).toBeVisible();
    await expect(favorites.card(second.title)).toBeVisible();

    const missingWord = `нетслова${Date.now()}`;
    await favorites.search(missingWord);

    await expect(favorites.emptyMessage, `По слову «${missingWord}» ожидалось «В избранном пока пусто»`).toBeVisible();
    await expect(favorites.cards, 'По несуществующему слову карточек быть не должно').toHaveCount(0);

    await favorites.search('');

    for (const ad of [first, second]) {
      await expect(favorites.card(ad.title), `После очистки поиска должна быть видна «${ad.title}»`).toBeVisible();
      await expect(favorites.favoriteButton(ad.title), `Сердечко «${ad.title}» должно быть выбрано`).toHaveAttribute('aria-pressed', 'true');
    }
  });
});
