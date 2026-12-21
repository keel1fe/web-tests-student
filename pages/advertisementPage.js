import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.getByRole('heading', { level: 1 });
    this.description = page.locator('main p').first();
    this.price = page.getByText(/^\d[\d\s\u00a0]*₽$/);
    this.quantity = page.getByText(/^В наличии \d+ шт\.$/);
    this.photo = page.getByRole('img', { name: /- фото \d+$/ });
  }
}
