import { test, expect } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { loadCredentials } from '../../configs/environment.js';

// Проверка пустой формы входа
test('Пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Arrange
  const main = new MainPage(page);
  const popup = new LoginPopupPage(page);

  await main.open();
  await main.openLogin();

  // Act
  await popup.submit();

  // Assert
  await expect(popup.emailError).toHaveText(
    'Email обязателен'
  );

  await expect(popup.passwordError).toHaveText(
    'Пароль обязателен'
  );
});

test('Вход через API и проверка email в профиле', async ({ authedPage }) => {
  // Arrange
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);

  const { email } = loadCredentials();

  // Act
  await main.openProfile();

  // Assert
  await expect(profile.profileHeading).toBeVisible();
  await expect(profile.email(email)).toBeVisible();
});