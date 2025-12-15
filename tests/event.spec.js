// //ignore until someone gets their login test in

// // tests/event.spec.ts
// import { test, expect } from '@playwright/test';

// test.describe('Event Page', () => {

//   test.beforeEach(async ({ page }) => {
//     // Go to your local Event page before each test
//     await page.goto('/event.html');
//   });

//   test('should display event cards', async ({ page }) => {
//     const eventCards = page.locator('#eventList .col-md-4');
//     const count = await eventCards.count();
//     expect(count).toBeGreaterThan(0); // at least one event card
//   });

//   test('should filter events by tag', async ({ page }) => {
//     const tagFilter = page.locator('#tagFilter');

//     // Select first non-all tag option
//     const optionValue = await tagFilter.locator('option:not([value="all"])').first().getAttribute('value');
//     if (!optionValue) return;

//     await tagFilter.selectOption(optionValue);

//     // Only cards with that tag should be visible
//     const visibleCards = page.locator(`#eventList .col-md-4 .badge.tag-${optionValue}`);
//     const visibleCount = await visibleCards.count();
//     expect(visibleCount).toBeGreaterThan(0);
//   });

//   test('should not show already joined events', async ({ page }) => {
//     const joinedBadges = page.locator('#eventList .col-md-4 .btn-secondary');
//     const joinedCount = await joinedBadges.count();
//     expect(joinedCount).toBe(0); // assuming no joined events should be visible
//   });

//   test('should allow joining an event', async ({ page }) => {
//     const firstJoinBtn = page.locator('#eventList .col-md-4 .btn-primary').first();
//     await firstJoinBtn.click();

//     // After click, the button should become disabled and text changes to "Joined"
//     await expect(firstJoinBtn).toHaveText('Joined');
//     await expect(firstJoinBtn).toBeDisabled();
//   });

// });
