import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class WishlistPage extends BasePage {
  readonly wishlistTitle: Locator;
  readonly updateWishlistButton: Locator;
  readonly addToCartButton: Locator;
  readonly emailAFriendButton: Locator;
  readonly shareLink: Locator;

  constructor(page: Page) {
    super(page);
    this.wishlistTitle = page.getByRole('heading', { name: 'Wishlist' });
    this.updateWishlistButton = page.getByRole('button', { name: 'Update wishlist' });
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.emailAFriendButton = page.getByRole('button', { name: 'Email a friend' });
    this.shareLink = page.getByRole('link', { name: 'Wishlist URL for sharing' });
  }

  async open() {
    await this.navigate('/wishlist');
  }

  getWishlistRow(productName: string): Locator {
    return this.page.locator('.wishlist-content tbody tr').filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
  }

  async updateQuantity(productName: string, quantity: string) {
    const row = this.getWishlistRow(productName);
    await row.locator('input.qty-input').fill(quantity);
    await this.updateWishlistButton.click();
  }

  async removeProduct(productName: string) {
    const row = this.getWishlistRow(productName);
    await row.locator('input[name="removefromcart"]').check();
    await this.updateWishlistButton.click();
  }

  async moveProductToCart(productName: string) {
    const row = this.getWishlistRow(productName);
    await row.locator('input[name="addtocart"]').check();
    await this.addToCartButton.click();
  }
}