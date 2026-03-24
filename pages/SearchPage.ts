import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly advancedSearchCheckbox: Locator;
  readonly categoryDropdown: Locator;
  readonly autoSearchSubCategoriesCheckbox: Locator;
  readonly resultsGrid: Locator;
  readonly noResultMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('#q');
    this.searchButton = page.locator('.search-input input.button-1.search-button');
    this.advancedSearchCheckbox = page.locator('#advs');
    this.categoryDropdown = page.locator('#cid');
    this.autoSearchSubCategoriesCheckbox = page.locator('#isc');
    this.resultsGrid = page.locator('.search-results, .product-grid');
    this.noResultMessage = page.locator('.no-result');
  }

  async open() {
    await this.navigate('/search');
  }

  async searchFor(productName: string) {
    await this.searchInput.fill(productName);
    await this.searchButton.click();
  }

  async advancedSearch(productName: string, category?: string, searchSubCategories = false) {
    await this.searchInput.fill(productName);
    await this.advancedSearchCheckbox.check();

    if (category) {
      await this.categoryDropdown.selectOption({ label: category });
    }

    if (searchSubCategories) {
      await this.autoSearchSubCategoriesCheckbox.check();
    }

    await this.searchButton.click();
  }

  getResultByProductName(productName: string): Locator {
    return this.page.locator('.product-item').filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
  }

  async openResult(productName: string) {
    await this.getResultByProductName(productName).getByRole('link', { name: productName, exact: true }).click();
  }
}