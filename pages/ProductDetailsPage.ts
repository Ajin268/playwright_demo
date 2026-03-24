import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailsPage extends BasePage {
  readonly productName: Locator;
  readonly productPrice: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly addToWishlistButton: Locator;
  readonly emailAFriendButton: Locator;
  readonly productReviewLink: Locator;
  readonly reviewTitleInput: Locator;
  readonly reviewTextInput: Locator;
  readonly submitReviewButton: Locator;

  constructor(page: Page) {
    super(page);
    this.productName = page.locator('.product-name h1');
    this.productPrice = page.locator('.prices .price-value, .prices .price');
    this.quantityInput = page.locator('[id^="product_enteredQuantity_"]');
    this.addToCartButton = page.locator('[id^="add-to-cart-button-"]');
    this.addToWishlistButton = page.locator('[id^="add-to-wishlist-button-"]');
    this.emailAFriendButton = page.getByRole('button', { name: 'Email a friend' });
    this.productReviewLink = page.getByRole('link', { name: /reviews/i });
    this.reviewTitleInput = page.locator('#AddProductReview_Title');
    this.reviewTextInput = page.locator('#AddProductReview_ReviewText');
    this.submitReviewButton = page.locator('.write-review button[name="add-review"]');
  }

  async setQuantity(quantity: string) {
    await this.quantityInput.fill(quantity);
  }

  async addToCart(quantity?: string) {
    if (quantity) {
      await this.setQuantity(quantity);
    }

    await this.addToCartButton.click();
  }

  async addToWishlist(quantity?: string) {
    if (quantity) {
      await this.setQuantity(quantity);
    }

    await this.addToWishlistButton.click();
  }

  async selectDropdownOption(attributeLabel: string, optionLabel: string) {
    await this.page.locator('.attributes dt').filter({ hasText: attributeLabel }).locator('+ dd select').selectOption({ label: optionLabel });
  }

  async selectRadioOption(optionLabel: string) {
    await this.page.getByLabel(optionLabel, { exact: true }).check();
  }

  async checkCheckboxOption(optionLabel: string) {
    await this.page.getByLabel(optionLabel, { exact: true }).check();
  }

  async addReview(title: string, reviewText: string, ratingLabel?: 'Bad' | 'Not good' | 'Average' | 'Good' | 'Excellent') {
    await this.reviewTitleInput.fill(title);
    await this.reviewTextInput.fill(reviewText);

    if (ratingLabel) {
      await this.page.getByLabel(ratingLabel, { exact: true }).check();
    }

    await this.submitReviewButton.click();
  }
}