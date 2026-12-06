import { defineConfig } from '@playwright/test';

const port = process.env.TAO_TEST_PORT ?? '8776';
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.TAO_CHROME_PATH },
    reducedMotion: 'reduce',
  },
  webServer: {
    command: `node scripts/build-pages.mjs public ${baseURL}/ && python3 -m http.server ${port} --bind 127.0.0.1 --directory public`,
    url: baseURL,
    timeout: 180_000,
    stderr: 'ignore',
  },
});
