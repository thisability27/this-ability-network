import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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
        ...(environment === 'preview' ? ['--buildDrafts'] : []),
    ], { stdio: 'inherit' });
}

build('production', destination, productionURL);
build('preview', previewDirectory, previewURL);
rmSync(join(previewDirectory, 'design'), { recursive: true, force: true });

for (const entry of readdirSync(previewDirectory, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const path = join(entry.parentPath, entry.name);
    const html = readFileSync(path, 'utf8');
    const preview = html.replace(/(\b(?:href|src)=["'])\/(?=(?:en|ko|assets)\/)/g,
        (_, attribute) => attribute + previewURL.pathname);
    if (preview !== html) writeFileSync(path, preview);
}
