import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Мои объявления' });
  }

  advertisementTitle(title) {
    return this.page.getByText(title, { exact: true });
  }
}