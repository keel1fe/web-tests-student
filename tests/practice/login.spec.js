import { test, expect } from '../../fixtures/auth.fixture.js';
<<<<<<< HEAD
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Arrange
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await mainPage.open();
  await mainPage.openLogin();

  // Act
  await loginPopup.submit();

  // Assert
  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API показывает email учебного аккаунта в профиле', async ({ authedPage }) => {
  // Arrange
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const expectedEmail = loadCredentials().email;

  // Act
  await mainPage.openProfile();

  // Assert
  await expect(profilePage.email).toBeVisible();
  await expect(profilePage.email).toHaveText(expectedEmail);
});
=======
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
>>>>>>> ac7002410c570b231f642e6c366cbb9c3b0fcc13
