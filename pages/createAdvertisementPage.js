import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.title = this.form.locator('[data-marker="title-input"]');
    this.description = this.form.locator('[data-marker="description-input"]');
    this.price = this.form.locator('[data-marker="price-input"]');
    this.quantityToggle = this.form.locator('[data-marker="quantity-toggle"]');
    this.quantity = this.form.locator('[data-marker="quantity-input"]');
    this.photoInput = this.form.locator('[data-marker="photo-input"]');
    this.photoPreview = this.form.locator('[data-marker="photo-gallery"] img').first();
    this.titleError = this.form.locator('[data-marker="title-error"]');
    this.descriptionError = this.form.locator('[data-marker="description-error"]');
    this.photoError = this.form.locator('[data-marker="photo-error"]');
    this.priceError = this.form.locator('[data-marker="price-error"]');
    this.quantityError = this.form.locator('[data-marker="quantity-error"]');
    this.submitButton = this.form.locator('[data-marker="submit-button"]');
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fill(data) {
    await this.title.fill(data.title);
    await this.description.fill(data.description);
    await this.price.fill(data.price);
    await this.quantityToggle.click();
    await this.quantity.fill(data.quantity);
    await this.photoInput.setInputFiles(data.photo);
    await this.photoPreview.waitFor({ state: 'visible' });
  }

  async publish() {
    await this.submitButton.click();
  }
}
