import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [reportDirectory, imageRevision] = process.argv.slice(2);
if (!reportDirectory || !/^[a-f0-9]{40}$/.test(imageRevision)) {
  throw new Error('Expected the report directory and the published image commit');
}

const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const languages = ['en', 'ko'];
const devices = ['mobile', 'desktop'];
const labels = {
  en: ['Device', 'Performance', 'Accessibility', 'Best Practices', 'SEO', 'LCP'],
  ko: ['기기', '성능', '접근성', '권장사항', '검색엔진 최적화', 'LCP'],
};
const deviceLabels = {
  en: { mobile: 'Mobile', desktop: 'Desktop' },
  ko: { mobile: '모바일', desktop: '데스크톱' },
};
const reports = new Map();
for (const language of languages) {
  const rows = devices.map((device) => {
    const name = `lighthouse-${language}-${device}`;
    const report = JSON.parse(readFileSync(join(reportDirectory, `${name}.report.json`), 'utf8'));
    const scores = categories.map((category) => report.categories[category]?.score);
    const lcp = report.audits['largest-contentful-paint']?.numericValue;
    if (report.runtimeError || scores.some((score) => !Number.isFinite(score) || score < 0 || score > 1) ||
        !Number.isFinite(lcp) || lcp < 0) {
      throw new Error(`Invalid Lighthouse report: ${name}`);
    }
    return { device, scores: scores.map((score) => Math.round(score * 100)), lcp: (lcp / 1000).toFixed(2) };
  });
  reports.set(language, rows);
}

const updated = languages.map((locale) => {
  const path = join('docs', `README-${locale}.md`);
  let content = readFileSync(path, 'utf8');
  for (const language of languages) {
    const region = new RegExp(`(<!-- lighthouse:${language} -->)[\\s\\S]*?(<!-- /lighthouse:${language} -->)`, 'g');
    if ([...content.matchAll(region)].length !== 1) throw new Error(`Invalid Lighthouse region in ${path}: ${language}`);

    const images = devices.map((device) => {
      const name = `lighthouse-${language}-${device}`;
      const alt = `Lighthouse ${language.toUpperCase()} · ${deviceLabels[locale][device]}`;
      return `<img width="420" alt="${alt}" src="https://raw.githubusercontent.com/thisability27/this-ability-network/${imageRevision}/${name}.svg">`;
    });
    const gallery = ['<table>', '  <tr>', ...images.map((image) => `    <td>${image}</td>`), '  </tr>', '</table>'].join('\n');
    const rows = reports.get(language).map(({ device, scores, lcp }) =>
      [deviceLabels[locale][device], ...scores, lcp + (locale === 'ko' ? '초' : ' s')].join(' | '));
    const table = [labels[locale].join(' | '), '--- | ---: | ---: | ---: | ---: | ---:', ...rows]
      .map((row) => `| ${row} |`).join('\n');
    content = content.replace(region, (_, start, end) => `${start}\n\n${gallery}\n\n${table}\n\n${end}`);
  }
  return { path, content };
});
for (const { path, content } of updated) writeFileSync(path, content);
