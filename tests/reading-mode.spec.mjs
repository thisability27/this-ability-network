import { createRequire } from 'node:module';
import { expect, test } from '@playwright/test';

const require = createRequire(import.meta.url);
const parser = require.resolve('@mozilla/readability/Readability.js');
const detector = require.resolve('@mozilla/readability/Readability-readerable.js');
const routes = [
  '',
  'events/',
  'events/2026-chla-fundraiser/',
  'events/2024-10th-anniversary/',
  'events/2018-celebrating-supermoms/',
  'events/2017-celebrating-supermoms/',
  'events/2027-international-event/',
  'countries/',
  'countries/south-korea/',
  'countries/united-states/',
  'about/',
  'about/site/',
  'about/privacy/',
  'about/terms/',
];

for (const language of ['en', 'ko']) {
  for (const route of routes) {
    const path = `/${language}/${route}`;
    test(`reading mode preserves the main content on ${path}`, async ({ page }, testInfo) => {
      await page.goto(path);
      await page.addScriptTag({ path: parser });
      await page.addScriptTag({ path: detector });
      const result = await page.evaluate(() => {
        const text = (value) => value.replace(/\s+/g, ' ').trim();
        const collect = (root) => ({
          headings: Array.from(root.querySelectorAll('h2, h3, h4'), (node) => text(node.textContent)),
          paragraphs: Array.from(root.querySelectorAll('p:not([hidden])'), (node) => text(node.textContent)).filter(Boolean),
          images: Array.from(root.querySelectorAll('img'), (node) => [node.getAttribute('src'), node.alt]),
          links: Array.from(root.querySelectorAll('a[href]'))
            .filter((node) => text(node.textContent))
            .map((node) => [text(node.textContent), new URL(node.getAttribute('href'), location.href).href]),
        });
        const candidate = window.isProbablyReaderable(document);
        const article = new window.Readability(document.cloneNode(true)).parse();
        const content = new DOMParser().parseFromString(article?.content ?? '', 'text/html');
        const main = document.querySelector('main');
        return {
          candidate,
          title: article?.title ?? '',
          text: text(article?.textContent ?? ''),
          original: collect(main),
          reader: collect(content),
          navigation: Array.from(content.querySelectorAll('nav, footer, [role="navigation"]'),
            (node) => node.getAttribute('aria-label') || node.localName),
        };
      });
      await testInfo.attach('readability.json', { body: JSON.stringify(result, null, 2), contentType: 'application/json' });
      console.log(`[reading-mode] ${path} candidate=${result.candidate} headings=${result.reader.headings.length}/${result.original.headings.length} images=${result.reader.images.length}/${result.original.images.length} navigation=${JSON.stringify(result.navigation)}`);
      expect(result.navigation).toEqual([]);
      expect(result.title).not.toBe('');
      expect(result.text).not.toBe('');
      expect(result.reader.images.map(([src, alt]) => [new URL(src, page.url()).href, alt]))
        .toEqual(result.original.images.map(([src, alt]) => [new URL(src, page.url()).href, alt]));
      for (const [src, alt] of result.reader.images) expect(alt.length, src).toBeGreaterThanOrEqual(20);
      for (const heading of result.original.headings) expect(result.reader.headings).toContain(heading);
      for (const paragraph of result.original.paragraphs) expect(result.text).toContain(paragraph);
      for (const link of result.original.links) expect(result.reader.links).toContainEqual(link);
      if (route === '') {
        const headline = language === 'ko' ? '음악은 모두를 위한 자리를 만듭니다.' : 'Music makes room for everyone.';
        await expect(page.locator('main > article h1')).toHaveText(headline);
        await expect(page).toHaveTitle('This Ability Network');
        expect(result.text).toContain(headline);
        expect(result.text).toContain('501(c)(3)');
        const hero = result.reader.images.find(([src]) => src.endsWith('/orchestra-stage-trim.jpg'));
        expect(hero?.[1]).toContain(language === 'ko' ? '지휘자' : 'conductor');
      }
    });
  }
}
