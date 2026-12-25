import { expect, type Locator } from '@playwright/test';

export const MENU_TEXTS = ['Home', 'About', 'Contact Us', 'Portfolio', 'Gallery'];
export const MENU_HREFS = ['/', '/about/', '/contact-us/', '/portfolio/', '/gallery/'];

export const LIST_LINES = [
  "Important Information You're Looking For",
  'Sed deleniti blanditiis odio laudantium.',
  'Et numquam et aliquam.',
  'Nesciunt autem eum odit fuga tempora deleniti.',
  'Vel aliquid dolores veniam enim nesciunt libero quaerat.',
];

export const SORTED_LIST_LINES = [...LIST_LINES].sort();

/** Waits until an image is loaded and (optionally) matches the expected natural size. */
export async function waitForLoadedImage(img: Locator, width?: number, height?: number) {
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
    .toBe(true);
  if (width !== undefined) {
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(width);
  }
  if (height !== undefined) {
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalHeight)).toBe(height);
  }
}

/** Reads the non-empty text-node lines of the list row. */
export function readListLines(row: Locator) {
  return row.evaluate((el) =>
    Array.from(el.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => (node.textContent ?? '').trim())
      .filter(Boolean),
  );
}

/** Asserts the structural invariants of the shifting-content list page. */
export async function expectListStructure(page: import('@playwright/test').Page) {
  await expect(page.locator('#content ul')).toHaveCount(0);
  await expect(page.locator('#content li')).toHaveCount(0);
  await expect(page.locator('#content a')).toHaveCount(0);
  const row = page.locator('.example .large-6');
  await expect(row).toHaveCount(1);
  const brCount = await row.evaluate((el) => el.querySelectorAll('br').length);
  expect(brCount).toBe(10);
  const lines = await readListLines(row);
  expect(lines).toHaveLength(5);
  expect([...lines].sort()).toEqual(SORTED_LIST_LINES);
  expect(new Set(lines).size).toBe(5);
  return lines;
}

/** Asserts the five menu links, hrefs, and that only Gallery has class `shift`. */
export async function expectMenuLinks(page: import('@playwright/test').Page) {
  const menuLinks = page.locator('#content ul li a');
  await expect(menuLinks).toHaveCount(5);
  await expect(menuLinks).toHaveText(MENU_TEXTS);
  expect(await menuLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual(
    MENU_HREFS,
  );
  expect(
    await menuLinks.evaluateAll((els) => els.map((el) => el.classList.contains('shift'))),
  ).toEqual([false, false, false, false, true]);
  return menuLinks;
}
