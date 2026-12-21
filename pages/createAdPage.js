import { BasePage } from './basePage.js';
import { isCreateAdRequest } from '../helpers/network.js';

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = page.locator('[data-marker="title-input"]');
    this.descriptionInput = page.locator('[data-marker="description-input"]');
    this.priceInput = page.locator('[data-marker="price-input"]');
    this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = page.locator('[data-marker="quantity-section"] input');
    this.photoInput = page.locator('[data-marker="photo-input"]');
    this.submitButton = page.locator('[data-marker="submit-button"]');

    this.titleError = page.getByText('Введите название объявления', { exact: true });
    this.descriptionError = page.getByText('Добавьте описание', { exact: true });
    this.photoError = page.getByText('Загрузите хотя бы одну фотографию', { exact: true });
    this.priceError = page.locator('[data-marker="price-error"]');
    this.quantityError = page.getByText('Количество не должно превышать 100', { exact: true });
  }

  async openForm() {
    await this.open('/advertisements/create');
  }

  // Переключатель — кнопка: включаем, только если поле количества ещё скрыто.
  async enableQuantity() {
    if (!(await this.quantityInput.isVisible())) {
      await this.quantityToggle.click();
    }
  }

  async fill({ title, description, price, quantity, photo }) {
    if (title !== undefined) await this.titleInput.fill(title);
    if (description !== undefined) await this.descriptionInput.fill(description);
    if (price !== undefined) await this.priceInput.fill(String(price));
    if (quantity !== undefined) {
      await this.enableQuantity();
      await this.quantityInput.fill(String(quantity));
    }
    if (photo !== undefined) await this.photoInput.setInputFiles(photo);
  }

  async submit() {
    await this.submitButton.click();
  }

  // Публикует объявление и возвращает его ID из ответа сервера (сохраняется сразу).
  async publish(data) {
    await this.fill(data);
    const responsePromise = this.page.waitForResponse(isCreateAdRequest);
    await this.submit();
    const response = await responsePromise;
    if (response.status() !== 201) {
      throw new Error(`Публикация: ожидался статус 201, получен ${response.status()}: ${await response.text()}`);
    }
    const body = await response.json();
    return body.id;
  }

  // Значения полей, как их видит пользователь в форме.
  async values() {
    return {
      title: await this.titleInput.inputValue(),
      description: await this.descriptionInput.inputValue(),
      price: await this.priceInput.inputValue(),
      quantity: (await this.quantityInput.isVisible()) ? await this.quantityInput.inputValue() : null,
    };
  }
}