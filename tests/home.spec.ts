import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test('home page loads and search works', async ({ page }) => {
  const homePage = new HomePage(page);

  await homePage.openHomePage();

  await expect(page).toHaveTitle(/nopCommerce demo store/i);
  await expect(homePage.registerLink).toBeVisible();

  await homePage.searchBox.fill('Laptop');
  await homePage.searchButton.click();

  await expect(page).toHaveURL(/search/);
  await expect(page.getByText('Search')).toBeVisible();
});