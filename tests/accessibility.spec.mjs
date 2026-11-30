import { createRequire } from 'node:module';
import { expect, test } from '@playwright/test';
import axe from 'axe-core';

const require = createRequire(import.meta.url);
const readability = require.resolve('@mozilla/readability/Readability.js');
const home = '';
const archive = 'events/';
const about = 'about-this-site/';
const details = [
  '2017-celebrating-supermoms',
  '2018-celebrating-supermoms',
  '2024-10th-anniversary',
  '2026-chla-fundraiser',
  '2027-international-event',
].map((slug) => `events/${slug}/`);
const countries = ['countries/', 'countries/united-states/', 'countries/south-korea/'];
const standards = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
const themes = [
  { name: 'desktop light', width: 1051, color: 'light', routes: [home, about, archive, ...details, ...countries] },
  { name: 'mobile light', width: 320, color: 'light', routes: [home, about, archive, ...countries] },
  { name: 'desktop dark', width: 1051, color: 'dark', routes: [home, about, archive, ...details, ...countries] },
];

for (const language of ['en', 'ko']) {
  for (const { name, width, color, routes } of themes) {
    test.describe(`${language} ${name}`, () => {
      test.use({ viewport: { width, height: 1000 }, colorScheme: color });
      test.beforeEach(async ({ context, baseURL }) => {
        await context.addCookies([{ url: baseURL, name: 'tao-theme', value: color }]);
      });

      for (const route of routes) {
        test(`WCAG checks on /${language}/${route}`, async ({ page }) => {
          await page.goto(`/${language}/${route}`, { waitUntil: 'domcontentloaded' });
          await expect(page.locator('html')).toHaveAttribute('lang', language);
          await expect(page.locator('html')).toHaveClass(new RegExp(`\\b${color}\\b`));
          await expect(page.locator('main')).toBeVisible();
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
          await page.evaluate(axe.source);
          const violations = await page.evaluate(async (tags) => {
            const result = await window.axe.run({ runOnly: { type: 'tag', values: tags } });
            return result.violations.map(({ id, nodes }) => ({
              id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
            }));
          }, standards);
          expect(violations).toEqual([]);
          if (route === archive && width !== 320) {
            const target = color === 'dark'
              ? page.locator('.tao-event-years a').first()
              : page.locator('.hextra-card').first();
            for (const state of ['hover', 'focus']) {
              if (state === 'hover') {
                await target.hover();
              } else {
                await page.mouse.move(0, 0);
                await page.keyboard.press('Tab');
                await target.focus();
              }
              const failures = await target.evaluate(async (element) => {
                const result = await window.axe.run(element, { runOnly: ['color-contrast'] });
                return result.violations.flatMap((rule) => rule.nodes.map((node) => node.failureSummary));
              });
              expect(failures, `Contrast in the ${state} state`).toEqual([]);
            }
          }
          await expect(page.locator('main img:not([alt])')).toHaveCount(0);
          await expect(page.locator('main img:not([alt]), main img[alt=""]')).toHaveCount(0);
          await expect(page.locator('.hextra-nav-container nav > a').first()).toHaveAccessibleName('This Ability Network');
          if (width === 320) {
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
          }
        });
      }
    });
  }

  const korean = language === 'ko';
  test(`${language} mobile keyboard navigation`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 1000 });
    await page.goto(`/${language}/`);
    const sidebar = page.locator('.hextra-sidebar-container');
    const toggle = page.locator('.hextra-hamburger-menu');
    const firstLink = sidebar.locator('.tao-mobile-nav a').first();
    const networkLink = sidebar.locator('a[href="#network"]');
    await expect(sidebar).toBeHidden();
    await toggle.focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('main a[href="#orchestra"]').first()).toBeFocused();
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(firstLink).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(sidebar).toBeHidden();
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Enter');
    await networkLink.press('Enter');
    await expect(page).toHaveURL(/#network$/);
    await expect(sidebar).toBeHidden();
    await page.setViewportSize({ width: 1051, height: 1000 });
    await expect(page.locator('.tao-top-link').first()).toBeVisible();
  });

  test(`${language} keyboard users reach the menu links in the footer`, async ({ page }) => {
    await page.setViewportSize({ width: 1051, height: 1000 });
    await page.goto(`/${language}/`);
    await expect(page.locator('#tao-home-links')).toHaveAttribute('inert', '');
    const link = page.locator('.tao-footer-menu a[href$="#concerts"]');
    await link.focus();
    await link.press('Enter');
    await expect(page).toHaveURL(/#concerts$/);
  });

  test(`${language} mobile menu traps focus behind the sidebar`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 1000 });
    await page.goto(`/${language}/`);
    const toggle = page.locator('.hextra-hamburger-menu');
    const regions = page.locator('main, .hextra-footer');
    await expect(page.locator('main[inert], .hextra-footer[inert]')).toHaveCount(0);
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('main[inert]')).toHaveCount(1);
    await expect(page.locator('.hextra-footer[inert]')).toHaveCount(1);
    for (let index = 0; index < 40; index += 1) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement.closest('main, .hextra-footer'))).toBe(false);
    }
    await page.setViewportSize({ width: 1051, height: 1000 });
    await expect(regions.first()).not.toHaveAttribute('inert', /.*/);
    await expect(page.locator('main[inert], .hextra-footer[inert]')).toHaveCount(0);
  });

  test(`${language} footer names and home logo follow the active theme`, async ({ page }) => {
    await page.goto(`/${language}/`);
    const footer = page.locator('.hextra-footer');
    const preview = page.locator('main .tao-about .tao-photo-preview');
    const logo = preview.locator('img');
    await logo.scrollIntoViewIfNeeded();
    await expect(logo).toHaveAttribute('alt', /\S/);
    await expect(logo).toHaveAttribute('src', /network-logo-light\.png$/);
    await expect.poll(() => logo.evaluate((image) => image.naturalWidth)).toBe(1578);
    await expect(footer.locator('.hextra-language-switcher')).toHaveAccessibleName(korean ? /^한국어,/ : /^English,/);
    const theme = footer.locator('.hextra-theme-toggle');
    await expect(theme).toHaveAccessibleName(korean ? /^밝은 테마,/ : /^Light,/);
    await theme.click();
    await footer.locator('[data-item="dark"]').click();
    await expect(theme).toHaveAccessibleName(korean ? /^어두운 테마,/ : /^Dark,/);
    await expect(logo).toHaveAttribute('src', /network-logo-dark\.png$/);
    await expect(preview).toHaveAttribute('href', /network-logo-dark\.png$/);
    await expect.poll(() => logo.evaluate((image) => image.naturalWidth)).toBe(1578);

    await expect.poll(async () => (await page.context().cookies()).find((cookie) => cookie.name === 'tao-theme')?.value).toBe('dark');
    await page.reload();
    await expect(logo).toHaveAttribute('src', /network-logo-dark\.png$/);
    await theme.click();
    await footer.locator('[data-item="light"]').click();
    await expect(logo).toHaveAttribute('src', /network-logo-light\.png$/);
  });

  for (const route of [home, archive, details[2]]) {
    test(`${language} photo viewer keyboard on /${language}/${route}`, async ({ page }) => {
      await page.goto(`/${language}/${route}`);
      const photo = page.locator('main a[data-pswp-width]').first();
      await expect(photo.locator('img')).toHaveAttribute('alt', /\S/);
      await expect(photo.locator('xpath=ancestor::*[@data-pswp-inited="1"][1]')).toBeAttached();
      await photo.focus();
      await photo.press('Enter');
      const dialog = page.getByRole('dialog', { name: korean ? '사진 확대 보기' : 'Photo viewer' });
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAttribute('aria-modal', 'true');
      const close = dialog.getByRole('button', { name: korean ? '사진 확대 닫기' : 'Close photo viewer' });
      await expect(close).toBeVisible();
      await expect(dialog.locator('.pswp__button--arrow--prev')).toHaveAttribute('aria-label', korean ? '이전 사진' : 'Previous photo');
      await expect(dialog.locator('.pswp__button--arrow--next')).toHaveAttribute('aria-label', korean ? '다음 사진' : 'Next photo');
      for (const key of ['Shift+Tab', 'Tab', 'Tab', 'Tab']) {
        await page.keyboard.press(key);
        await expect(dialog.locator(':focus')).toHaveCount(1);
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(photo).toBeFocused();
      await photo.press('Enter');
      await close.click();
      await expect(dialog).toBeHidden();
      await expect(photo).toBeFocused();
    });
  }

  test(`${language} mobile Back closes the gallery before leaving the page`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'no-preference' });
    try {
      await page.goto(`/${language}/events/`);
      await page.goto(`/${language}/#concerts`);
      const homeURL = page.url();
      const firstPoster = page.locator('#tao-home-posters[data-pswp-inited="1"] a').first();
      const dialog = page.locator('.pswp[role="dialog"]');
      await firstPoster.tap();
      await expect(dialog).toBeVisible();
      await page.waitForFunction(() => window.pswp?.opener.isOpen);
      await page.keyboard.press('ArrowRight');
      await expect(dialog.locator('.pswp__counter')).toHaveText('2 / 4');

      await page.goBack();
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(homeURL);

      await page.goForward();
      await expect(dialog).toBeVisible();
      await page.waitForFunction(() => window.pswp?.opener.isOpen);
      await dialog.locator('.pswp__button--close').tap();
      await expect(dialog).toBeHidden();
      await expect.poll(() => page.evaluate(() => history.state?.taoPhotoViewer)).toBeUndefined();
      await expect(page).toHaveURL(homeURL);

      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`/${language}/events/$`));
    } finally {
      await page.close();
    }
  });

  test(`${language} the same image has the same alt text on every page`, async ({ page }) => {
    const alts = new Map();
    for (const route of [home, archive, ...details]) {
      await page.goto(`/${language}/${route}`);
      const images = await page.locator('main img').evaluateAll((nodes) => nodes.map((node) => [node.getAttribute('src'), node.getAttribute('alt')]));
      for (const [src, alt] of images) alts.set(src, (alts.get(src) ?? new Set()).add(alt));
    }
    for (const [src, set] of alts) expect([...set], src).toHaveLength(1);
  });

  for (const route of [home, archive, ...details]) {
    test(`${language} reader extraction keeps every image with its description on /${language}/${route}`, async ({ page }) => {
      await page.goto(`/${language}/${route}`);
      await page.addScriptTag({ path: readability });
      const result = await page.evaluate(() => {
        const mainImages = Array.from(document.querySelectorAll('main img'), (node) => [new URL(node.getAttribute('src'), location.href).pathname, node.alt]);
        const article = new window.Readability(document.cloneNode(true)).parse();
        const content = new DOMParser().parseFromString(article.content, 'text/html');
        const readerImages = Array.from(content.querySelectorAll('img'), (node) => [new URL(node.getAttribute('src'), location.href).pathname, node.alt]);
        const headings = Array.from(document.querySelectorAll('main h2, main h3, main h4'), (node) => node.textContent.replace('#', '').trim());
        const readerHeadings = Array.from(content.querySelectorAll('h2, h3, h4'), (node) => node.textContent.replace('#', '').trim());
        return { mainImages, readerImages, headings, readerHeadings };
      });
      expect(result.readerImages).toEqual(result.mainImages);
      for (const [src, alt] of result.readerImages) expect(alt.length, src).toBeGreaterThanOrEqual(20);
      for (const heading of result.headings) expect(result.readerHeadings, heading).toContain(heading);
    });
  }

  test(`${language} reader extraction keeps the introduction and descriptions`, async ({ page }) => {
    await page.goto(`/${language}/`);
    await page.addScriptTag({ path: readability });
    const result = await page.evaluate(() => {
      const article = new window.Readability(document.cloneNode(true)).parse();
      const content = new DOMParser().parseFromString(article.content, 'text/html');
      return {
        headings: Array.from(content.querySelectorAll('h2'), (node) => node.textContent.trim()),
        text: article.textContent,
        heroAlt: content.querySelector('img[src$="orchestra-stage-trim.jpg"]')?.alt,
      };
    });
    expect(result.headings).toContain(korean ? '네트워크 소개' : 'About Our Network');
    expect(result.text).toContain('501(c)(3)');
    expect(result.heroAlt).toContain(korean ? '지휘자' : 'conductor');
  });
}
