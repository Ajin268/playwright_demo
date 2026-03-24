import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class Header extends BasePage {
  readonly logo: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly registerLink: Locator;
  readonly loginLink: Locator;
  readonly logoutLink: Locator;
  readonly wishlistLink: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.logo = page.locator('.header-logo a');
    this.searchInput = page.locator('#small-searchterms');
    this.searchButton = page.locator('form[action="/search"] button[type="submit"]');
    this.registerLink = page.getByRole('link', { name: 'Register' });
    this.loginLink = page.getByRole('link', { name: 'Log in' });
    this.logoutLink = page.getByRole('link', { name: 'Log out' });
    this.wishlistLink = page.locator('.wishlist-label');
    this.cartLink = page.locator('.cart-label');
  }

  async clickLogo() {
    await this.logo.click();
  }

  async goToRegister() {
    await this.registerLink.click();
  }

  async goToLogin() {
    await this.loginLink.click();
  }

  async logout() {
    await this.logoutLink.click();
  }

  async searchFor(searchText: string) {
    await this.searchInput.fill(searchText);
    await this.searchButton.click();
  }

  async openWishlist() {
    await this.wishlistLink.click();
  }

  async openCart() {
    await this.cartLink.click();
  }

  getTopMenuLink(menuName: string): Locator {
    return this.page.locator('.top-menu').getByRole('link', { name: menuName, exact: true });
  }

  async openTopMenu(menuName: string) {
    await this.getTopMenuLink(menuName).click();
  }
}