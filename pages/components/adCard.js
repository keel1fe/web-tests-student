// Локаторы по DOM карточки в выдаче каталога и избранного.
export const CARD_MARKER = '[data-marker="advertisement-card"]';
export const FAVORITE_BUTTON = '[data-marker="favorite-button"]';
export const CARD_TITLE = '[data-marker="ad-card-title"]';

export function cardByTitle(page, title) {
  return page.locator(CARD_MARKER).filter({
    has: page.locator(CARD_TITLE, { hasText: title }),
  });
}

export function favoriteButtonOf(card) {
  return card.locator(FAVORITE_BUTTON);
}