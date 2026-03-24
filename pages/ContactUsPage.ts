import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ContactUsPage extends BasePage {
  readonly fullNameInput: Locator;
  readonly emailInput: Locator;
  readonly enquiryInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.fullNameInput = page.locator('#FullName');
    this.emailInput = page.locator('#Email');
    this.enquiryInput = page.locator('#Enquiry');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.successMessage = page.locator('.result');
  }

  async open() {
    await this.navigate('/contactus');
  }

  async submitEnquiry(fullName: string, email: string, enquiry: string) {
    await this.fullNameInput.fill(fullName);
    await this.emailInput.fill(email);
    await this.enquiryInput.fill(enquiry);
    await this.submitButton.click();
  }
}