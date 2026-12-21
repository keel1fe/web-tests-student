import { BasePage } from './basePage.js';
import { cardByTitle, favoriteButtonOf, CARD_MARKER } from './components/adCard.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Избранное', exact: true });
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');    this.cards = page.locator(CARD_MARKER);
    
  }

    async search(text) {
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }

  async reload() {
    await this.page.reload();
  }

  async openFavorites() {
    await this.open('/favorites');
  }

  card(title) {
    return cardByTitle(this.page, title);
  }

  favoriteButton(title) {
    return favoriteButtonOf(this.card(title));
  }

  // Ссылка на карточку, у которой в адресе есть ID объявления.
  cardLinkById(id) {
    return this.page.locator(`a[href*="${id}"]`).first();
  }
}