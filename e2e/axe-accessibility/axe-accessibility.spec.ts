// spec: specs/axe-accessibility.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { analyzeAccessibility } from '../../utils/accessibility';

const SEVERITY_RANK = { minor: 1, moderate: 2, serious: 3, critical: 4 } as const;

test.describe('Axe accessibility scans', () => {
  test('@regression Account pages have no serious or critical axe violations', async ({ page }) => {
    for (const path of ['/login', '/forgot_password']) {
      await test.step(`Scan ${path} for serious or critical violations.`, async () => {
        await page.goto(path);
        const results = await analyzeAccessibility(page);
        const severe = results.violations.filter(
          (violation) => SEVERITY_RANK[violation.impact ?? 'minor'] >= SEVERITY_RANK.serious,
        );
        expect(
          severe.map((violation) => ({ id: violation.id, impact: violation.impact })),
          `Serious/critical axe violations on ${path}`,
        ).toEqual([]);
      });
    }
  });

  test('@regression Clean static pages pass axe with shared-shell rules excluded', async ({
    page,
  }) => {
    const paths = [
      '/status_codes',
      '/tables',
      '/hovers',
      '/javascript_alerts',
      '/windows',
      '/typos',
      '/redirector',
    ];
    for (const path of paths) {
      await test.step(`Scan ${path} with the shared axe configuration.`, async () => {
        await page.goto(path);
        const results = await analyzeAccessibility(page);
        expect(
          results.violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            targets: violation.nodes.map((node) => node.target),
          })),
          `Unexpected axe violations on ${path}`,
        ).toEqual([]);
      });
    }
  });

  test('@regression Axe detects known critical defects on legacy pages', async ({ page }) => {
    await test.step('The checkboxes page reports unlabelled form controls.', async () => {
      await page.goto('/checkboxes');
      const results = await analyzeAccessibility(page);
      const ids = results.violations.map((violation) => violation.id);
      expect(ids).toContain('label');
    });

    await test.step('The broken images page reports missing image alternatives.', async () => {
      await page.goto('/broken_images');
      const results = await analyzeAccessibility(page);
      const ids = results.violations.map((violation) => violation.id);
      expect(ids).toContain('image-alt');
    });
  });
});
