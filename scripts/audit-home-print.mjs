import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const [, , baseURL, outputDirectory] = process.argv;
if (!baseURL || !outputDirectory) {
  console.error('Usage: node scripts/audit-home-print.mjs <site-base-url> <output-directory>');
  process.exit(2);
}

const base = new URL(baseURL.endsWith('/') ? baseURL : baseURL + '/');
const browsers = [
  { name: 'chrome', launch: { channel: 'chrome' } },
  { name: 'edge', launch: process.env.TAO_EDGE_PATH
    ? { executablePath: process.env.TAO_EDGE_PATH }
    : { channel: 'msedge' } },
];
const languages = ['ko', 'en'];
const report = [];
const extractedByLanguage = new Map(languages.map((language) => [language, new Map()]));

function normalize(text) {
  return text.normalize('NFKC').replace(/\s+/gu, '');
}

mkdirSync(outputDirectory, { recursive: true });
for (const { name, launch } of browsers) {
  let browser;
  try {
    browser = await chromium.launch(launch);
  } catch (error) {
    for (const language of languages) {
      report.push({ browser: name, language, mode: 'print', status: 'unavailable', error: error.message });
    }
    continue;
  }

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    for (const language of languages) {
      const url = new URL(language + '/', base).href;
      const entry = { browser: name, version: browser.version(), language, url, mode: 'print' };
      try {
        const response = await page.goto(url);
        if (!response?.ok()) throw new Error(`Home page request returned ${response?.status()}`);
        const expected = await page.evaluate(async () => {
          await document.fonts.ready;
          const main = document.querySelector('main');
          const headings = Array.from(main.querySelectorAll('h2, h3, h4'), (heading) => heading.textContent.trim());
          const email = main.querySelector('a[href^="mailto:info@"]')?.getAttribute('href').split('?')[0].slice(7);
          const phone = main.querySelector('a[href^="tel:"]')?.textContent.trim();
          const language = document.documentElement.lang;
          return { language, headings, email, phone };
        });
        if (expected.language !== language || !expected.headings.length || !expected.email || !expected.phone) {
          throw new Error('Home page is missing its language, headings or contact details');
        }

        const label = `${name}-${language}`;
        const pdf = join(outputDirectory, `${label}.pdf`);
        await page.pdf({
          path: pdf,
          format: 'A4',
          printBackground: true,
          margin: { top: '12mm', right: '12mm', bottom: '12mm', left: '12mm' },
        });
        const text = execFileSync('pdftotext', ['-enc', 'UTF-8', pdf, '-'], { encoding: 'utf8' });
        writeFileSync(join(outputDirectory, `${label}.txt`), text);
        const boxes = execFileSync('pdftotext', ['-bbox', '-enc', 'UTF-8', pdf, '-'], { encoding: 'utf8' });
        const bounds = await page.evaluate((xml) => {
          const document = new DOMParser().parseFromString(xml, 'application/xml');
          const pages = Array.from(document.getElementsByTagName('page'));
          const outside = pages.flatMap((page, index) => {
            const width = Number(page.getAttribute('width'));
            const height = Number(page.getAttribute('height'));
            return Array.from(page.getElementsByTagName('word')).filter((word) =>
              Number(word.getAttribute('xMin')) < 0 || Number(word.getAttribute('yMin')) < 0 ||
              Number(word.getAttribute('xMax')) > width || Number(word.getAttribute('yMax')) > height
            ).map((word) => ({ page: index + 1, text: word.textContent }));
          });
          return { pages: pages.length, outside };
        }, boxes);
        if (!bounds.pages) throw new Error('Unable to inspect the PDF page bounds');

        const values = [...expected.headings, expected.email, expected.phone];
        const normalized = normalize(text);
        extractedByLanguage.get(language).set(name, normalized);
        const missing = values.filter((value) => !normalized.includes(normalize(value)));
        report.push({ ...entry, status: missing.length || bounds.outside.length ? 'failed' : 'passed', checked: values.length, missing, ...bounds });
      } catch (error) {
        report.push({ ...entry, status: 'error', error: error.message });
      }
    }
  } finally {
    await browser.close();
  }
}

const comparisons = languages.map((language) => {
  const texts = extractedByLanguage.get(language);
  return { language, sameText: texts.size === browsers.length
    ? texts.get('chrome') === texts.get('edge')
    : null };
});
writeFileSync(join(outputDirectory, 'report.json'), JSON.stringify({ results: report, comparisons }, null, 2) + '\n');
for (const { language, sameText } of comparisons) console.log(`${language}: normalized print text matches = ${sameText}`);
for (const entry of report) {
  console.log(`${entry.browser} ${entry.language}: ${entry.status}${entry.missing?.length ? ` - ${entry.missing.join('; ')}` : ''}`);
}
if (report.some(({ status }) => status !== 'passed')) process.exitCode = 1;
