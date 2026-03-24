import { expect, Page } from '@playwright/test';
import { Header } from '../pages/Header';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { RegisterPage } from '../pages/RegisterPage';

export type UserData = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export function createUniqueUser(): UserData {
  const unique = Date.now().toString();
  return {
    firstName: 'Auto',
    lastName: 'User',
    email: `auto.user.${unique}@mailinator.com`,
    password: 'Test@12345'
  };
}

export async function registerNewUser(page: Page, user = createUniqueUser(), subscribeNewsletter = true) {
  const registerPage = new RegisterPage(page);
  await registerPage.open();
  await registerPage.register({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    password: user.password,
    subscribeNewsletter,
    company: 'Demo Company',
    gender: 'male'
  });

  await expect(registerPage.registrationResult).toContainText('Your registration completed');
  return user;
}

export async function loginAsUser(page: Page, user: UserData) {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(user.email, user.password);
  await expect(page.getByRole('link', { name: 'Log out' })).toBeVisible();
}

export async function logoutIfVisible(page: Page) {
  const header = new Header(page);
  if (await header.logoutLink.isVisible()) {
    await header.logout();
  }
}

export async function addBuildYourOwnComputerToCart(page: Page, quantity = '1') {
  await page.goto('/build-your-own-computer');
  const pdp = new ProductDetailsPage(page);
  const cartQty = page.locator('.cart-qty');
  await pdp.selectDropdownOption('Processor', '2.5 GHz Intel Pentium Dual-Core E2200 [+$15.00]');
  await pdp.selectDropdownOption('RAM', '8GB [+$60.00]');
  await pdp.selectRadioOption('400 GB [+$100.00]');
  await pdp.checkCheckboxOption('Microsoft Office [+$50.00]');
  await pdp.setQuantity(quantity);
  await pdp.addToCart();
  await expect(cartQty).not.toHaveText('(0)');
}

export async function addBuildYourOwnComputerToWishlist(page: Page, quantity = '1') {
  await page.goto('/build-your-own-computer');
  const pdp = new ProductDetailsPage(page);
  const wishlistQty = page.locator('.wishlist-qty');
  await pdp.selectDropdownOption('Processor', '2.5 GHz Intel Pentium Dual-Core E2200 [+$15.00]');
  await pdp.selectDropdownOption('RAM', '8GB [+$60.00]');
  await pdp.selectRadioOption('400 GB [+$100.00]');
  await pdp.setQuantity(quantity);
  await pdp.addToWishlist();
  await expect(wishlistQty).not.toHaveText('(0)');
}
