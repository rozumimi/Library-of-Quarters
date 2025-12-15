// //ignore until someone gets their login test in

// import { test, expect } from '@playwright/test';

// test.describe('Cart Page', () => {
  
//   // Run before each test
//   test.beforeEach(async ({ page }) => {
//     await page.goto('/cart.html');

//     // Wait for cart items to load
//     await page.waitForSelector('#cart-items-tbody tr');
//   });

//   test('cart loads events', async ({ page }) => {
//     const rows = await page.$$('#cart-items-tbody tr');
//     expect(rows.length).toBeGreaterThan(0);

//     // First row category should be visible
//     const firstCategory = await rows[0].locator('td').first().textContent();
//     expect(firstCategory).toContain('Event');
//   });

//   test('filter by category', async ({ page }) => {
//     // Select "Events" category (value=2)
//     await page.selectOption('#categoryFilter', '2');

//     // Wait for rows to reload
//     await page.waitForSelector('#cart-items-tbody tr');

//     const rows = await page.$$('#cart-items-tbody tr');
//     expect(rows.length).toBeGreaterThan(0);

//     // All rows should have "Event" in the first cell
//     for (const row of rows) {
//       const category = await row.locator('td').first().textContent();
//       expect(category).toBe('Event');
//     }
//   });

//   test('update notes', async ({ page }) => {
//     const firstRow = page.locator('#cart-items-tbody tr').first();
//     const notesInput = firstRow.locator('.notes-input');
    
//     await notesInput.fill('Test note');
//     expect(await notesInput.inputValue()).toBe('Test note');

//     // Handle alert dialog
//     page.on('dialog', async dialog => { await dialog.accept(); });

//     const updateBtn = firstRow.locator('.update-btn');
//     await updateBtn.click();

//     // Optional: wait for reload
//     await page.waitForTimeout(500); // adjust depending on reload timing
//   });

//   test('delete item', async ({ page }) => {
//     const firstRow = page.locator('#cart-items-tbody tr').first();

//     // Handle confirm dialog
//     page.on('dialog', async dialog => { await dialog.accept(); });

//     const deleteBtn = firstRow.locator('.delete-btn');
//     await deleteBtn.click();

//     // Wait for row to be removed
//     await expect(firstRow).toHaveCount(0);
//   });

// });
