import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly genderMaleRadio: Locator;
  readonly genderFemaleRadio: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly dayDropdown: Locator;
  readonly monthDropdown: Locator;
  readonly yearDropdown: Locator;
  readonly emailInput: Locator;
  readonly companyInput: Locator;
  readonly newsletterCheckbox: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly registerButton: Locator;
  readonly continueButton: Locator;
  readonly registrationResult: Locator;

  constructor(page: Page) {
    super(page);
    this.genderMaleRadio = page.locator('#gender-male');
    this.genderFemaleRadio = page.locator('#gender-female');
    this.firstNameInput = page.locator('#FirstName');
    this.lastNameInput = page.locator('#LastName');
    this.dayDropdown = page.locator('select[name="DateOfBirthDay"]');
    this.monthDropdown = page.locator('select[name="DateOfBirthMonth"]');
    this.yearDropdown = page.locator('select[name="DateOfBirthYear"]');
    this.emailInput = page.locator('#Email');
    this.companyInput = page.locator('#Company');
    this.newsletterCheckbox = page.locator('#Newsletter');
    this.passwordInput = page.locator('#Password');
    this.confirmPasswordInput = page.locator('#ConfirmPassword');
    this.registerButton = page.locator('#register-button');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.registrationResult = page.locator('.result');
  }

  async open() {
    await this.navigate('/register');
  }

  async selectGender(gender: 'male' | 'female') {
    if (gender === 'male') {
      await this.genderMaleRadio.check();
    } else {
      await this.genderFemaleRadio.check();
    }
  }

  async register(details: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword?: string;
    company?: string;
    gender?: 'male' | 'female';
    birthDay?: string;
    birthMonth?: string;
    birthYear?: string;
    subscribeNewsletter?: boolean;
  }) {
    if (details.gender) {
      await this.selectGender(details.gender);
    }

    await this.firstNameInput.fill(details.firstName);
    await this.lastNameInput.fill(details.lastName);

    if (details.birthDay) {
      await this.dayDropdown.selectOption(details.birthDay);
    }

    if (details.birthMonth) {
      await this.monthDropdown.selectOption(details.birthMonth);
    }

    if (details.birthYear) {
      await this.yearDropdown.selectOption(details.birthYear);
    }

    await this.emailInput.fill(details.email);

    if (details.company) {
      await this.companyInput.fill(details.company);
    }

    if (details.subscribeNewsletter === false) {
      await this.newsletterCheckbox.uncheck();
    }

    await this.passwordInput.fill(details.password);
    await this.confirmPasswordInput.fill(details.confirmPassword ?? details.password);
    await this.registerButton.click();
  }
}