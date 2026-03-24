import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly cartTitle: Locator;
  readonly termsOfServiceCheckbox: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly updateCartButton: Locator;
  readonly estimateShippingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartTitle = page.getByRole('heading', { name: 'Shopping cart' });
    this.termsOfServiceCheckbox = page.locator('#termsofservice');
    this.checkoutButton = page.locator('#checkout');
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue shopping' });
    this.updateCartButton = page.getByRole('button', { name: 'Update shopping cart' });
    this.estimateShippingButton = page.getByRole('button', { name: /Estimate shipping/i });
  }

  async open() {
    await this.navigate('/cart');
  }

  getCartRow(productName: string): Locator {
    return this.page.locator('.cart tbody tr').filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
  }

  async updateQuantity(productName: string, quantity: string) {
    const row = this.getCartRow(productName);
    await row.locator('input.qty-input').fill(quantity);
    await this.updateCartButton.click();
  }

  async removeProduct(productName: string) {
    const row = this.getCartRow(productName);
    await row.locator('input[name="removefromcart"]').check();
    await this.updateCartButton.click();
  }

  async acceptTermsAndCheckout() {
    await this.termsOfServiceCheckbox.check();
    await this.checkoutButton.click();
  }
}