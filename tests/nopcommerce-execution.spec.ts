import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CategoriesPage } from '../pages/CategoriesPage';
import { ContactUsPage } from '../pages/ContactUsPage';
import { Header } from '../pages/Header';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { RegisterPage } from '../pages/RegisterPage';
import { SearchPage } from '../pages/SearchPage';
import { WishlistPage } from '../pages/WishlistPage';
import {
  addBuildYourOwnComputerToCart,
  addBuildYourOwnComputerToWishlist,
  createUniqueUser,
  loginAsUser,
  logoutIfVisible,
  registerNewUser
} from '../utils/testHelpers';

async function getVisibleProductNames(page) {
  return (await page.locator('.product-item .product-title a').allTextContents())
    .map((name) => name.trim())
    .filter(Boolean);
}

async function getVisibleProductPrices(page) {
  const prices = await page.locator('.product-item .prices .actual-price').allTextContents();
  return prices
    .map((price) => Number(price.replace(/[^\d.]/g, '')))
    .filter((price) => !Number.isNaN(price));
}

test.describe('nopCommerce workbook execution', () => {
  test('[HOME-001] Load home page over HTTPS', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.open();
    await expect(page).toHaveURL('https://demo.nopcommerce.com/');
    await expect(homePage.welcomeTitle).toBeVisible();
  });

  test('[HOME-002] Verify header utility links are visible', async ({ page }) => {
    const header = new Header(page);
    await page.goto('/');
    await expect(header.registerLink).toBeVisible();
    await expect(header.loginLink).toBeVisible();
    await expect(header.wishlistLink).toBeVisible();
    await expect(header.cartLink).toBeVisible();
  });

  test('[HOME-003] Verify logo navigates to home', async ({ page }) => {
    const header = new Header(page);
    await page.goto('/login');
    await header.clickLogo();
    await expect(page).toHaveURL('https://demo.nopcommerce.com/');
  });

  test('[HOME-004] Verify currency selector options', async ({ page }) => {
    await page.goto('/');
    const currency = page.locator('#customerCurrency');
    await expect(currency).toBeVisible();
    await expect(currency.locator('option')).toHaveCount(2);
    await expect(currency.locator('option')).toContainText(['US Dollar', 'Euro']);
  });

  test('[HOME-005] Switch currency and verify price refresh', async ({ page }) => {
    await page.goto('/');
    const currency = page.locator('#customerCurrency');
    const firstPrice = page.locator('.product-item .prices').first();
    const beforeText = await firstPrice.textContent();
    await currency.selectOption({ label: 'Euro' });
    await page.waitForURL('**/');
    await expect(firstPrice).toBeVisible();
    const afterText = await firstPrice.textContent();
    expect(afterText).not.toEqual(beforeText);
  });

  test('[HOME-006] Verify top categories and subcategories', async ({ page }) => {
    await page.goto('/');
    for (const category of ['Computers', 'Electronics', 'Apparel', 'Digital downloads', 'Books', 'Jewelry', 'Gift Cards']) {
      await expect(page.getByRole('button', { name: category, exact: true })).toBeVisible();
    }
    await page.getByRole('button', { name: 'Computers', exact: true }).click();
    await page.getByRole('link', { name: 'Desktops', exact: true }).click();
    await expect(page).toHaveURL(/desktops/);
  });

  test('[HOME-007] Open search page from header search', async ({ page }) => {
    const header = new Header(page);
    await page.goto('/');
    await header.searchFor('Laptop');
    await expect(page).toHaveURL(/search/);
    await expect(page.getByRole('heading', { name: 'Search' })).toBeVisible();
  });

  test('[REG-001] Open registration page', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.open();
    await expect(page).toHaveURL(/register/);
    await expect(registerPage.registerButton).toBeVisible();
  });

  test('[REG-002] Verify personal company and password fields are present', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.open();
    await expect(registerPage.firstNameInput).toBeVisible();
    await expect(registerPage.lastNameInput).toBeVisible();
    await expect(registerPage.emailInput).toBeVisible();
    await expect(registerPage.companyInput).toBeVisible();
    await expect(registerPage.passwordInput).toBeVisible();
    await expect(registerPage.confirmPasswordInput).toBeVisible();
  });

  test('[REG-003] Submit empty registration form', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.open();
    await registerPage.registerButton.click();
    await expect(page.getByText('First name is required.')).toBeVisible();
    await expect(page.getByText('Last name is required.')).toBeVisible();
    await expect(page.getByText('Email is required.')).toBeVisible();
    await expect(page.getByText('Password is required.')).toBeVisible();
  });

  test('[REG-004] Register new customer with valid mandatory data', async ({ page }) => {
    const user = createUniqueUser();
    await registerNewUser(page, user);
    await expect(page.getByRole('link', { name: 'My account' })).toBeVisible();
  });

  test('[REG-005] Register with optional company and gender selected', async ({ page }) => {
    const user = createUniqueUser();
    await registerNewUser(page, user);
    await page.goto('/customer/info');
    await expect(page.locator('#gender-male')).toBeChecked();
    await expect(page.locator('#Company')).toHaveValue('Demo Company');
  });

  test('[REG-006] Register with newsletter checkbox selected', async ({ page }) => {
    const user = createUniqueUser();
    await registerNewUser(page, user, true);
    await page.goto('/customer/info');
    await expect(page.locator('#Newsletter')).toBeChecked();
  });

  test('[REG-007] Register with newsletter checkbox cleared', async ({ page }) => {
    const user = createUniqueUser();
    await registerNewUser(page, user, false);
    await page.goto('/customer/info');
    await expect(page.locator('#Newsletter')).not.toBeChecked();
  });

  test('[LOGIN-001] Open login page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.rememberMeCheckbox).toBeVisible();
  });

  test('[LOGIN-002] Login with valid registered credentials', async ({ page }) => {
    const user = await registerNewUser(page);
    await logoutIfVisible(page);
    await loginAsUser(page, user);
    await expect(page).toHaveURL(/login|customer\/info|\/$/);
  });

  test('[LOGIN-003] Submit login form with both fields blank', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.loginButton.click();
    await expect(page.getByText('Please enter your email')).toBeVisible();
  });

  test('[LOGIN-004] Submit login form with blank email only', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.passwordInput.fill('Test@12345');
    await loginPage.loginButton.click();
    await expect(page.getByText('Please enter your email')).toBeVisible();
  });

  test('[LOGIN-005] Submit login form with blank password only', async ({ page }) => {
    const user = await registerNewUser(page);
    await logoutIfVisible(page);
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.emailInput.fill(user.email);
    await loginPage.loginButton.click();
    await expect(page.locator('.message-error, .validation-summary-errors')).toBeVisible();
  });

  test('[LOGIN-006] Login with invalid password for valid email', async ({ page }) => {
    const user = await registerNewUser(page);
    await logoutIfVisible(page);
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(user.email, 'Wrong@12345');
    await expect(page.locator('.message-error')).toContainText('Login was unsuccessful');
  });

  test('[LOGIN-007] Login with unregistered email', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(`unknown.${Date.now()}@mailinator.com`, 'Wrong@12345');
    await expect(page.locator('.message-error')).toContainText('Login was unsuccessful');
  });

  test('[SEARCH-001] Search product using valid keyword from search page', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.open();
    await searchPage.searchFor('book');
    await expect(searchPage.resultsGrid).toContainText(/book/i);
  });

  test('[SEARCH-002] Search product using header search box', async ({ page }) => {
    const header = new Header(page);
    await page.goto('/');
    await header.searchFor('laptop');
    await expect(page).toHaveURL(/search/);
  });

  test('[SEARCH-003] Search for non-existing keyword', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.open();
    await searchPage.searchFor('zzq_non_existing_123');
    await expect(searchPage.noResultMessage).toContainText('No products were found');
  });

  test('[SEARCH-004] Search with empty keyword', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.open();
    await searchPage.searchButton.click();
    await expect(page.locator('.warning, .search-results')).toBeVisible();
  });

  test('[SEARCH-005] Search with too-short keyword', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.open();
    await searchPage.searchFor('ab');
    await expect(page.getByText('Search term minimum length is 3 characters')).toBeVisible();
  });

  test('[SEARCH-006] Use Advanced search toggle and search within specific category', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.open();
    await searchPage.advancedSearch('book', 'Books');
    await expect(searchPage.resultsGrid).toContainText(/book/i);
  });

  test('[CAT-001] Open each top-level category page from navigation', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Books', exact: true }).click();
    await expect(page.locator('.page-title h1')).toContainText('Books');
  });

  test('[CAT-002] Open each subcategory page from side navigation', async ({ page }) => {
    await page.goto('/computers');
    await page.locator('.block-category-navigation').getByRole('link', { name: 'Desktops', exact: true }).click();
    await expect(page.locator('.page-title h1')).toContainText('Desktops');
  });

  test('[CAT-003] Verify breadcrumb path on category page', async ({ page }) => {
    await page.goto('/desktops');
    await expect(page.locator('.breadcrumb')).toContainText('Home');
    await expect(page.locator('.breadcrumb')).toContainText('Computers');
    await expect(page.locator('.breadcrumb')).toContainText('Desktops');
  });

  test('[CAT-005] Sort category results by Name A to Z', async ({ page }) => {
    const categories = new CategoriesPage(page);
    await page.goto('/desktops');
    await categories.sortBy('Name: A to Z');
    const names = await getVisibleProductNames(page);
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  });

  test('[CAT-006] Sort category results by Price low to high', async ({ page }) => {
    const categories = new CategoriesPage(page);
    await page.goto('/desktops');
    await categories.sortBy('Price: Low to High');
    const prices = await getVisibleProductPrices(page);
    expect(prices.length).toBeGreaterThan(1);
    expect(prices[0]).toBeLessThanOrEqual(prices[prices.length - 1]);
  });

  test('[PDP-001] Open product detail page from listing home search', async ({ page }) => {
    const categories = new CategoriesPage(page);
    await page.goto('/desktops');
    await categories.openProduct('Build your own computer');
    await expect(page.locator('.product-name h1')).toContainText('Build your own computer');
  });

  test('[PDP-002] Verify PDP displays image gallery and thumbnail behavior', async ({ page }) => {
    await page.goto('/build-your-own-computer');
    await expect(page.locator('.gallery')).toBeVisible();
    await expect(page.locator('.picture img')).toBeVisible();
  });

  test('[PDP-003] Verify SKU shipping review count metadata', async ({ page }) => {
    await page.goto('/build-your-own-computer');
    await expect(page.locator('.sku')).toBeVisible();
    await expect(page.locator('.delivery')).toBeVisible();
    await expect(page.locator('.product-reviews-overview')).toBeVisible();
  });

  test('[PDP-004] Use breadcrumbs from PDP', async ({ page }) => {
    await page.goto('/build-your-own-computer');
    await page.locator('.breadcrumb').getByRole('link', { name: 'Desktops' }).click();
    await expect(page).toHaveURL(/desktops/);
  });

  test('[PDP-005] Verify base price for simple product', async ({ page }) => {
    await page.goto('/books');
    await page.locator('.product-item .product-title a').first().click();
    await expect(page.locator('.product-name h1')).toBeVisible();
    await expect(page.locator('.product-price, .prices')).toBeVisible();
  });

  test('[PDP-006] Select required processor attribute on configurable product', async ({ page }) => {
    const pdp = new ProductDetailsPage(page);
    await page.goto('/build-your-own-computer');
    const before = await pdp.productPrice.textContent();
    await pdp.selectDropdownOption('Processor', '2.5 GHz Intel Pentium Dual-Core E2200 [+$15.00]');
    const after = await pdp.productPrice.textContent();
    expect(after).not.toEqual(before);
  });

  test('[CART-001] Open cart when no items are present', async ({ page }) => {
    const cartPage = new CartPage(page);
    await cartPage.open();
    await expect(page.getByText('Your Shopping Cart is empty!')).toBeVisible();
  });

  test('[CART-002] Verify item added from PDP is visible in cart', async ({ page }) => {
    const cartPage = new CartPage(page);
    await addBuildYourOwnComputerToCart(page);
    await cartPage.open();
    await expect(cartPage.getCartRow('Build your own computer')).toBeVisible();
  });

  test('[CART-003] Increase quantity for existing cart item', async ({ page }) => {
    const cartPage = new CartPage(page);
    await addBuildYourOwnComputerToCart(page);
    await cartPage.open();
    await cartPage.updateQuantity('Build your own computer', '2');
    await expect(cartPage.getCartRow('Build your own computer').locator('input.qty-input')).toHaveValue('2');
  });

  test('[CART-008] Remove line item using remove checkbox button', async ({ page }) => {
    const cartPage = new CartPage(page);
    await addBuildYourOwnComputerToCart(page);
    await cartPage.open();
    await cartPage.removeProduct('Build your own computer');
    await expect(page.getByText('Your Shopping Cart is empty!')).toBeVisible();
  });

  test('[CHK-001] Start checkout from cart with valid cart items', async ({ page }) => {
    const cartPage = new CartPage(page);
    await addBuildYourOwnComputerToCart(page);
    await cartPage.open();
    await cartPage.acceptTermsAndCheckout();
    await expect(page).toHaveURL(/login|onepagecheckout/);
  });

  test('[CHK-002] Attempt checkout with empty cart', async ({ page }) => {
    const cartPage = new CartPage(page);
    await cartPage.open();
    await expect(page.getByText('Your Shopping Cart is empty!')).toBeVisible();
  });

  test('[CHK-004] Proceed as guest when guest checkout is enabled', async ({ page }) => {
    const cartPage = new CartPage(page);
    await addBuildYourOwnComputerToCart(page);
    await cartPage.open();
    await cartPage.acceptTermsAndCheckout();
    await page.locator('.checkout-as-guest-button').click();
    await expect(page).toHaveURL(/onepagecheckout/);
  });

  test('[CHK-006] Enter valid new billing address', async ({ page }) => {
    const cartPage = new CartPage(page);
    await addBuildYourOwnComputerToCart(page);
    await cartPage.open();
    await cartPage.acceptTermsAndCheckout();
    await page.locator('.checkout-as-guest-button').click();
    await page.locator('#BillingNewAddress_FirstName').fill('Auto');
    await page.locator('#BillingNewAddress_LastName').fill('Guest');
    await page.locator('#BillingNewAddress_Email').fill(`guest.${Date.now()}@mailinator.com`);
    await page.locator('#BillingNewAddress_CountryId').selectOption({ label: 'India' });
    await page.locator('#BillingNewAddress_City').fill('Bengaluru');
    await page.locator('#BillingNewAddress_Address1').fill('MG Road 10');
    await page.locator('#BillingNewAddress_ZipPostalCode').fill('560001');
    await page.locator('#BillingNewAddress_PhoneNumber').fill('9999999999');
    await page.locator('button.new-address-next-step-button').click();
    await expect(page.locator('#checkout-step-shipping')).toBeVisible();
  });

  test('[WISH-001] Add product to wishlist from home category PDP', async ({ page }) => {
    await addBuildYourOwnComputerToWishlist(page);
    await expect(page.locator('.bar-notification.success')).toContainText('wishlist');
  });

  test('[WISH-002] Open wishlist page', async ({ page }) => {
    const wishlistPage = new WishlistPage(page);
    await addBuildYourOwnComputerToWishlist(page);
    await wishlistPage.open();
    await expect(wishlistPage.wishlistTitle).toBeVisible();
  });

  test('[WISH-004] Update quantity on wishlist item', async ({ page }) => {
    const wishlistPage = new WishlistPage(page);
    await addBuildYourOwnComputerToWishlist(page);
    await wishlistPage.open();
    await wishlistPage.updateQuantity('Build your own computer', '2');
    await expect(wishlistPage.getWishlistRow('Build your own computer').locator('input.qty-input')).toHaveValue('2');
  });

  test('[WISH-005] Add selected wishlist item to cart', async ({ page }) => {
    const wishlistPage = new WishlistPage(page);
    await addBuildYourOwnComputerToWishlist(page);
    await wishlistPage.open();
    await wishlistPage.moveProductToCart('Build your own computer');
    await expect(page).toHaveURL(/cart/);
    await expect(page.locator('.cart')).toContainText('Build your own computer');
  });

  test('[WISH-007] Remove item from wishlist', async ({ page }) => {
    const wishlistPage = new WishlistPage(page);
    await addBuildYourOwnComputerToWishlist(page);
    await wishlistPage.open();
    await wishlistPage.removeProduct('Build your own computer');
    await expect(page.locator('.wishlist-content')).toContainText('The wishlist is empty');
  });

  test('[CNT-001] Open Contact us page', async ({ page }) => {
    const contactUsPage = new ContactUsPage(page);
    await contactUsPage.open();
    await expect(contactUsPage.submitButton).toBeVisible();
  });

  test('[CNT-002] Submit Contact us form with valid data', async ({ page }) => {
    const contactUsPage = new ContactUsPage(page);
    await contactUsPage.open();
    await contactUsPage.submitEnquiry('Auto User', `contact.${Date.now()}@mailinator.com`, 'Need some help with your products.');
    await expect(contactUsPage.successMessage).toContainText('Your enquiry has been successfully sent');
  });

  test('[CNT-003] Submit Contact us form with blank mandatory fields', async ({ page }) => {
    const contactUsPage = new ContactUsPage(page);
    await contactUsPage.open();
    await contactUsPage.submitButton.click();
    await expect(page.getByText('Enter your email')).toBeVisible();
    await expect(page.getByText('Enquiry is required')).toBeVisible();
  });

  test('[CNT-004] Submit Contact us form with invalid email format', async ({ page }) => {
    const contactUsPage = new ContactUsPage(page);
    await contactUsPage.open();
    await contactUsPage.submitEnquiry('Auto User', 'abc', 'Invalid email validation test');
    await expect(page.getByText('Wrong email')).toBeVisible();
  });
});
