import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly newsTitle: Locator;
  readonly featuredProducts: Locator;
  readonly registerLink: Locator;
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly welcomeTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeTitle = page.getByRole('heading', { name: 'Welcome to our store' });
    this.featuredProducts = page.locator('.product-grid .item-box');
    this.newsTitle = page.getByRole('heading', { name: 'News' });
    this.registerLink = page.getByRole('link', { name: 'Register' });
    this.searchBox = page.locator('#small-searchterms');
    this.searchButton = page.locator('form[action="/search"] button[type="submit"]');
  }

  async open() {
    await this.navigate('/');
  }

  async openHomePage() {
    await this.open();
  }

  getCategoryLink(categoryName: string): Locator {
    return this.page.locator('.top-menu').getByRole('link', { name: categoryName, exact: true });
  }

  getFeaturedProductByName(productName: string): Locator {
    return this.page.locator('.product-item').filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
  }

  async openFeaturedProduct(productName: string) {
    await this.getFeaturedProductByName(productName).getByRole('link', { name: productName, exact: true }).click();
  }
}
