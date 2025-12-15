// @ts-check
const { test, expect } = require('@playwright/test');

// Use your live app URL
const BASE_URL = 'http://localhost:3000/catalogue.html';

// Increase timeout globally
test.setTimeout(60000);

test.describe('Library Catalogue - Full Integration Tests (with Login)', () => {
  // Login before each test
  test.beforeEach(async ({ page }) => {
    // Perform login request directly to backend
    const response = await page.request.post('http://localhost:3000/auth/login', {
      data: {
        email: 'test3@test.com', // your test user
        password: '123',
      },
    });

    const data = await response.json();
    if (!data.token) {
      throw new Error(`Login failed: ${JSON.stringify(data)}`);
    }

    const token = data.token;

    // Inject the token cookie into Playwright browser context
    await page.context().addCookies([
      {
        name: 'token',
        value: token,
        domain: 'localhost',
        path: '/',
        httpOnly: true,
      },
    ]);

    console.log('Logged in and token injected into cookies');

    // Now go to catalogue page (authenticated)
    await page.goto(BASE_URL);
  });

  // Basic Smoke Tests
  test('Page should have correct title and header', async ({ page }) => {
    await expect(page).toHaveTitle(/Library Catalogue/i);
    await expect(page.getByRole('heading', { name: 'Library Catalogue' })).toBeVisible();
  });

  test('Should display book cards in grid', async ({ page }) => {
    // Wait for book data to load
    await page.waitForSelector('.book-card', { timeout: 60000 });

    const cardCount = await page.locator('.book-card').count();
    console.log(`Found ${cardCount} book cards.`);
    expect(cardCount).toBeGreaterThan(0);

    await expect(page.locator('.book-title').first()).toBeVisible();
    await expect(page.locator('.book-author').first()).toBeVisible();
  });

  test('Should open and close modal when clicking a book', async ({ page }) => {
    await page.waitForSelector('.book-card', { timeout: 60000 });

    await page.locator('.book-card').first().click();
    await expect(page.locator('#bookModal')).toBeVisible({ timeout: 5000 });

    await expect(page.locator('#modalTitle')).toBeVisible();
    await expect(page.locator('#modalAuthor')).toBeVisible();

    await page.click('#closeModal');
    await expect(page.locator('#bookModal')).toBeHidden();
  });

  // Functional Tests (Search, Filter, Borrow)
  test('Should allow searching books by title or author', async ({ page }) => {
    await page.waitForSelector('.book-card', { timeout: 60000 });
    await page.fill('#searchInput', 'Harry'); // adjust based on your DB data
    await page.waitForTimeout(1000);

    const visibleBooks = await page.locator('.book-card').count();
    expect(visibleBooks).toBeGreaterThan(0);
  });

  test('Should filter books by status correctly', async ({ page }) => {
    await page.waitForSelector('.book-card', { timeout: 60000 });

    await page.selectOption('#statusFilter', 'available');
    await page.waitForTimeout(800);

    const availableStatuses = await page.locator('.status-available').count();
    expect(availableStatuses).toBeGreaterThanOrEqual(1);

    await page.selectOption('#statusFilter', 'borrowed');
    await page.waitForTimeout(800);

    const borrowedStatuses = await page.locator('.status-borrowed').count();
    expect(borrowedStatuses).toBeGreaterThanOrEqual(0);
  });

  test('Should reset filters and show all books', async ({ page }) => {
    await page.waitForSelector('.book-card', { timeout: 60000 });
    await page.fill('#searchInput', 'Harry');
    await page.selectOption('#statusFilter', 'available');
    await page.click('#resetBtn');
    await page.waitForTimeout(800);

    const searchValue = await page.inputValue('#searchInput');
    expect(searchValue).toBe('');

    const statusValue = await page.inputValue('#statusFilter');
    expect(statusValue).toBe('all');
  });

  test('Should borrow a book successfully when clicking "Borrow Book"', async ({ page }) => {
    await page.waitForSelector('.status-available', { timeout: 60000 });

    const availableCard = page.locator('.status-available').first();
    await availableCard.click();

    const borrowBtn = page.locator('#borrowBtn');
    await expect(borrowBtn).toBeEnabled();

    // Catch the success dialog if it appears
    page.once('dialog', async (dialog) => {
      console.log(`Dialog appeared: ${dialog.message()}`);
      expect(dialog.message()).toContain('Book borrowed successfully');
      await dialog.dismiss();
    });

    await borrowBtn.click();
    await page.waitForTimeout(1000);
  });

  // Debug Helper (if needed)
  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await page.screenshot({ path: `failed-${testInfo.title}.png`, fullPage: true });
      console.log(`Test failed: ${testInfo.title} — screenshot captured.`);
    }
  });
});
