import { BasePage } from './basePage.js';
import { cardByTitle, favoriteButtonOf } from './components/adCard.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    
    this.searchInput = page.locator('[data-marker="search-input"]');  }

  async openCatalog() {
    await this.open('/');
  }

  async search(text) {
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }

  card(title) {
    return cardByTitle(this.page, title);
  }

  favoriteButton(title) {
    return favoriteButtonOf(this.card(title));
  }

  async openCard(title) {
    await this.card(title).getByText(title, { exact: true }).click();
  }
}