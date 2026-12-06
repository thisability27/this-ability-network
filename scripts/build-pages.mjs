import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const privacyUpdatedAt = process.env.HUGO_PRIVACY_UPDATED_DATE;
if (privacyUpdatedAt && !/^\d{4}-\d{2}-\d{2}$/.test(privacyUpdatedAt)) {
    const hasOffset = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
    const instant = new Date(privacyUpdatedAt);
    if (!hasOffset.test(privacyUpdatedAt) || Number.isNaN(instant.getTime())) {
        throw new Error('HUGO_PRIVACY_UPDATED_DATE must use YYYY-MM-DD or an RFC 3339 timestamp with a UTC offset.');
    }
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });
    const parts = Object.fromEntries(formatter.formatToParts(instant).map(({ type, value }) => [type, value]));
    process.env.HUGO_PRIVACY_UPDATED_DATE = `${parts.year}-${parts.month}-${parts.day}`;
}

const destination = resolve(process.argv[2] ?? 'public');
const [hugo, ...hugoPrefix] = process.env.HUGO_BIN
    ? [process.env.HUGO_BIN]
    : ['go', 'tool', '-modfile=tools/go.mod', 'hugo'];
const run = (args, options) => execFileSync(hugo, [...hugoPrefix, ...args], options);
const config = JSON.parse(run(['config', '--format', 'json'], { encoding: 'utf8' }));
const productionURL = new URL(process.argv[3] ?? config.baseurl);
const previewURL = new URL('preview/', productionURL);
const previewDirectory = join(destination, 'preview');

function build(environment, directory, baseURL) {
    run([
        '--panicOnWarning', '--environment', environment,
        '--destination', directory, '--baseURL', baseURL.href,
    ], { stdio: 'inherit' });
}

if (!process.env.HUGO_GTM_CONTAINER_ID) {
    console.info('INFO Google Analytics skipped: no GTM container ID configured.');
}

build('production', destination, productionURL);
build('preview', previewDirectory, previewURL);

for (const entry of readdirSync(previewDirectory, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const path = join(entry.parentPath, entry.name);
    const html = readFileSync(path, 'utf8');
    const preview = html.replace(/(\b(?:href|src)=["'])\/(?=(?:en|ko|assets)\/)/g,
        (_, attribute) => attribute + previewURL.pathname);
    if (preview !== html) writeFileSync(path, preview);
}
