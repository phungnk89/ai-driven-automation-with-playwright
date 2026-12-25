// spec: specs/abtest.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Baseline and variants', () => {
  test('Baseline page without JavaScript', async ({ openPage }) => {
    // 1. Create a new browser context with javaScriptEnabled: false and navigate to /abtest.
    const { page } = await openPage({ javaScriptEnabled: false });
    const response = await page.goto('/abtest');

    // expect: The response status is 200 and the URL is https://the-internet.herokuapp.com/abtest.
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL('/abtest');

    // expect: The page title is 'The Internet'.
    await expect(page).toHaveTitle('The Internet');

    // expect: The only content heading is an H3 with text 'No A/B Test'.
    const headings = page.locator(
      '#content h1, #content h2, #content h3, #content h4, #content h5, #content h6',
    );
    await expect(headings).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 3, name: 'No A/B Test' })).toBeVisible();

    // expect: The paragraph contains 'Also known as split testing' and 'learn from different versions of a page'.
    const paragraph = page.locator('#content p');
    await expect(paragraph).toHaveCount(1);
    await expect(paragraph).toContainText('Also known as split testing');
    await expect(paragraph).toContainText('learn from different versions of a page');

    // expect: There is exactly one .example block and no links or buttons inside #content.
    await expect(page.locator('.example')).toHaveCount(1);
    await expect(page.locator('#content a, #content button')).toHaveCount(0);
  });
});
