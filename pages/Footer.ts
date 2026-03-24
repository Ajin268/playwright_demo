import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class Footer extends BasePage {
  readonly newsletterEmailInput: Locator;
  readonly subscribeButton: Locator;
  readonly contactUsLink: Locator;
  readonly sitemapLink: Locator;
  readonly newsLink: Locator;
  readonly blogLink: Locator;

  constructor(page: Page) {
    super(page);
    this.newsletterEmailInput = page.locator('#newsletter-email');
    this.subscribeButton = page.locator('#newsletter-subscribe-button');
    this.contactUsLink = page.locator('.footer').getByRole('link', { name: 'Contact us' });
    this.sitemapLink = page.locator('.footer').getByRole('link', { name: 'Sitemap' });
    this.newsLink = page.locator('.footer').getByRole('link', { name: 'News' });
    this.blogLink = page.locator('.footer').getByRole('link', { name: 'Blog' });
  }

  getFooterLink(linkName: string): Locator {
    return this.page.locator('.footer').getByRole('link', { name: linkName, exact: true });
  }

  async openFooterLink(linkName: string) {
    await this.getFooterLink(linkName).click();
  }

  async subscribeToNewsletter(email: string) {
    await this.newsletterEmailInput.fill(email);
    await this.subscribeButton.click();
  }

  getSocialLink(platformName: string): Locator {
    return this.page.locator('.social-sharing').getByRole('link', { name: platformName });
  }
}