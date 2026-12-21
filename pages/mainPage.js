import { BasePage } from './basePage.js';
import { AdvertisementCard } from './advertisementCard.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.createButton = page.locator('[data-marker="create-ad-button-desktop"]');
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
    this.favoritesLink = page.locator('[data-marker="favorites-link-guest"], [data-marker="favorites-link"]');
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('main [data-marker="advertisement-card"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }

  async openCreateAdvertisement() {
    await this.createButton.click();
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }

  async openFavorites() {
    await this.favoritesLink.click();
    await this.page.waitForURL('**/favorites');
  }

  async search(title) {
    await this.searchInput.fill(title);
  }

  card(id) {
    return new AdvertisementCard(this.page, id);
  }
}
