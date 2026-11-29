import { expect, test } from '@playwright/test';

for (const language of ['en', 'ko']) {
  const root = `/${language}/`;

  for (const color of ['light', 'dark']) {
    test(`${language} home contact links are emphasized in ${color}`, async ({ page, context, baseURL }) => {
      await context.addCookies([{ url: baseURL, name: 'tao-theme', value: color }]);
      await page.goto(root);
      for (const selector of ['main li > a[href^="mailto:"]', 'main li > a[href^="tel:"]']) {
        const link = page.locator(selector);
        await expect(link).toHaveCSS('text-decoration-line', 'underline');
        await expect(link).toHaveCSS('font-weight', '600');
      }
    });
  }

  test(`${language} staff animation pauses and remembers the choice`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(root);
    const staff = page.locator('.tao-staff');
    const wave = staff.locator('.tao-staff-wave > g');
    const toggle = staff.locator('.tao-staff-toggle');
    const position = () => wave.evaluate((element) => getComputedStyle(element).transform);
    const start = await position();
    await expect.poll(position).not.toBe(start);
    await expect(staff.locator('.tao-staff-emoji').first()).toBeAttached();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(wave).toHaveCSS('animation-play-state', 'paused');
    await page.waitForTimeout(300);
    const frozen = await position();
    const count = await staff.locator('.tao-staff-emoji').count();
    await page.waitForTimeout(11_000);
    expect(await position()).toBe(frozen);
    await expect(staff.locator('.tao-staff-emoji')).toHaveCount(count);

    await page.reload();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(wave).toHaveCSS('animation-play-state', 'paused');
    await toggle.click();
    await expect(wave).toHaveCSS('animation-play-state', 'running');
  });

  test(`${language} staff stays still with reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(root);
    const staff = page.locator('.tao-staff');
    await expect(staff.locator('.tao-staff-wave > g')).toHaveCSS('animation-name', 'none');
    await expect(staff.locator('.tao-staff-toggle')).toBeHidden();
    await page.waitForTimeout(2_500);
    await expect(staff.locator('.tao-staff-emoji')).toHaveCount(0);
    await expect(staff.locator('.tao-staff-note').first()).toHaveCSS('opacity', '0');
  });
}

for (const root of ['/en/', '/preview/ko/']) {
  test(`theme is applied before the script bundle runs on ${root}`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ url: baseURL, name: 'tao-theme', value: 'dark' }]);
    await page.route(/\/js\/tao\./, (route) => route.abort());
    await page.goto(root);
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  });

  test(`the script bundle loads once with integrity on ${root}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(root);
    const bundle = page.locator('head script[defer][data-tao-home]');
    await expect(bundle).toHaveCount(1);
    await expect(bundle).toHaveAttribute('integrity', /^sha256-/);
    await expect(page.locator('.tao-staff-toggle')).toBeAttached();
    await page.locator('[data-tao-menu-trigger]').nth(1).hover();
    await expect(page.locator('#tao-home-links')).not.toHaveAttribute('inert');
    expect(errors).toEqual([]);
  });
}
