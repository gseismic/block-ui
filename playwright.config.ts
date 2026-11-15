import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser',
  use: { baseURL: 'http://127.0.0.1:4173', channel: 'chrome', viewport: { width: 1000, height: 900 } },
  webServer: { command: 'node scripts/serve-fixture.mjs', url: 'http://127.0.0.1:4173', reuseExistingServer: false },
  reporter: 'list',
  workers: 1,
});
