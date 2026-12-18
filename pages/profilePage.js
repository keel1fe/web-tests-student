import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
<<<<<<< HEAD
    this.email = page.getByText('Email:', { exact: true })
      .locator('..').locator('span').last();
  }
}
=======

    this.profileHeading = page.getByRole('heading', {
      name: 'Профиль и настройки',
    });
  }

  email(email) {
    return this.page.locator('main').getByText(email, {
      exact: true,
    });
  }
}
>>>>>>> ac7002410c570b231f642e6c366cbb9c3b0fcc13
