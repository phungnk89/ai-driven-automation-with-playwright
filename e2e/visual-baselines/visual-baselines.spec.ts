// spec: specs/visual-baselines.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const COLORS = [
  '#0f172a',
  '#2563eb',
  '#16a34a',
  '#f59e0b',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#475569',
];

function tileMarkup(layout: 'grid' | 'flex'): string {
  const tiles = COLORS.map(
    (color, index) => `<div class="tile" data-index="${index}" style="background:${color}"></div>`,
  ).join('');
  const style =
    layout === 'grid'
      ? `html,body{margin:0;padding:0;background:#ffffff}#tiles{display:grid;grid-template-columns:repeat(4,80px);grid-auto-rows:100px;width:320px;height:200px}`
      : `html,body{margin:0;padding:0;background:#ffffff}#tiles{display:flex;flex-wrap:wrap;width:240px;height:160px}.tile{width:80px;height:80px}`;
  return `<!doctype html><html><head><meta charset="utf-8" /><style>${style}</style></head><body><div id="tiles">${tiles}</div></body></html>`;
}

test.describe('Platform-stable visual baselines', () => {
  test.use({ deviceScaleFactor: 1 });

  test('@regression Solid tile grid matches the committed screenshot baseline', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 200 });
    await page.setContent(tileMarkup('grid'));

    await expect(page).toHaveScreenshot('tile-grid.png', {
      animations: 'disabled',
      maxDiffPixels: 0,
      threshold: 0,
    });
  });

  test('@regression Wrapped flex tile layout matches the committed screenshot baseline', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 240, height: 160 });
    await page.setContent(tileMarkup('flex'));

    await expect(page).toHaveScreenshot('flex-tiles.png', {
      animations: 'disabled',
      maxDiffPixels: 0,
      threshold: 0,
    });
  });
});
