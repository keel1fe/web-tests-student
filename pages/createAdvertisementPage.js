
import { BasePage } from './basePage.js';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);

    this.titleInput = page.locator(
      'input[name="title"], input[placeholder*="Название"], input[placeholder*="название"]'
    ).first();

    this.descriptionInput = page.locator(
      'textarea[name="description"], textarea[placeholder*="Описание"], textarea[placeholder*="описание"]'
    ).first();

    this.priceInput = page.locator(
      'input[name="price"], input[placeholder*="Цена"], input[placeholder*="цена"]'
    ).first();

    this.quantityToggle = page.getByText(
      'Несколько штук в наличии',
      { exact: false }
    ).first();

    this.quantityInput = page.locator(
      'input[name="quantity"], input[placeholder*="Количество"], input[placeholder*="количество"]'
    ).first();

    this.photoInput = page.locator('[data-marker="photo-input"]');

    this.submitButton = page.getByRole('button', {
      name: /опубликовать|разместить|создать объявление/i
    }).first();
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fillValid(data, photoPath) {
    await this.titleInput.fill(data.title);
    await this.descriptionInput.fill(data.description);
    await this.priceInput.fill(String(data.price));

    const photoBuffer = await readFile(photoPath);

    await this.photoInput.setInputFiles({
      name: basename(photoPath),
      mimeType: 'image/png',
      buffer: photoBuffer,
    });

    const fileInfo = await this.photoInput.evaluate(el => ({
      name: el.files?.[0]?.name,
      count: el.files?.length,
      accept: el.accept,
    }));

    console.log('Файл после загрузки:', fileInfo);

    if (fileInfo.count !== 1) {
      throw new Error('Playwright не смог загрузить фотографию в форму объявления.');
    }
  }

  async publish() {
    await this.submitButton.click();
  }
}
