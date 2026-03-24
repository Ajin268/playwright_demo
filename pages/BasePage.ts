import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(path: string) {
    await this.page.goto(path);
  }

  async waitForUrlPart(urlPart: string | RegExp) {
    await expect(this.page).toHaveURL(urlPart);
  }

  getSuccessBar(): Locator {
    return this.page.locator('.bar-notification.success');
  }

  getErrorMessage(): Locator {
    return this.page.locator('.message-error, .field-validation-error, .validation-summary-errors');
  }

  async closeTopNotificationIfVisible() {
    const closeButton = this.page.locator('.bar-notification .close');
    if (await closeButton.isVisible()) {
      await closeButton.click();
    }
  }
}