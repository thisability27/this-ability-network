import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout } from 'node:timers/promises';

const categories = [
  ['performance', 'Performance'],
  ['accessibility', 'Accessibility'],
  ['best-practices', 'Best Practices'],
  ['seo', 'SEO'],
];

const { SITE_URL, GITHUB_SHA, GITHUB_REF_NAME, LIGHTHOUSE_OUTPUT } = process.env;
if (!SITE_URL || !GITHUB_SHA || !LIGHTHOUSE_OUTPUT || !/^v\d+\.\d+\.\d+$/.test(GITHUB_REF_NAME)) {
  throw new Error('Expected a deployed site URL, commit SHA, release tag, and output directory');
}

const site = new URL(SITE_URL.endsWith('/') ? SITE_URL : SITE_URL + '/');
const revision = new URL('build-revision.txt', site);
revision.searchParams.set('commit', GITHUB_SHA);

async function isDeployed() {
  try {
    const response = await fetch(revision, {
      headers: { 'Cache-Control': 'no-cache' },
      signal: AbortSignal.timeout(5000),
    });
    return response.ok && (await response.text()).trim() === GITHUB_SHA;
  } catch {
    return false;
  }
}

for (let attempt = 1; !(await isDeployed()); attempt++) {
  if (attempt === 18) throw new Error(`Published site did not serve revision ${GITHUB_SHA}`);
  await setTimeout(5000);
}

mkdirSync(LIGHTHOUSE_OUTPUT, { recursive: true });
for (const language of ['en', 'ko']) {
  for (const device of ['mobile', 'desktop']) {
    const url = new URL(`${language}/`, site);
    url.searchParams.set('release', GITHUB_SHA);
    const reportPath = join(LIGHTHOUSE_OUTPUT, `lighthouse-${language}-${device}`);
    const preset = device === 'desktop' ? ['--preset=desktop'] : [];
    execFileSync('pnpm', [
      'dlx', 'lighthouse@13.7.0', url.href, ...preset,
      '--only-categories=performance,accessibility,best-practices,seo',
      '--chrome-flags=--headless --no-sandbox', '--output=json', '--output=html',
      `--output-path=${reportPath}`,
    ], { stdio: 'inherit' });

    const report = JSON.parse(readFileSync(`${reportPath}.report.json`, 'utf8'));
    if (report.runtimeError || new URL(report.finalDisplayedUrl).pathname !== url.pathname) {
      throw new Error(`Lighthouse did not complete the audit for ${url}`);
    }
    const gauges = categories.map(([id, label], index) => {
      const score = report.categories[id]?.score;
      if (!Number.isFinite(score) || score < 0 || score > 1) {
        throw new Error(`Invalid Lighthouse score for ${id} at ${url}`);
      }
      const points = Math.round(score * 100);
      const color = points >= 90 ? '#187548' : points >= 50 ? '#965400' : '#bc2635';
      const x = 62 + index * 124;
      return `<g transform="translate(${x} 74)" fill="${color}" text-anchor="middle">
  <circle r="24" fill="none" stroke="#e2e8f0" stroke-width="5"/>
  <circle r="24" fill="none" stroke="${color}" stroke-width="5" pathLength="100" stroke-dasharray="${points} 100" transform="rotate(-90)"/>
  <text y="7" font-size="19" font-weight="bold">${points}</text>
  <text y="46" fill="#334155" font-size="12">${label}</text>
</g>`;
    });
    const heading = `Lighthouse · ${language.toUpperCase()} · ${device} · ${GITHUB_REF_NAME}`;
    writeFileSync(`${reportPath}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="496" height="136" viewBox="0 0 496 136" role="img" aria-label="${heading}">
<rect width="496" height="136" rx="10" fill="#f8fafc"/>
<g font-family="system-ui, sans-serif">
<text x="16" y="25" fill="#0f172a" font-size="14" font-weight="bold">${heading}</text>
${gauges.join('\n')}
</g>
</svg>
`);
  }
}
if (!(await isDeployed())) throw new Error('Published revision changed during the audit');
