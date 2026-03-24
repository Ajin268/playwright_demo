import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CategoriesPage extends BasePage {
  readonly categoryTitle: Locator;
  readonly productGrid: Locator;
  readonly sortByDropdown: Locator;
  readonly displayPerPageDropdown: Locator;
  readonly viewModeDropdown: Locator;

  constructor(page: Page) {
    super(page);
    this.categoryTitle = page.locator('.page-title h1');
    this.productGrid = page.locator('.product-grid, .item-grid');
    this.sortByDropdown = page.locator('#products-orderby');
    this.displayPerPageDropdown = page.locator('#products-pagesize');
    this.viewModeDropdown = page.locator('#products-viewmode');
  }

  getTopMenuCategory(categoryName: string): Locator {
    return this.page.locator('.top-menu').getByRole('link', { name: categoryName, exact: true });
  }

  getLeftCategoryLink(categoryName: string): Locator {
    return this.page.locator('.block-category-navigation').getByRole('link', { name: categoryName, exact: true });
  }

  async openTopCategory(categoryName: string) {
    await this.getTopMenuCategory(categoryName).click();
  }

  async openLeftCategory(categoryName: string) {
    await this.getLeftCategoryLink(categoryName).click();
  }

  async openSubCategory(parentCategory: string, subCategory: string) {
    await this.page.locator('.top-menu > li').filter({ has: this.page.getByRole('link', { name: parentCategory, exact: true }) }).hover();
    await this.page.locator('.sublist').getByRole('link', { name: subCategory, exact: true }).click();
  }

  async sortBy(optionLabel: string) {
    await this.sortByDropdown.selectOption({ label: optionLabel });
  }

  async setItemsPerPage(optionLabel: string) {
    await this.displayPerPageDropdown.selectOption({ label: optionLabel });
  }

  getProductByName(productName: string): Locator {
    return this.page.locator('.product-item').filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
  }

  async openProduct(productName: string) {
    await this.getProductByName(productName).getByRole('link', { name: productName, exact: true }).click();
  }
}