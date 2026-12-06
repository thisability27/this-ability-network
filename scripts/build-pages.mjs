import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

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
