import { test, expect } from '../../fixtures/lab.fixture.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';

const photo = 'assets/test-photo.png';
const uniqueTitle = () => `QA e2e ${Date.now()} ${Math.random().toString(16).slice(2, 7)}`;
const validData = () => ({
  title: uniqueTitle(),
  description: 'Тестовое объявление для проверки пользовательского сценария.',
  price: 1500,
  quantity: 3,
});

test('Диагностика публикации объявления', async ({ authedPage }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const main = new MainPage(authedPage);
  const data = validData();

  // Отслеживаем закрытие страницы
  authedPage.on('close', () => {
    console.log('ОШИБКА: страница закрылась');
  });

  // Записываем ответы API, связанные с объявлениями
  authedPage.on('response', async (response) => {
    if (response.url().includes('/api/v1/advertisement')) {
      console.log('API URL:', response.url());
      console.log('API STATUS:', response.status());

      try {
        console.log('API BODY:', await response.text());
      } catch (error) {
        console.log('Не удалось прочитать ответ:', error.message);
      }
    }
  });

  // Открываем форму
  await form.open();

console.log(
  'HTML блока фотографий:',
  await authedPage.locator('[data-marker="photo-input"]').evaluate(
    el => el.parentElement?.parentElement?.outerHTML
  )
);

console.log(
  'Абсолютный путь к фото:',
  photo
);

  // Заполняем форму
  await form.fillValid(data, photo);

  

  // Проверяем заполнение полей до отправки
  console.log('Название:', await form.titleInput.inputValue());
  console.log('Описание:', await form.descriptionInput.inputValue());
  console.log('Цена:', await form.priceInput.inputValue());
  console.log('Файл:', await form.photoInput.evaluate(
    element => element.files?.[0]?.name
  ));

  // Публикуем
  await form.publish();

  // Проверяем, что осталось на странице
  console.log('URL после публикации:', authedPage.url());

  console.log(
    'Текст страницы после публикации:',
    (await authedPage.locator('body').innerText()).slice(0, 4000)
  );

  // Проверяем переход в «Мои объявления»
  await expect(main.myAdvertisementsLink).toBeVisible();
  await main.openMyAdvertisements();

  console.log('URL моих объявлений:', authedPage.url());

  console.log(
    'Текст раздела моих объявлений:',
    (await authedPage.locator('body').innerText()).slice(0, 5000)
  );
});


test('Пустая форма не публикуется и показывает обязательные поля', async ({ authedPage }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();
  await form.publish();

  await expect(form.titleInput).toBeVisible();
  await expect(authedPage.getByText('Введите название объявления', { exact: true })).toBeVisible();
  await expect(authedPage.getByText('Добавьте описание', { exact: true })).toBeVisible();
  await expect(authedPage.getByText('Загрузите хотя бы одну фотографию', { exact: true })).toBeVisible();
});

test('Цена выше 1 000 000 ₽ не принимается', async ({ authedPage }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const data = validData();
  await form.open();
  await form.fillValid({ ...data, price: 1000001 }, photo);
  await form.publish();

  await expect(authedPage.getByText('Цена не должна превышать 1 000 000 ₽', { exact: true })).toBeVisible();
  await expect(form.priceInput).toHaveValue('1000001');
});

test('Количество выше 100 не принимается', async ({ authedPage }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const data = validData();
  await form.open();
  await form.fillValid(data, photo);
  await form.quantityToggle.click();
  await form.quantityInput.fill('101');
  await form.publish();

  await expect(authedPage.getByText('Количество не должно превышать 100', { exact: true })).toBeVisible();
  await expect(form.quantityInput).toHaveValue('101');
});

test('Гость перенаправляется на вход при открытии создания объявления', async ({ page }) => {
  await page.goto('/advertisements/create');
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.getByRole('heading', { name: 'Вход в аккаунт' })).toBeVisible();
});
