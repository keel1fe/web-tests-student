import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
<<<<<<< HEAD
    this.popup = page.locator('[data-marker="login-modal"]');
    this.submitButton = this.popup.locator('[data-marker="login-submit-button"]');
    this.emailError = this.popup.locator('[data-marker="email-error"]');
    this.passwordError = this.popup.locator('[data-marker="password-error"]');
=======
    this.root = page.locator('[data-marker="login-modal-content"]');
    this.submitButton = this.root.locator('[data-marker="login-submit-button"]');
    this.emailError = this.root.locator('[data-marker="email-error"]');
    this.passwordError = this.root.locator('[data-marker="password-error"]');
    this.registerLink = this.root.locator('[data-marker="login-modal-register-link"]');
>>>>>>> ac7002410c570b231f642e6c366cbb9c3b0fcc13
  }

  async submit() {
    await this.submitButton.click();
  }
<<<<<<< HEAD
}
=======

  async openRegistration() {
    await this.registerLink.click();
  }
}
>>>>>>> ac7002410c570b231f642e6c366cbb9c3b0fcc13
