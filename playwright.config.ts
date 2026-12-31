import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4321/high-school-hacks/',
    browserName: 'chromium',
  },
  // the built site, which is what visitors get; the development server can reload a page by itself
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4321',
    url: 'http://127.0.0.1:4321/high-school-hacks/',
  },
});
