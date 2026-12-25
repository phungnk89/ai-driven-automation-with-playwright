// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From hash-and-keyboard.spec.ts
test.describe('hash-and-keyboard', () => {
  test.describe('Floating menu behavior', () => {
    test('@regression Direct hash URL and keyboard activation', async ({ page }) => {
      const menu = page.locator('#menu');
      const aboutLink = page.locator("#menu a[href='#about']");
      const heading = page.getByRole('heading', { name: 'Floating Menu', level: 3 });
      const expectMenuTop = async (expected: number, tolerance = 4) => {
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.y - expected) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(tolerance);
      };

      await test.step('Navigate directly to https://the-internet.herokuapp.com/floating_menu#about.', async () => {
        await page.goto('/floating_menu#about');

        // expect: location.hash is '#about' and window.scrollY is 0.
        expect(await page.evaluate(() => location.hash)).toBe('#about');
        expect(await page.evaluate(() => window.scrollY)).toBe(0);

        // expect: Heading 'Floating Menu' is visible and #menu is at its initial position (top about 99 px).
        await expect(heading).toBeVisible();
        await expectMenuTop(99, 5);
      });

      await test.step("Scroll to y=1200, focus the About link (#menu a[href='#about']) and press Enter.", async () => {
        await page.evaluate(() => {
          window.scrollTo(0, 1200);
          (window as unknown as { __aboutClicks: number }).__aboutClicks = 0;
          const link = document.querySelector("#menu a[href='#about']");
          link?.addEventListener('click', () => {
            (window as unknown as { __aboutClicks: number }).__aboutClicks += 1;
          });
        });
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(1200);
        await expectMenuTop(70);

        await aboutLink.focus();
        await expect(aboutLink).toBeFocused();
        await page.keyboard.press('Enter');

        // expect: location.hash becomes '#about'.
        await expect.poll(() => page.evaluate(() => location.hash)).toBe('#about');

        // expect: window.scrollY remains about 1200 and the menu stays pinned at top about 70 px.
        await expect
          .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - 1200), {
            timeout: 5000,
          })
          .toBeLessThanOrEqual(3);
        await expect(menu).toBeVisible();
        await expectMenuTop(70);

        // expect: Focus was accepted by the link and activation worked from the keyboard.
        await expect(aboutLink).toBeFocused();
        expect(
          await page.evaluate(
            () => (window as unknown as { __aboutClicks?: number }).__aboutClicks,
          ),
        ).toBe(1);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Floating menu behavior', () => {
    test('@regression Initial page layout and menu structure', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/floating_menu.', async () => {
        await page.goto('/floating_menu');

        // expect: Page title is 'The Internet' and heading 'Floating Menu' is visible.
        await expect(page).toHaveTitle('The Internet');
        const heading = page.getByRole('heading', { name: 'Floating Menu', level: 3 });
        await expect(heading).toBeVisible();

        // expect: Paragraph content (10 long lorem paragraphs) is present below the heading.
        const paragraphs = page.locator('.example .row .scroll p');
        await expect(paragraphs).toHaveCount(10);
        await expect(paragraphs.first()).toBeVisible();
        const headingBox = await heading.boundingBox();
        const firstParagraphBox = await paragraphs.first().boundingBox();
        expect(headingBox).not.toBeNull();
        expect(firstParagraphBox).not.toBeNull();
        expect(firstParagraphBox!.y).toBeGreaterThan(headingBox!.y + headingBox!.height - 1);

        // expect: Header home link, skip link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        const homeLink = page.locator('a.home-link');
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');
        await expect(skipLink).toBeVisible();
        await expect(skipLink).toHaveAttribute('href', '#content');
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });

      await test.step('Inspect #menu and its links.', async () => {
        const menu = page.locator('#menu');
        await expect(menu).toBeVisible();

        // expect: #menu is visible and contains exactly four links in order: Home (#home), News (#news), Contact (#contact), About (#about).
        const links = menu.locator('a');
        await expect(links).toHaveCount(4);
        expect(
          await links.evaluateAll((els) =>
            els.map((el) => ({ text: el.textContent?.trim(), href: el.getAttribute('href') })),
          ),
        ).toEqual([
          { text: 'Home', href: '#home' },
          { text: 'News', href: '#news' },
          { text: 'Contact', href: '#contact' },
          { text: 'About', href: '#about' },
        ]);

        // expect: Computed style of #menu shows position absolute, left 30%, z-index 100.
        const menuStyle = await menu.evaluate((el) => {
          const computed = getComputedStyle(el);
          const rules: string[] = [];
          for (const sheet of Array.from(document.styleSheets)) {
            try {
              for (const rule of Array.from(sheet.cssRules) as CSSStyleRule[]) {
                if (rule.selectorText === '#menu') rules.push(rule.style.cssText);
              }
            } catch {
              // ignore stylesheets that cannot be inspected
            }
          }
          return {
            position: computed.position,
            zIndex: computed.zIndex,
            rules: rules.join('; '),
          };
        });
        expect(menuStyle.position).toBe('absolute');
        expect(menuStyle.zIndex).toBe('100');
        expect(menuStyle.rules).toContain('left: 30%');

        // expect: Each link is visible with white background, ~96x32 px size and all four links are fully inside the viewport.
        const viewport = page.viewportSize();
        expect(viewport).toEqual({ width: 1280, height: 720 });
        await expect(links).toHaveCount(4);
        for (let i = 0; i < 4; i++) {
          const link = links.nth(i);
          await expect(link).toBeVisible();
          const box = await link.boundingBox();
          expect(box).not.toBeNull();
          expect(box!.width).toBeGreaterThan(90);
          expect(box!.width).toBeLessThan(102);
          expect(box!.height).toBeGreaterThan(28);
          expect(box!.height).toBeLessThan(36);
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.y).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width);
          expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height);
          expect(await link.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
            'rgb(255, 255, 255)',
          );
        }

        // expect: At 1280x720 the #menu box top is about 99 px and its inline style top is '0px'.
        const menuBox = await menu.boundingBox();
        expect(menuBox).not.toBeNull();
        expect(Math.abs(menuBox!.y - 99)).toBeLessThanOrEqual(4);
        await expect(menu).toHaveAttribute('style', /top:\s*0px/);
        expect(await menu.evaluate((el) => (el as HTMLElement).style.top)).toBe('0px');

        // expect: No elements with ids home, news, contact or about exist in the document.
        expect(
          await page.evaluate(() =>
            ['home', 'news', 'contact', 'about'].filter(
              (id) => document.getElementById(id) !== null,
            ),
          ),
        ).toEqual([]);
      });
    });
  });
});

// From link-clicks-hash.spec.ts
test.describe('link-clicks-hash', () => {
  test.describe('Floating menu behavior', () => {
    test('@regression Menu link clicks update the hash without scrolling the page', async ({
      page,
    }) => {
      const menu = page.locator('#menu');
      const links = menu.locator('a');
      const heading = page.getByRole('heading', { name: 'Floating Menu', level: 3 });
      const expectMenuTop = async (expected: number, tolerance = 4) => {
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.y - expected) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(tolerance);
      };
      const expectScrollAt1200 = async () => {
        await expect
          .poll(
            async () => {
              const scrollY = await page.evaluate(() => window.scrollY);
              return Math.abs(scrollY - 1200);
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(3);
      };
      const expectAllLinksClickable = async () => {
        for (let i = 0; i < 4; i++) {
          const link = links.nth(i);
          await expect(link).toBeVisible();
          await expect(link).toBeInViewport();
        }
      };

      await test.step("Navigate to /floating_menu, scroll to y=1200, wait for the menu to stick, then click 'News' in #menu.", async () => {
        await page.goto('/floating_menu');
        await page.evaluate(() => {
          (window as unknown as { __noReloadMarker: string }).__noReloadMarker = 'kept';
          window.scrollTo(0, 1200);
        });
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(1200);
        await expectMenuTop(70);

        await menu.getByRole('link', { name: 'News', exact: true }).click();

        // expect: location.hash becomes '#news'.
        await expect.poll(() => page.evaluate(() => location.hash)).toBe('#news');

        // expect: window.scrollY stays at about 1200 (no scroll jump because #news does not exist).
        await expectScrollAt1200();

        // expect: Menu remains visible with top about 70 px and no page reload occurs.
        await expect(menu).toBeVisible();
        await expectMenuTop(70);
        expect(
          await page.evaluate(
            () => (window as unknown as { __noReloadMarker?: string }).__noReloadMarker,
          ),
        ).toBe('kept');
      });

      await test.step("Click 'Contact', then 'About', then 'Home' in #menu.", async () => {
        const clicks: Array<{ name: string; hash: string }> = [
          { name: 'Contact', hash: '#contact' },
          { name: 'About', hash: '#about' },
          { name: 'Home', hash: '#home' },
        ];
        for (const { name, hash } of clicks) {
          await menu.getByRole('link', { name, exact: true }).click();

          // expect: location.hash becomes '#contact', then '#about', then '#home' respectively.
          await expect.poll(() => page.evaluate(() => location.hash)).toBe(hash);

          // expect: After each click window.scrollY stays about 1200 and the menu stays visible at top about 70 px.
          await expectScrollAt1200();
          await expect(menu).toBeVisible();
          await expectMenuTop(70);

          // expect: Each link remains fully visible and clickable.
          await expectAllLinksClickable();
          expect(
            await page.evaluate(
              () => (window as unknown as { __noReloadMarker?: string }).__noReloadMarker,
            ),
          ).toBe('kept');
        }

        await expect(heading).not.toBeInViewport();
      });
    });
  });
});

// From mouse-wheel-scroll.spec.ts
test.describe('mouse-wheel-scroll', () => {
  test.describe('Floating menu behavior', () => {
    test('@regression Real mouse wheel scrolling keeps the menu floating', async ({ page }) => {
      const menu = page.locator('#menu');
      const links = menu.locator('a');
      const expectMenuTop = async (expected: number, tolerance = 4) => {
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.y - expected) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(tolerance);
      };
      const expectLinksInViewport = async () => {
        for (let i = 0; i < 4; i++) {
          const link = links.nth(i);
          await expect(link).toBeVisible();
          await expect(link).toBeInViewport();
          const box = await link.boundingBox();
          expect(box).not.toBeNull();
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.y).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
          expect(box!.y + box!.height).toBeLessThanOrEqual(720);
        }
      };

      await test.step('Navigate to /floating_menu and move the mouse over the page content, then call page.mouse.wheel(0, 1200).', async () => {
        await page.goto('/floating_menu');
        await page.mouse.move(640, 400);
        await page.mouse.wheel(0, 1200);

        // expect: window.scrollY becomes greater than 1000.
        await expect
          .poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 })
          .toBeGreaterThan(1000);

        // expect: #menu remains visible and its top is about 70 px from the viewport top.
        await expect(menu).toBeVisible();
        await expect(menu).toBeInViewport();
        await expectMenuTop(70);

        // expect: All four menu links are still visible within the viewport.
        await expectLinksInViewport();
      });

      await test.step('Wheel back up (page.mouse.wheel(0, -1500)) and wait for scroll to settle.', async () => {
        await page.mouse.wheel(0, -1500);

        // expect: window.scrollY returns to 0.
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0);

        // expect: Menu top returns to about 99 px and inline style top is '0px'.
        await expectMenuTop(99, 5);
        await expect
          .poll(() => menu.evaluate((el) => (el as HTMLElement).style.top), { timeout: 5000 })
          .toBe('0px');
      });
    });
  });
});

// From narrow-viewport.spec.ts
test.describe('narrow-viewport', () => {
  test.describe('Floating menu behavior', () => {
    test('@regression Narrow 375x667 viewport wraps the menu without horizontal overflow', async ({
      page,
    }) => {
      const menu = page.locator('#menu');
      const links = menu.locator('a');
      const expectLinksInsideViewport = async () => {
        for (let i = 0; i < 4; i++) {
          const link = links.nth(i);
          await expect(link).toBeVisible();
          const box = await link.boundingBox();
          expect(box).not.toBeNull();
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.y).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(375);
          expect(box!.y + box!.height).toBeLessThanOrEqual(667);
        }
      };

      await test.step('Set viewport to 375x667, navigate to /floating_menu and inspect #menu.', async () => {
        await page.setViewportSize({ width: 375, height: 667 });
        await page.goto('/floating_menu');

        // expect: #menu renders as a ~261x84 px box near x≈113, y≈99 with the four links wrapping into two rows of two.
        await expect(menu).toBeVisible();
        const menuBox = await menu.boundingBox();
        expect(menuBox).not.toBeNull();
        expect(Math.abs(menuBox!.width - 261)).toBeLessThanOrEqual(10);
        expect(Math.abs(menuBox!.height - 84)).toBeLessThanOrEqual(6);
        expect(Math.abs(menuBox!.x - 113)).toBeLessThanOrEqual(10);
        expect(Math.abs(menuBox!.y - 99)).toBeLessThanOrEqual(5);
        const linkBoxes = await links.evaluateAll((els) =>
          els.map((el) => {
            const rect = el.getBoundingClientRect();
            return { top: rect.top, left: rect.left, text: el.textContent?.trim() };
          }),
        );
        expect(linkBoxes.map((item) => item.text)).toEqual(['Home', 'News', 'Contact', 'About']);
        const rowTops = Array.from(new Set(linkBoxes.map((item) => Math.round(item.top))));
        expect(rowTops).toHaveLength(2);
        expect(Math.abs(linkBoxes[0].top - linkBoxes[1].top)).toBeLessThanOrEqual(1);
        expect(Math.abs(linkBoxes[2].top - linkBoxes[3].top)).toBeLessThanOrEqual(1);
        expect(linkBoxes[2].top).toBeGreaterThan(linkBoxes[0].top);

        // expect: All four links (Home, News, Contact, About) are fully inside the 375 px viewport.
        await expectLinksInsideViewport();

        // expect: document.documentElement.scrollWidth is 375 (no horizontal overflow).
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
      });

      await test.step("Scroll to y=1500, wait for repositioning, and click 'Contact'.", async () => {
        await page.evaluate(() => window.scrollTo(0, 1500));
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(1500);

        // expect: After scrolling the menu stays visible with top about 71 px and all links still inside the viewport.
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.y - 71) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(5);
        await expect(menu).toBeVisible();
        await expectLinksInsideViewport();

        await menu.getByRole('link', { name: 'Contact', exact: true }).click();

        // expect: Clicking Contact sets location.hash to '#contact' while window.scrollY stays about 1498 and the menu stays visible.
        await expect.poll(() => page.evaluate(() => location.hash)).toBe('#contact');
        await expect
          .poll(
            async () => {
              const scrollY = await page.evaluate(() => window.scrollY);
              return Math.abs(scrollY - 1500);
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(5);
        await expect(menu).toBeVisible();
        await expect(menu).toBeInViewport();
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.y - 71) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(5);
        await expectLinksInsideViewport();
      });
    });
  });
});

// From resize-reposition.spec.ts
test.describe('resize-reposition', () => {
  test.describe('Floating menu behavior', () => {
    test('@regression Resizing the desktop viewport keeps the menu usable', async ({ page }) => {
      const menu = page.locator('#menu');
      const links = menu.locator('a');

      const expectMenuTop = async (expected: number, tolerance = 5) => {
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.y - expected) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(tolerance);
      };
      const expectMenuX = async (expected: number, tolerance = 15) => {
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.x - expected) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(tolerance);
      };
      const expectLinksInsideViewport = async (width: number, height: number) => {
        for (let i = 0; i < 4; i++) {
          const link = links.nth(i);
          await expect(link).toBeVisible();
          const box = await link.boundingBox();
          expect(box).not.toBeNull();
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.y).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(width);
          expect(box!.y + box!.height).toBeLessThanOrEqual(height);
        }
      };

      await test.step('Navigate to /floating_menu at 1280x720, scroll to y=1225 and verify the menu is pinned.', async () => {
        await page.setViewportSize({ width: 1280, height: 720 });
        await page.goto('/floating_menu');
        await page.evaluate(() => window.scrollTo(0, 1225));
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(1225);

        // expect: #menu is visible at top about 70 px with x about 440.
        await expect(menu).toBeVisible();
        await expectMenuTop(70);
        await expectMenuX(440);
      });

      await test.step('Resize the viewport to 800x600 (page.setViewportSize) and wait for stickyfloat resize handling.', async () => {
        await page.setViewportSize({ width: 800, height: 600 });

        // expect: #menu remains visible and all four links are fully inside the viewport.
        await expect(menu).toBeVisible();

        // expect: Menu x repositions to about 240 px (left 30% of 800) and its top stays about 70 px.
        // Wait for stickyfloat's resize handler to reposition the menu before checking link bounds.
        await expectMenuX(240);
        await expectMenuTop(70);
        await expectLinksInsideViewport(800, 600);

        // expect: document.documentElement.scrollWidth equals 800 (no horizontal overflow).
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(800);
      });

      await test.step('Scroll to y=2500 and then back to y=0.', async () => {
        await page.evaluate(() => window.scrollTo(0, 2500));
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(2500);

        // expect: At y=2500 the menu is still pinned at top about 70 px and x about 240 px.
        await expectMenuTop(70);
        await expectMenuX(240);
        await expect(menu).toBeInViewport();

        await page.evaluate(() => window.scrollTo(0, 0));
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0);

        // expect: At y=0 the menu returns to its natural top position (about 99 px) and remains fully visible.
        await expectMenuTop(99, 5);
        await expect(menu).toBeVisible();
        await expectLinksInsideViewport(800, 600);
      });
    });
  });
});

// From scroll-boundaries.spec.ts
test.describe('scroll-boundaries', () => {
  test.describe('Floating menu behavior', () => {
    test('@regression Menu stays visible at maximum scroll and restores at top', async ({
      page,
    }) => {
      const menu = page.locator('#menu');
      const links = menu.locator('a');
      const heading = page.getByRole('heading', { name: 'Floating Menu', level: 3 });
      const expectMenuTop = async (expected: number, tolerance = 4) => {
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.y - expected) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(tolerance);
      };

      await test.step('Navigate to /floating_menu and scroll to the very bottom (window.scrollTo(0, document.documentElement.scrollHeight)).', async () => {
        await page.goto('/floating_menu');
        const maxScroll = await page.evaluate(() => {
          window.scrollTo(0, document.documentElement.scrollHeight);
          return document.documentElement.scrollHeight - window.innerHeight;
        });

        // expect: window.scrollY equals the maximum scroll offset (scrollHeight - innerHeight, about 4685 at 1280x720).
        await expect
          .poll(
            async () => {
              const scrollY = await page.evaluate(() => window.scrollY);
              return Math.abs(scrollY - maxScroll);
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(2);
        expect(maxScroll).toBeGreaterThan(4000);

        // expect: #menu remains fully in the viewport with top about 70 px and inline style top about 4655.6 px.
        await expect(menu).toBeInViewport();
        await expectMenuTop(70);
        const box = await menu.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
        expect(box!.y + box!.height).toBeLessThanOrEqual(720);
        await expect
          .poll(
            async () => {
              const result = await menu.evaluate((el) => ({
                top: parseFloat((el as HTMLElement).style.top),
                scrollY: window.scrollY,
              }));
              return Math.abs(result.top - (result.scrollY - 29.4));
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(3);
        // Document height varies across loads because the longer lorem ipsum paragraphs are randomized,
        // so derive the expected pinned top from the actual maximum scroll offset (scrollY - 29.4).
        await expect
          .poll(
            async () =>
              Math.abs(
                parseFloat(await menu.evaluate((el) => (el as HTMLElement).style.top)) -
                  (maxScroll - 29.4),
              ),
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(3);

        // expect: All four links are still visible and the footer 'Elemental Selenium' and 'Sauce Labs' links are in the document.
        for (let i = 0; i < 4; i++) {
          await expect(links.nth(i)).toBeVisible();
          await expect(links.nth(i)).toBeInViewport();
        }
        const footer = page.locator('#page-footer');
        await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
        await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
      });

      await test.step('Scroll back to y=0 and wait for repositioning.', async () => {
        await page.evaluate(() => window.scrollTo(0, 0));

        // expect: window.scrollY is 0.
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0);

        // expect: #menu inline style top resets to '0px' and its bounding box top returns to about 99 px.
        await expect
          .poll(() => menu.evaluate((el) => (el as HTMLElement).style.top), { timeout: 5000 })
          .toBe('0px');
        await expectMenuTop(99, 5);

        // expect: Menu heading 'Floating Menu' is visible again.
        await expect(heading).toBeVisible();
        await expect(heading).toBeInViewport();
      });
    });
  });
});

// From sticky-on-scroll.spec.ts
test.describe('sticky-on-scroll', () => {
  test.describe('Floating menu behavior', () => {
    test('@regression Menu stays pinned near viewport top while scrolling down', async ({
      page,
    }) => {
      const menu = page.locator('#menu');
      const links = menu.locator('a');
      const heading = page.getByRole('heading', { name: 'Floating Menu', level: 3 });
      const expectMenuTop = async (expected: number, tolerance = 4) => {
        await expect
          .poll(
            async () => {
              const box = await menu.boundingBox();
              return box ? Math.abs(box.y - expected) : Number.POSITIVE_INFINITY;
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(tolerance);
      };

      let initialBox: { x: number; y: number; width: number; height: number } | null;
      let box: { x: number; y: number; width: number; height: number } | null;

      await test.step('Navigate to /floating_menu and record the menu bounding box at scrollY 0.', async () => {
        await page.goto('/floating_menu');
        initialBox = await menu.boundingBox();
        expect(initialBox).not.toBeNull();

        // expect: #menu is in viewport with top about 99 px at 1280x720.
        await expect(menu).toBeInViewport();
        expect(Math.abs(initialBox!.y - 99)).toBeLessThanOrEqual(4);
      });

      await test.step('Scroll to y=500 (window.scrollTo(0, 500)) and wait for stickyfloat to reposition.', async () => {
        await page.evaluate(() => window.scrollTo(0, 500));

        // expect: window.scrollY is 500.
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(500);

        // expect: #menu remains visible (toBeInViewport) and each link remains fully visible.
        await expect(menu).toBeInViewport();
        for (let i = 0; i < 4; i++) {
          const link = links.nth(i);
          await expect(link).toBeVisible();
          const box = await link.boundingBox();
          expect(box).not.toBeNull();
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.y).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
          expect(box!.y + box!.height).toBeLessThanOrEqual(720);
        }

        // expect: Menu bounding box top is now about 70 px from the viewport top (not 99-500).
        await expectMenuTop(70);
        box = await menu.boundingBox();
        expect(box!.y).toBeGreaterThan(65);
        expect(box!.y).toBeLessThan(75);

        // expect: #menu inline style top is about 470.6 px (scrollY - ~29.4).
        await expect
          .poll(
            async () => {
              const top = await menu.evaluate((el) => (el as HTMLElement).style.top);
              return Math.abs(parseFloat(top) - 470.6);
            },
            { timeout: 5000 },
          )
          .toBeLessThanOrEqual(3);
      });

      await test.step('Scroll to y=2000 and then y=4000, waiting briefly after each.', async () => {
        for (const y of [2000, 4000]) {
          await page.evaluate((targetY) => window.scrollTo(0, targetY), y);
          await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(y);

          // expect: Menu top stays about 70 px from the viewport top at both positions.
          await expectMenuTop(70);

          // expect: Menu x position stays about 440 px and heading 'Floating Menu' is scrolled out of view.
          box = await menu.boundingBox();
          expect(box).not.toBeNull();
          expect(Math.abs(box!.x - 440)).toBeLessThanOrEqual(15);
          expect(Math.abs(box!.x - initialBox!.x)).toBeLessThanOrEqual(3);
          await expect(heading).not.toBeInViewport();

          // expect: All four menu links remain clickable and visible.
          for (let i = 0; i < 4; i++) {
            const link = links.nth(i);
            await expect(link).toBeVisible();
            await expect(link).toBeInViewport();
            const linkBox = await link.boundingBox();
            expect(linkBox).not.toBeNull();
            expect(linkBox!.x).toBeGreaterThanOrEqual(0);
            expect(linkBox!.y).toBeGreaterThanOrEqual(0);
            expect(linkBox!.x + linkBox!.width).toBeLessThanOrEqual(1280);
            expect(linkBox!.y + linkBox!.height).toBeLessThanOrEqual(720);
          }
        }
      });
    });
  });
});
