import { defineConfig, devices } from '@playwright/test';

const base = process.env.BASE_PATH ?? '/';
const url = `http://localhost:4173${base}`;
/** The same app with a sample course that uses every exercise type. */
export const samplesUrl = `http://localhost:4174${base}`;

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  // Tests run against the production build.
  webServer: [
    {
      command: 'npm run build && npm run preview -- --port 4173 --strictPort',
      url,
      reuseExistingServer: false,
    },
    {
      // Vite allows one preview per project unless told otherwise.
      command:
        'npm run build -- --outDir dist-samples && npm run preview -- --outDir dist-samples --port 4174 --strictPort --bypass-lock',
      env: { CONTENT_DIR: 'tests/samples' },
      url: samplesUrl,
      reuseExistingServer: false,
    },
  ],
});
