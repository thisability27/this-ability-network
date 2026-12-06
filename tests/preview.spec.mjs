import { expect, test } from '@playwright/test';
import axe from 'axe-core';

const years = ['2026', '2024', '2018', '2017'];
const standards = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
const languages = [
  {
    code: 'en', events: 'Events',
    countries: { 'united-states': 'U.S. Headquarters', 'south-korea': 'Korea Chapter' },
    firstMention: 'the Republic of Korea (South Korea; hereafter “Korea”)',
  },
  {
    code: 'ko', events: '행사',
    countries: { 'united-states': '미국 본부', 'south-korea': '한국 지부' },
    firstMention: '대한민국(이하 한국)',
  },
];

const links = (locator) => locator.evaluateAll((list) => list.map((a) => [a.textContent.trim(), a.getAttribute('href')]));
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

const sites = [
  { site: 'production', base: '/', preview: false, logos: ['old'] },
  { site: 'preview', base: '/preview/', preview: true, logos: ['old', 'new'] },
];

for (const { site, base } of sites) {
  test(`${site} root keeps the saved language, query and fragment`, async ({ context }) => {
    for (const language of ['en', 'ko']) {
      const page = await context.newPage();
      await page.addInitScript((saved) => localStorage.setItem('tao-lang', saved), language);
      await page.goto(`${base}?source=bookmark#network`);
      await expect(page).toHaveURL(new RegExp(`${base}${language}/\\?source=bookmark#network$`));
      await expect(page.locator('#network')).toHaveCount(1);
      await page.close();
    }
  });
}

for (const { site, base, preview, logos } of sites) for (const { code, events, countries, firstMention } of languages) {
  const root = `${base}${code}/`;
  const detail = `${root}events/2024-10th-anniversary/`;

  test.describe(`${code} ${site} header`, () => {
    for (const width of [1280, 827, 320]) {
      test(`top items share one hover menu and stay links at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(detail);
        const triggers = page.locator('[data-tao-menu-trigger]');
        const panel = page.locator('#tao-home-links');
        await expect(triggers).toHaveCount(4);

        for (let index = 0; index < 3; index += 1) {
          await page.mouse.move(width - 1, 790);
          await page.goto(detail);
          const trigger = triggers.nth(index);
          const href = await trigger.evaluate((element) => element.href);
          await expect(trigger).not.toHaveAttribute('aria-expanded');
          await expect(trigger).not.toHaveAttribute('aria-controls');
          await expect(panel).toHaveAttribute('inert');

          await trigger.focus();
          await page.keyboard.press('ArrowDown');
          await expect(panel).toHaveAttribute('inert');

          await trigger.hover();
          await expect(panel).not.toHaveAttribute('inert');
          await expect(panel).toHaveCSS('opacity', '1');
          await expect(trigger).toHaveCSS('opacity', '0.75');
          for (let other = 0; other < 3; other += 1) {
            const box = await triggers.nth(other).boundingBox();
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 });
            await expect(panel).not.toHaveAttribute('inert');
          }
          const target = await panel.getByRole('link').first().boundingBox();
          await page.mouse.move(target.x + 5, target.y + target.height / 2, { steps: 20 });
          await page.waitForTimeout(300);
          await expect(panel).not.toHaveAttribute('inert');
          await page.keyboard.press('Escape');
          await expect(panel).toHaveAttribute('inert');

          await trigger.click();
          await page.waitForURL(href);
        }
        expect(await noOverflow(page)).toBe(true);
      });
    }

    for (const width of [1280, 320]) {
      test(`about button toggles the shared menu with the keyboard at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(detail);
        const about = page.locator('.tao-information-trigger');
        const panel = page.locator('#tao-home-links');
        await expect(about).toHaveAttribute('aria-controls', 'tao-home-links');
        await expect(about).toHaveAttribute('aria-expanded', 'false');

        await about.focus();
        await page.keyboard.press('Enter');
        await expect(about).toHaveAttribute('aria-expanded', 'true');
        await expect(panel).not.toHaveAttribute('inert');
        await expect(panel.locator('.tao-information-group a').first()).toBeFocused();

        await page.keyboard.press('Escape');
        await expect(about).toHaveAttribute('aria-expanded', 'false');
        await expect(panel).toHaveAttribute('inert');
        await expect(about).toBeFocused();

        await page.keyboard.press('Enter');
        await expect(about).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Enter');
        await expect(about).toHaveAttribute('aria-expanded', 'false');

        await page.keyboard.press('Enter');
        await expect(about).toHaveAttribute('aria-expanded', 'true');
        await page.mouse.click(5, 790);
        await expect(about).toHaveAttribute('aria-expanded', 'false');
        await expect(panel).toHaveAttribute('inert');
      });
    }

    test('touch taps follow the top item link', async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 680 }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      for (let index = 0; index < 3; index += 1) {
        await page.goto(detail);
        const trigger = page.locator('[data-tao-menu-trigger]').nth(index);
        const href = await trigger.evaluate((element) => element.href);
        await trigger.tap();
        await page.waitForURL(href);
      }
      await context.close();
    });

    test('mega menu lists linked titles and past event years', async ({ page }) => {
      await page.goto(root);
      const panel = page.locator('#tao-home-links');
      expect((await links(panel.locator('.tao-mega-title > a'))).map(([, href]) => href))
        .toEqual([root, `${root}events/`, `${root}countries/`]);
      await page.locator('[data-tao-menu-trigger]').first().hover();
      const column = panel.getByRole('group', { name: events, exact: true });
      await expect(column.getByRole('link')).toHaveText([events, ...years]);
      await column.getByRole('link', { name: '2024', exact: true }).click();
      await page.waitForURL(`**${root}events/#2024`);
      await expect(page.locator('[id="2024"]')).toHaveCount(1);
    });

    test('mega menu and footer link to home section headings', async ({ page }) => {
      await page.goto(root);
      for (const menu of ['#tao-home-links', '.tao-footer-menu']) {
        const targets = await page.locator(`${menu} .tao-mega-sub`).evaluateAll((list) => list.map((a) => a.getAttribute('href')));
        expect(targets).toEqual([`${root}#orchestra`, `${root}#2027`, `${root}#concerts`]);
        for (const target of targets) await expect(page.locator(`[id="${target.split('#')[1]}"]`)).toHaveCount(1);
        const about = page.locator(`${menu} a[href="${root}#about-this-site"]`);
        await expect(about).toHaveText(code === 'ko' ? '사이트 정보' : 'About this site');
        await expect(page.locator('[id="about-this-site"]')).toHaveCount(1);
      }
    });

    test('footer shows the privacy policy link only once', async ({ page }) => {
      await page.goto(root);
      await expect(page.locator(`footer a[href="${root}about/privacy/"]`)).toHaveCount(2);
      await expect(page.locator('.tao-footer-legal a[href$="/about/privacy/"]')).toHaveCount(1);
      await expect(page.locator('.tao-privacy-links a')).toHaveCount(0);
    });

    test('hamburger uses the same links as the mega menu and footer', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      for (const route of [root, `${root}events/`]) {
        await page.goto(route);
        await page.locator('.hextra-hamburger-menu').click();
        const mobile = page.locator('.tao-mobile-nav');
        await expect(mobile).toBeVisible();
        const destinations = (region) => region.locator('a').evaluateAll((anchors) =>
          anchors.map((anchor) => [anchor.href, anchor.textContent.trim()]));
        const expected = await destinations(page.locator('#tao-home-links'));
        expect(await destinations(mobile)).toEqual(expected);
        expect(await destinations(page.locator('.tao-footer-menu'))).toEqual(expected);
        await page.keyboard.press('Escape');
        await expect(mobile).toBeHidden();
      }
    });

    test('aria-current marks only the current top item', async ({ page }) => {
      for (const route of ['', 'events/', 'events/2024-10th-anniversary/', 'countries/', 'countries/south-korea/']) {
        await page.goto(`${root}${route}`);
        const wrong = await page.locator('.tao-top-link[href]').evaluateAll((list) => list
          .filter((a) => (a.getAttribute('aria-current') === 'page') !== (new URL(a.href).pathname === location.pathname))
          .map((a) => a.outerHTML));
        expect(wrong, route).toEqual([]);
      }
    });

    for (const [state, minimum] of [['old', 30], ['new', 70]].filter(([state]) => logos.includes(state))) {
      test(`${state} logo stays legible at 320px`, async ({ page }) => {
        await page.addInitScript((value) => localStorage.setItem('tao-logo', value), state);
        await page.setViewportSize({ width: 320, height: 600 });
        await page.goto(root);
        const logo = page.locator('.tao-navbar nav > a:first-child img:visible');
        await expect(logo).toHaveCount(1);
        expect((await logo.boundingBox()).width).toBeGreaterThanOrEqual(minimum);
        expect(await noOverflow(page)).toBe(true);
      });
    }

    if (!preview) test('production keeps the current logo and offers no logo switch', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('tao-logo', 'new'));
      await page.goto(root);
      await expect(page.locator('[data-tao-logo-switch], .tao-logo-new')).toHaveCount(0);
      await expect(page.locator('html')).not.toHaveClass(/tao-new-logo/);
      await expect(page.locator('.tao-navbar nav > a:first-child img:visible')).toHaveAttribute('src', /network-logo-mark/);
    });

    if (preview) test('logo switch is off by default, swaps both logos, and is remembered', async ({ page }) => {
      await page.goto(root);
      const header = page.locator('#tao-home-links [data-tao-logo-switch]');
      const footer = page.locator('.tao-footer-menu [data-tao-logo-switch]');
      const brand = page.locator('.tao-navbar nav > a:first-child img:visible');
      const about = page.locator('.tao-about img:visible');
      const expectLogo = async (pattern) => {
        await expect(brand).toHaveCount(1);
        await expect(brand).toHaveAttribute('src', pattern);
        await expect(about).toHaveCount(1);
        await about.scrollIntoViewIfNeeded();
        await expect(about).toHaveAttribute('src', pattern === oldMark ? /network-logo-(light|dark)/ : pattern);
      };
      const oldMark = /network-logo-mark/;
      const newMark = /tan-preview/;

      await expect(header).not.toBeChecked();
      await expect(footer).not.toBeChecked();
      await expectLogo(oldMark);

      await page.locator('[data-tao-menu-trigger]').nth(1).hover();
      await expect(page.locator('#tao-home-links')).toHaveCSS('opacity', '1');
      await page.locator('#tao-home-links .tao-logo-switch').click();
      await expect(page.locator('#tao-home-links')).not.toHaveAttribute('inert');
      await expect(header).toBeChecked();
      await expect(footer).toBeChecked();
      await expectLogo(newMark);

      await page.goto(`${root}events/`);
      await page.goto(root);
      await expect(header).toBeChecked();
      await expectLogo(newMark);

      await footer.focus();
      await page.keyboard.press('Space');
      await expect(header).not.toBeChecked();
      await expectLogo(oldMark);
      await page.reload();
      await expect(footer).not.toBeChecked();
      await expectLogo(oldMark);
    });

    if (preview) test('logo switch sits at the bottom right without covering menu links', async ({ page }) => {
      for (const width of [1280, 827, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(root);
        for (const menu of ['#tao-home-links', '.tao-footer-menu']) {
          const overlap = await page.locator(menu).evaluate((element) => {
            const box = element.getBoundingClientRect();
            const control = element.querySelector('.tao-logo-switch').getBoundingClientRect();
            const covered = [...element.querySelectorAll('a')].filter((a) => {
              const r = a.getBoundingClientRect();
              return r.left < control.right && control.left < r.right && r.top < control.bottom && control.top < r.bottom;
            });
            return { covered: covered.length, right: box.right - control.right, bottom: box.bottom - control.bottom };
          });
          expect(overlap.covered, `${menu} ${width}`).toBe(0);
          expect(overlap.right).toBeLessThanOrEqual(40);
          expect(overlap.bottom).toBeLessThanOrEqual(16);
        }
      }
    });

    for (const state of logos) test(`site name is never truncated with the ${state} logo`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('tao-logo', value), state);
      await page.goto(root);
      const brand = page.locator('.tao-navbar nav > a:first-child');
      for (let width = 320; width <= 840; width += 10) {
        await page.setViewportSize({ width, height: 600 });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const clipped = await brand.locator('> span').evaluate((name) =>
          getComputedStyle(name).position === 'absolute' ? 0 : name.scrollWidth - name.clientWidth);
        expect(clipped, `${width}px`).toBeLessThanOrEqual(1);
        await expect(brand).toHaveAccessibleName('This Ability Network');
        expect(await noOverflow(page), `${width}px`).toBe(true);
      }
    });
  });

  for (const color of ['light', 'dark']) {
    for (const width of [827, 320]) {
      test(`${code} ${site} footer menu matches the header at ${width}px ${color}`, async ({ page, context, baseURL }) => {
        await context.addCookies([{ url: baseURL, name: 'tao-theme', value: color }]);
        await page.setViewportSize({ width, height: 900 });
        for (const route of ['', 'events/', 'countries/']) {
          await page.goto(`${root}${route}`);
          const footer = page.locator('.hextra-footer .tao-footer-menu');
          await expect(footer).toBeVisible();
          expect(await links(footer.locator('a'))).toEqual(await links(page.locator('#tao-home-links a')));
          const ids = await page.locator('[id*="mega"]').evaluateAll((list) => list.map((element) => element.id));
          expect(new Set(ids).size).toBe(ids.length);
          expect(await noOverflow(page)).toBe(true);
          await page.evaluate(axe.source);
          const violations = await page.evaluate(async () =>
            (await window.axe.run(document.querySelector('.tao-footer-menu'))).violations.map(({ id }) => id));
          expect(violations).toEqual([]);
        }
      });
    }
  }

  for (const color of ['light', 'dark']) {
    for (const state of logos) test(`${code} ${site} pages pass WCAG checks in ${color} with the ${state} logo`, async ({ page, context, baseURL }) => {
      await context.addCookies([{ url: baseURL, name: 'tao-theme', value: color }]);
      await page.addInitScript((value) => localStorage.setItem('tao-logo', value), state);
      for (const route of ['', 'events/', 'events/2024-10th-anniversary/', 'countries/', 'countries/united-states/', 'countries/south-korea/']) {
        await page.goto(`${root}${route}`);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await page.evaluate(axe.source);
        const violations = await page.evaluate(async (tags) =>
          (await window.axe.run({ runOnly: { type: 'tag', values: tags } })).violations
            .flatMap(({ id, nodes }) => nodes.map(({ target }) => `${id} ${target.join(' ')}`)), standards);
        expect(violations, route).toEqual([]);
      }
    });
  }

  for (const [slug, name] of Object.entries(countries)) {
    test(`${code} ${site} ${slug} heading names the organization and country`, async ({ page }) => {
      for (const width of [1200, 320]) {
        await page.setViewportSize({ width, height: 700 });
        await page.goto(`${root}countries/${slug}/`);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(`This Ability Network ${name}`);
        expect(await noOverflow(page)).toBe(true);
      }
      if (slug === 'south-korea') await expect(page.locator('.content')).toContainText(firstMention);
    });
  }
}
