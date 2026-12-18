import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="my-ads-title"]');
  }

  advertisementTitle(title) {
    return this.page.locator('[data-marker="my-ad-card-title"]').filter({ hasText: title });
  }
}
