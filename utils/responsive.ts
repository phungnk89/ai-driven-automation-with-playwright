import type { Page } from '@playwright/test';

/** Computed ::after content of #layout-name ('"mobile"' or '"desktop"'). */
export const afterContent = (page: Page) =>
  page.locator('#layout-name').evaluate((el) => getComputedStyle(el, '::after').content);

/** Number of grid tracks currently used by #cards. */
export const gridTracks = (page: Page) =>
  page
    .locator('#cards')
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(/\s+/).filter(Boolean).length);

/** Bounding rectangles (top/left) of the three #cards children. */
export const cardRects = (page: Page) =>
  page.locator('#cards > *').evaluateAll((els) =>
    els.map((el) => {
      const rect = el.getBoundingClientRect();
      return { top: rect.top, left: rect.left };
    }),
  );

/** Top coordinates of the three #cards children. */
export const cardTops = (page: Page) =>
  page.locator('#cards > *').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));

/** True when the document does not scroll horizontally. */
export const noHorizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
