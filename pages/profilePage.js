import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);

    this.profileHeading = page.getByRole('heading', {
      name: 'Профиль и настройки',
    });
  }

  email(email) {
    return this.page.locator('main').getByText(email, {
      exact: true,
    });
  }

  async openMyAdvertisements() {
    await this.myAdsLink.click();
  }
}