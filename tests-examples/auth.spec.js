// @ts-check
const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000';
test.setTimeout(60000); // allow slower NeonDB / local DB startup

test.describe('Mylib Authentication Flow', () => {
  // --------------------------------------------
  // Register Page
  // --------------------------------------------
  test('should register a new user successfully', async ({ page }) => {
    await page.goto(`${BASE_URL}/register.html`);

    // Generate a unique email each run
    const uniqueEmail = `user_${Date.now()}@example.com`;

    // Fill form fields
    await page.fill('#name', 'Test User');
    await page.fill('#email', uniqueEmail);
    await page.fill('#password', 'test123');
    await page.click('button[type="submit"]');

    // Wait for redirect to login page after successful registration
    await page.waitForURL(`${BASE_URL}/login.html`, { timeout: 10000 });

    // Verify we’re on the login page
    const currentURL = page.url();
    console.log('Redirected to:', currentURL);
    expect(currentURL).toContain('login.html');

    // Optional: verify the login heading is visible
    await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
  });

  // --------------------------------------------
  // Login Page (Valid Credentials)
  // --------------------------------------------
  test('should login successfully with valid credentials', async ({ page }) => {
    await page.goto(`${BASE_URL}/login.html`);

    await page.fill('#email', 'anish@example.com');
    await page.fill('#password', 'test123');
    await page.click('button[type="submit"]');

    // Wait briefly for redirect
    await page.waitForTimeout(1500);

    // Expect redirect to index.html (home page)
    await expect(page).toHaveURL(/index\.html/);
  });

  // --------------------------------------------
  // Invalid Login
  // --------------------------------------------
  test('should show "User not found" for invalid login', async ({ page }) => {
    await page.goto(`${BASE_URL}/login.html`);

    await page.fill('#email', 'notfound@example.com');
    await page.fill('#password', 'wrongpass');
    await page.click('button[type="submit"]');

    // Wait briefly for response
    await page.waitForTimeout(1000);

    // Check that the error message shows up
    const msg = await page.textContent('#loginMsg');
    console.log('Invalid login message:', msg);
    expect(msg).toMatch(/not found/i);
  });

  // --------------------------------------------
  // Validation: Empty Fields
  // --------------------------------------------
  test('should prevent submit if required fields empty (HTML validation)', async ({ page }) => {
    await page.goto(`${BASE_URL}/register.html`);

    // Click submit without filling inputs
    await page.click('button[type="submit"]');

    //  Browser’s native required validation prevents form submission
    const emailInput = page.locator('#email');
    await expect(emailInput).toHaveAttribute('required', '');
  });
});
