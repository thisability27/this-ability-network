import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const destination = resolve(process.argv[2] ?? 'public');
const hugo = process.env.HUGO_BIN ?? 'hugo';
const config = JSON.parse(execFileSync(hugo, ['config', '--format', 'json'], { encoding: 'utf8' }));
const productionURL = new URL(process.argv[3] ?? config.baseurl);
const previewURL = new URL('preview/', productionURL);
const previewDirectory = join(destination, 'preview');

function build(environment, directory, baseURL) {
    execFileSync(hugo, [
        '--panicOnWarning', '--environment', environment,
        '--destination', directory, '--baseURL', baseURL.href,
    ], { stdio: 'inherit' });
}

const tagManagerConfigured = Boolean(process.env.HUGO_GTM_CONTAINER_ID);
if (!tagManagerConfigured) {
    console.info('INFO Google Analytics skipped: no GTM container ID configured.');
}

build('production', destination, productionURL);
if (tagManagerConfigured) {
    // Hextra exposes a head-end hook. Move only the marked scripts to the start.
    const tagScripts = /<script data-tao-gtm\b[^>]*>[\s\S]*?<\/script>\s*<script data-tao-gtm\b[^>]*>[\s\S]*?<\/script>/;
    for (const entry of readdirSync(destination, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
        const path = join(entry.parentPath, entry.name);
        const html = readFileSync(path, 'utf8');
        const scripts = html.match(tagScripts)?.[0];
        if (!scripts) continue;
        const moved = html.replace(scripts, '').replace('<head>', () => `<head>\n${scripts}\n`);
        writeFileSync(path, moved);
    }
}
build('preview', previewDirectory, previewURL);

for (const entry of readdirSync(previewDirectory, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const path = join(entry.parentPath, entry.name);
    const html = readFileSync(path, 'utf8');
    const preview = html.replace(/(\b(?:href|src)=["'])\/(?=(?:en|ko|assets)\/)/g,
        (_, attribute) => attribute + previewURL.pathname);
    if (preview !== html) writeFileSync(path, preview);
}
