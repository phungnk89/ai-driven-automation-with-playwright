// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From svg-bar-circle-independence.spec.ts
test.describe('svg-bar-circle-independence', () => {
  test.describe('SVG', () => {
    test('@regression Bar and circle states are independent and result reflects the last action', async ({
      page,
    }) => {
      let apples: import('@playwright/test').Locator;
      let bananas: import('@playwright/test').Locator;
      let circle: import('@playwright/test').Locator;
      let label: import('@playwright/test').Locator;
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/svg and click #bar-apples.', async () => {
        await page.goto('/svg');
        apples = page.locator('#bar-apples');
        bananas = page.locator('#bar-bananas');
        circle = page.locator('#toggle-circle');
        label = page.locator('#circle-label');
        result = page.locator('#result');

        await apples.click();

        // expect: #result reads 'Selected Apples: 120' and #bar-apples fill is '#f55524'.
        await expect(result).toHaveText('Selected Apples: 120');
        await expect(apples).toHaveAttribute('fill', '#f55524');
      });

      await test.step('Click #toggle-circle.', async () => {
        await circle.click();

        // expect: #result reads 'Circle is red'.
        await expect(result).toHaveText('Circle is red');

        // expect: #toggle-circle fill is '#961001' and #circle-label text is 'Clicked'.
        await expect(circle).toHaveAttribute('fill', '#961001');
        await expect(label).toHaveText('Clicked');

        // expect: #bar-apples fill remains '#f55524' (circle click does not clear bar selection).
        await expect(apples).toHaveAttribute('fill', '#f55524');
      });

      await test.step('Click #bar-bananas.', async () => {
        await bananas.click();

        // expect: #result reads 'Selected Bananas: 180'.
        await expect(result).toHaveText('Selected Bananas: 180');

        // expect: #bar-bananas fill is '#f55524' and #bar-apples is reset to '#334bc3'.
        await expect(bananas).toHaveAttribute('fill', '#f55524');
        await expect(apples).toHaveAttribute('fill', '#334bc3');

        // expect: #toggle-circle fill remains '#961001' (bar click does not reset circle state).
        await expect(circle).toHaveAttribute('fill', '#961001');
      });
    });
  });
});

// From svg-circle-label-click.spec.ts
test.describe('svg-circle-label-click', () => {
  test.describe('SVG', () => {
    test('@regression Clicking the circle label area toggles the circle due to pointer-events none', async ({
      page,
    }) => {
      let label: import('@playwright/test').Locator;
      let circle: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
        await page.goto('/svg');
        label = page.locator('#circle-label');
        circle = page.locator('#toggle-circle');

        // expect: #circle-label has pointer-events="none" and text 'Click me'.
        await expect(label).toHaveAttribute('pointer-events', 'none');
        await expect(label).toHaveText('Click me');

        // expect: #result reads 'Nothing selected'.
        await expect(page.locator('#result')).toHaveText('Nothing selected');
      });

      await test.step('Click #circle-label with { force: true } (the click lands on the circle underneath).', async () => {
        // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
        await label.click({ force: true });

        // expect: #result reads 'Circle is red'.
        await expect(page.locator('#result')).toHaveText('Circle is red');

        // expect: #toggle-circle fill becomes '#961001'.
        await expect(circle).toHaveAttribute('fill', '#961001');

        // expect: #circle-label text becomes 'Clicked'.
        await expect(label).toHaveText('Clicked');
      });
    });
  });
});

// From svg-initial-structure.spec.ts
test.describe('svg-initial-structure', () => {
  test.describe('SVG', () => {
    test('@regression Initial SVG structure, attributes, and accessibility', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
        await page.goto('/svg');

        // expect: Page title is 'The Internet' and heading 'SVG' is visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(page.getByRole('heading', { name: 'SVG', level: 3 })).toBeVisible();

        // expect: The paragraph explains the inline SVG chart and namespace-aware locators.
        const paragraph = page.locator('#content .example p').first();
        await expect(paragraph).toContainText('inline SVG chart');
        await expect(paragraph).toContainText('namespace');
        await expect(paragraph).toContainText("local-name()='rect'");

        // expect: #result reads 'Nothing selected'.
        await expect(page.locator('#result')).toHaveText('Nothing selected');

        // expect: There is exactly one svg element, #chart, and it is visible.
        await expect(page.locator('svg')).toHaveCount(1);
        await expect(page.locator('svg#chart')).toBeVisible();
      });

      await test.step('Inspect the SVG root and accessibility metadata.', async () => {
        const chart = page.locator('#chart');

        // expect: #chart has attribute role="img", aria-labelledby="chart-title",
        // viewBox="0 0 420 260", width="420", and height="260".
        await expect(chart).toHaveAttribute('role', 'img');
        await expect(chart).toHaveAttribute('aria-labelledby', 'chart-title');
        await expect(chart).toHaveAttribute('viewBox', '0 0 420 260');
        await expect(chart).toHaveAttribute('width', '420');
        await expect(chart).toHaveAttribute('height', '260');

        // expect: #chart title#chart-title has text 'Fruit sales'; #chart desc count is 0.
        await expect(page.locator('#chart title#chart-title')).toHaveText('Fruit sales');
        await expect(page.locator('#chart desc')).toHaveCount(0);

        // expect: getByRole('img', { name: 'Fruit sales' }) matches exactly 1 element.
        await expect(page.getByRole('img', { name: 'Fruit sales' })).toHaveCount(1);

        // expect: #chart has no tabindex or focusable attribute.
        expect(await chart.getAttribute('tabindex')).toBeNull();
        expect(await chart.getAttribute('focusable')).toBeNull();
      });

      await test.step('Inspect the bar group and bars.', async () => {
        const barsGroup = page.locator('#bars');

        // expect: #bars is a g with transform 'translate(40, 20)'.
        expect(await barsGroup.evaluate((el) => el.tagName.toLowerCase())).toBe('g');
        await expect(barsGroup).toHaveAttribute('transform', 'translate(40, 20)');

        // expect: #chart rect.bar count is 3: #bar-apples, #bar-bananas, #bar-cherries.
        const bars = page.locator('#chart rect.bar');
        await expect(bars).toHaveCount(3);
        expect(await bars.evaluateAll((els) => els.map((el) => el.id))).toEqual([
          'bar-apples',
          'bar-bananas',
          'bar-cherries',
        ]);

        // expect: #bar-apples has x '0', y '80', width '50', height '120', data-label 'Apples', data-value '120'.
        const apples = page.locator('#bar-apples');
        await expect(apples).toHaveAttribute('x', '0');
        await expect(apples).toHaveAttribute('y', '80');
        await expect(apples).toHaveAttribute('width', '50');
        await expect(apples).toHaveAttribute('height', '120');
        await expect(apples).toHaveAttribute('data-label', 'Apples');
        await expect(apples).toHaveAttribute('data-value', '120');

        // expect: #bar-bananas has x '70', y '20', width '50', height '180', data-label 'Bananas', data-value '180'.
        const bananas = page.locator('#bar-bananas');
        await expect(bananas).toHaveAttribute('x', '70');
        await expect(bananas).toHaveAttribute('y', '20');
        await expect(bananas).toHaveAttribute('width', '50');
        await expect(bananas).toHaveAttribute('height', '180');
        await expect(bananas).toHaveAttribute('data-label', 'Bananas');
        await expect(bananas).toHaveAttribute('data-value', '180');

        // expect: #bar-cherries has x '140', y '140', width '50', height '60', data-label 'Cherries', data-value '60'.
        const cherries = page.locator('#bar-cherries');
        await expect(cherries).toHaveAttribute('x', '140');
        await expect(cherries).toHaveAttribute('y', '140');
        await expect(cherries).toHaveAttribute('width', '50');
        await expect(cherries).toHaveAttribute('height', '60');
        await expect(cherries).toHaveAttribute('data-label', 'Cherries');
        await expect(cherries).toHaveAttribute('data-value', '60');

        // expect: All three bars have fill '#334bc3'.
        await expect(bars).toHaveCount(3);
        expect(await bars.evaluateAll((els) => els.map((el) => el.getAttribute('fill')))).toEqual([
          '#334bc3',
          '#334bc3',
          '#334bc3',
        ]);
      });

      await test.step('Inspect the circle, label, and axis texts.', async () => {
        const circle = page.locator('#toggle-circle');

        // expect: #toggle-circle is a circle with cx '330', cy '110', r '45',
        // fill '#abe082', stroke '#192319', stroke-width '2'.
        expect(await circle.evaluate((el) => el.tagName.toLowerCase())).toBe('circle');
        await expect(circle).toHaveAttribute('cx', '330');
        await expect(circle).toHaveAttribute('cy', '110');
        await expect(circle).toHaveAttribute('r', '45');
        await expect(circle).toHaveAttribute('fill', '#abe082');
        await expect(circle).toHaveAttribute('stroke', '#192319');
        await expect(circle).toHaveAttribute('stroke-width', '2');

        // expect: #circle-label textContent is 'Click me' and its pointer-events attribute is 'none'.
        const circleLabel = page.locator('#circle-label');
        await expect(circleLabel).toHaveText('Click me');
        await expect(circleLabel).toHaveAttribute('pointer-events', 'none');

        // expect: #chart text textContents are exactly ['Apples', 'Bananas', 'Cherries', 'Click me'].
        await expect(page.locator('#chart text')).toHaveText([
          'Apples',
          'Bananas',
          'Cherries',
          'Click me',
        ]);

        // expect: No rect, circle, or text elements in #chart have role, tabindex, or inline on* attributes.
        const violations = await page
          .locator('#chart rect, #chart circle, #chart text')
          .evaluateAll((els) =>
            els.flatMap((el) => {
              const issues: string[] = [];
              if (el.hasAttribute('role')) issues.push(`${el.id || el.tagName}:role`);
              if (el.hasAttribute('tabindex')) issues.push(`${el.id || el.tagName}:tabindex`);
              for (const attr of el.getAttributeNames()) {
                if (/^on/i.test(attr)) issues.push(`${el.id || el.tagName}:${attr}`);
              }
              return issues;
            }),
          );
        expect(violations).toEqual([]);

        // expect: #content a count is 0 (no links inside the SVG content area).
        await expect(page.locator('#content a')).toHaveCount(0);
      });
    });
  });
});

// From svg-keyboard-accessibility.spec.ts
test.describe('svg-keyboard-accessibility', () => {
  test.describe('SVG', () => {
    test('@regression SVG shapes are not keyboard operable and have no button semantics', async ({
      page,
    }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
        await page.goto('/svg');

        // expect: #chart is exposed as role="img" named 'Fruit sales'.
        await expect(page.locator('#chart')).toHaveAttribute('role', 'img');
        await expect(page.getByRole('img', { name: 'Fruit sales' })).toHaveCount(1);

        // expect: The three bars and #toggle-circle have no role, no tabindex, and no inline on* handler attributes.
        const violations = await page
          .locator('#chart rect.bar, #toggle-circle')
          .evaluateAll((els) =>
            els.flatMap((el) => {
              const issues: string[] = [];
              if (el.hasAttribute('role')) issues.push(`${el.id}:role`);
              if (el.hasAttribute('tabindex')) issues.push(`${el.id}:tabindex`);
              for (const attr of el.getAttributeNames()) {
                if (/^on/i.test(attr)) issues.push(`${el.id}:${attr}`);
              }
              return issues;
            }),
          );
        expect(violations).toEqual([]);
        await expect(page.locator('#chart rect.bar')).toHaveCount(3);
      });

      await test.step('Press Tab up to five times from the page start, recording document.activeElement each time.', async () => {
        const svgIds = [
          'chart',
          'bar-apples',
          'bar-bananas',
          'bar-cherries',
          'toggle-circle',
          'circle-label',
        ];
        const controls = ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'];
        let controlsFocused = 0;
        for (let i = 0; i < 5; i++) {
          await page.keyboard.press('Tab');
          const active = await page.evaluate(() => {
            const el = document.activeElement as Element | null;
            return {
              tag: el?.tagName ?? '',
              id: el?.id ?? '',
              isSvg: el ? el.namespaceURI === 'http://www.w3.org/2000/svg' : false,
              insideChart: !!el && !!el.closest && el.closest('#chart') !== null,
            };
          });

          // expect: Focus moves through page links/controls and never lands on #chart
          // or any SVG rect/circle element; no SVG element id appears as the active element.
          expect(active.tag === 'BODY' || controls.includes(active.tag)).toBe(true);
          if (controls.includes(active.tag)) {
            controlsFocused += 1;
          }
          expect(active.isSvg).toBe(false);
          expect(active.insideChart).toBe(false);
          expect(svgIds).not.toContain(active.id);
        }
        expect(controlsFocused).toBeGreaterThanOrEqual(1);
      });

      await test.step('Click a blank corner of #chart (5px, 5px) and press Enter, then Space.', async () => {
        const box = await page.locator('#chart').boundingBox();
        expect(box).not.toBeNull();
        await page.mouse.click(box!.x + 5, box!.y + 5);

        const getActiveTag = () =>
          page.evaluate(() => ({
            tag: document.activeElement?.tagName ?? '',
            isSvg: document.activeElement
              ? (document.activeElement as Element).namespaceURI === 'http://www.w3.org/2000/svg'
              : false,
          }));

        // expect: document.activeElement is BODY (not the SVG or a shape).
        let active = await getActiveTag();
        expect(active.tag).toBe('BODY');
        expect(active.isSvg).toBe(false);

        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');

        active = await getActiveTag();
        expect(active.tag).toBe('BODY');

        // expect: #result remains 'Nothing selected'.
        await expect(page.locator('#result')).toHaveText('Nothing selected');

        // expect: All bar fills remain '#334bc3', #toggle-circle fill remains '#abe082',
        // and #circle-label remains 'Click me'.
        await expect(page.locator('#bar-apples')).toHaveAttribute('fill', '#334bc3');
        await expect(page.locator('#bar-bananas')).toHaveAttribute('fill', '#334bc3');
        await expect(page.locator('#bar-cherries')).toHaveAttribute('fill', '#334bc3');
        await expect(page.locator('#toggle-circle')).toHaveAttribute('fill', '#abe082');
        await expect(page.locator('#circle-label')).toHaveText('Click me');
      });
    });
  });
});

// From svg-locator-strategies.spec.ts
test.describe('svg-locator-strategies', () => {
  test.describe('SVG', () => {
    test('@regression Namespace-aware locators resolve SVG shapes and text', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
        await page.goto('/svg');

        // expect: page.locator('#chart rect.bar').count() is 3.
        await expect(page.locator('#chart rect.bar')).toHaveCount(3);

        // expect: page.locator("xpath=//*[local-name()='rect' and @id='bar-apples']").count() is 1.
        await expect(
          page.locator("xpath=//*[local-name()='rect' and @id='bar-apples']"),
        ).toHaveCount(1);

        // expect: page.locator('svg#chart').count() is 1.
        await expect(page.locator('svg#chart')).toHaveCount(1);
      });

      await test.step('Resolve text and accessible-name locators on the fresh page.', async () => {
        // expect: getByRole('img', { name: 'Fruit sales' }).count() is 1.
        await expect(page.getByRole('img', { name: 'Fruit sales' })).toHaveCount(1);

        // expect: getByText('Click me').count() is 1,
        // and getByText('Apples'), getByText('Bananas'), getByText('Cherries') each count 1.
        await expect(page.getByText('Click me')).toHaveCount(1);
        await expect(page.getByText('Apples')).toHaveCount(1);
        await expect(page.getByText('Bananas')).toHaveCount(1);
        await expect(page.getByText('Cherries')).toHaveCount(1);

        // expect: page.locator('#chart text').allTextContents() equals ['Apples', 'Bananas', 'Cherries', 'Click me'].
        await expect(page.locator('#chart text')).toHaveText([
          'Apples',
          'Bananas',
          'Cherries',
          'Click me',
        ]);
      });

      await test.step('Read SVG DOM properties of #bar-apples.', async () => {
        // expect: tagName is 'rect', namespaceURI is 'http://www.w3.org/2000/svg',
        // data-label is 'Apples', data-value is '120'.
        const props = await page.locator('#bar-apples').evaluate((el) => ({
          tagName: el.tagName,
          namespaceURI: el.namespaceURI,
          dataLabel: el.getAttribute('data-label'),
          dataValue: el.getAttribute('data-value'),
        }));
        expect(props).toEqual({
          tagName: 'rect',
          namespaceURI: 'http://www.w3.org/2000/svg',
          dataLabel: 'Apples',
          dataValue: '120',
        });

        // expect: Its getBBox() is x 0, y 80, width 50, height 120.
        const bbox = await page.locator('#bar-apples').evaluate((el) => {
          const b = (el as SVGGraphicsElement).getBBox();
          return { x: b.x, y: b.y, width: b.width, height: b.height };
        });
        expect(bbox).toEqual({ x: 0, y: 80, width: 50, height: 120 });
      });
    });
  });
});

// From svg-non-target-clicks.spec.ts
test.describe('svg-non-target-clicks', () => {
  test.describe('SVG', () => {
    test('@regression Clicking axis labels and blank SVG areas changes nothing', async ({
      page,
    }) => {
      let apples: import('@playwright/test').Locator;
      let bananas: import('@playwright/test').Locator;
      let cherries: import('@playwright/test').Locator;
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/svg and click #bar-apples.', async () => {
        await page.goto('/svg');
        apples = page.locator('#bar-apples');
        bananas = page.locator('#bar-bananas');
        cherries = page.locator('#bar-cherries');
        result = page.locator('#result');

        await apples.click();

        // expect: #result reads 'Selected Apples: 120' and #bar-apples fill is '#f55524'.
        await expect(result).toHaveText('Selected Apples: 120');
        await expect(apples).toHaveAttribute('fill', '#f55524');
      });

      await test.step("Click the #chart text element with text 'Apples' (axis label).", async () => {
        await page.locator('#chart text', { hasText: 'Apples' }).click();

        // expect: #result still reads 'Selected Apples: 120'.
        await expect(result).toHaveText('Selected Apples: 120');

        // expect: #bar-apples fill stays '#f55524' and the other bars stay '#334bc3'.
        await expect(apples).toHaveAttribute('fill', '#f55524');
        await expect(bananas).toHaveAttribute('fill', '#334bc3');
        await expect(cherries).toHaveAttribute('fill', '#334bc3');
      });

      await test.step('Click a blank point inside the SVG near its top-left corner (5px, 5px offset via mouse click using #chart bounding box).', async () => {
        const box = await page.locator('#chart').boundingBox();
        expect(box).not.toBeNull();
        await page.mouse.click(box!.x + 5, box!.y + 5);

        // expect: #result still reads 'Selected Apples: 120'.
        await expect(result).toHaveText('Selected Apples: 120');

        // expect: All bar fills are unchanged.
        await expect(apples).toHaveAttribute('fill', '#f55524');
        await expect(bananas).toHaveAttribute('fill', '#334bc3');
        await expect(cherries).toHaveAttribute('fill', '#334bc3');
      });
    });
  });
});

// From svg-reload-reset.spec.ts
test.describe('svg-reload-reset', () => {
  test.describe('SVG', () => {
    test('@regression Reload resets all SVG visual state and result text', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/svg, click #bar-cherries, then click #toggle-circle.', async () => {
        await page.goto('/svg');
        const cherries = page.locator('#bar-cherries');
        const circle = page.locator('#toggle-circle');
        const label = page.locator('#circle-label');

        await cherries.click();
        await circle.click();

        // expect: #result reads 'Circle is red'.
        await expect(page.locator('#result')).toHaveText('Circle is red');

        // expect: #bar-cherries fill is '#f55524'.
        await expect(cherries).toHaveAttribute('fill', '#f55524');

        // expect: #toggle-circle fill is '#961001' and #circle-label text is 'Clicked'.
        await expect(circle).toHaveAttribute('fill', '#961001');
        await expect(label).toHaveText('Clicked');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: #result reads 'Nothing selected'.
        await expect(page.locator('#result')).toHaveText('Nothing selected');

        // expect: All three bars have fill '#334bc3'.
        await expect(page.locator('#bar-apples')).toHaveAttribute('fill', '#334bc3');
        await expect(page.locator('#bar-bananas')).toHaveAttribute('fill', '#334bc3');
        await expect(page.locator('#bar-cherries')).toHaveAttribute('fill', '#334bc3');

        // expect: #toggle-circle fill is '#abe082' and #circle-label text is 'Click me'.
        await expect(page.locator('#toggle-circle')).toHaveAttribute('fill', '#abe082');
        await expect(page.locator('#circle-label')).toHaveText('Click me');
      });
    });
  });
});

// From svg-select-bars.spec.ts
test.describe('svg-select-bars', () => {
  test.describe('SVG', () => {
    test('@regression Selecting each bar updates result, highlight, and clears the previous selection', async ({
      page,
    }) => {
      let apples: import('@playwright/test').Locator;
      let bananas: import('@playwright/test').Locator;
      let cherries: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
        await page.goto('/svg');
        apples = page.locator('#bar-apples');
        bananas = page.locator('#bar-bananas');
        cherries = page.locator('#bar-cherries');

        // expect: #result reads 'Nothing selected' and all bars have fill '#334bc3'.
        await expect(page.locator('#result')).toHaveText('Nothing selected');
        await expect(apples).toHaveAttribute('fill', '#334bc3');
        await expect(bananas).toHaveAttribute('fill', '#334bc3');
        await expect(cherries).toHaveAttribute('fill', '#334bc3');
      });

      await test.step('Click #bar-apples.', async () => {
        await apples.click();

        // expect: #result reads 'Selected Apples: 120'.
        await expect(page.locator('#result')).toHaveText('Selected Apples: 120');

        // expect: #bar-apples fill is '#f55524'.
        await expect(apples).toHaveAttribute('fill', '#f55524');

        // expect: #bar-bananas and #bar-cherries fills remain '#334bc3'.
        await expect(bananas).toHaveAttribute('fill', '#334bc3');
        await expect(cherries).toHaveAttribute('fill', '#334bc3');
      });

      await test.step('Click #bar-bananas.', async () => {
        await bananas.click();

        // expect: #result reads 'Selected Bananas: 180'.
        await expect(page.locator('#result')).toHaveText('Selected Bananas: 180');

        // expect: #bar-bananas fill is '#f55524'.
        await expect(bananas).toHaveAttribute('fill', '#f55524');

        // expect: #bar-apples and #bar-cherries fills are reset to '#334bc3'.
        await expect(apples).toHaveAttribute('fill', '#334bc3');
        await expect(cherries).toHaveAttribute('fill', '#334bc3');
      });

      await test.step('Click #bar-cherries.', async () => {
        await cherries.click();

        // expect: #result reads 'Selected Cherries: 60'.
        await expect(page.locator('#result')).toHaveText('Selected Cherries: 60');

        // expect: #bar-cherries fill is '#f55524'.
        await expect(cherries).toHaveAttribute('fill', '#f55524');

        // expect: #bar-apples and #bar-bananas fills are '#334bc3'.
        await expect(apples).toHaveAttribute('fill', '#334bc3');
        await expect(bananas).toHaveAttribute('fill', '#334bc3');

        // expect: Exactly one bar has fill '#f55524'.
        expect(
          await page
            .locator('#chart rect.bar')
            .evaluateAll((els) => els.filter((el) => el.getAttribute('fill') === '#f55524').length),
        ).toBe(1);
      });
    });
  });
});

// From svg-toggle-circle.spec.ts
test.describe('svg-toggle-circle', () => {
  test.describe('SVG', () => {
    test('@regression Circle click toggles colour, label, and result message', async ({ page }) => {
      let circle: import('@playwright/test').Locator;
      let label: import('@playwright/test').Locator;
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
        await page.goto('/svg');
        circle = page.locator('#toggle-circle');
        label = page.locator('#circle-label');
        result = page.locator('#result');

        // expect: #toggle-circle fill is '#abe082', #circle-label text is 'Click me',
        // and #result reads 'Nothing selected'.
        await expect(circle).toHaveAttribute('fill', '#abe082');
        await expect(label).toHaveText('Click me');
        await expect(result).toHaveText('Nothing selected');
      });

      await test.step('Click #toggle-circle once.', async () => {
        await circle.click();

        // expect: #toggle-circle fill becomes '#961001'.
        await expect(circle).toHaveAttribute('fill', '#961001');

        // expect: #circle-label text becomes 'Clicked'.
        await expect(label).toHaveText('Clicked');

        // expect: #result reads 'Circle is red'.
        await expect(result).toHaveText('Circle is red');
      });

      await test.step('Click #toggle-circle a second time.', async () => {
        await circle.click();

        // expect: #toggle-circle fill returns to '#abe082'.
        await expect(circle).toHaveAttribute('fill', '#abe082');

        // expect: #circle-label text returns to 'Click me'.
        await expect(label).toHaveText('Click me');

        // expect: #result reads 'Circle is green'.
        await expect(result).toHaveText('Circle is green');
      });

      await test.step('Click #toggle-circle a third time.', async () => {
        await circle.click();

        // expect: #toggle-circle fill is '#961001', #circle-label text is 'Clicked',
        // and #result reads 'Circle is red'.
        await expect(circle).toHaveAttribute('fill', '#961001');
        await expect(label).toHaveText('Clicked');
        await expect(result).toHaveText('Circle is red');
      });
    });
  });
});
