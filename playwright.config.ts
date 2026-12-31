import { defineConfig, devices } from '@playwright/test';

const base = process.env.BASE_PATH ?? '/';
const address = (port: number) => `http://localhost:${port}${base}`;

/** A small course with one exercise of each newer type. */
export const samplesUrl = address(4174);
/** The courses that learners see. */
export const courseUrl = address(4175);

/** Builds the app with one course, or with all of them, and serves it. */
function serve(
  course: string | undefined,
  output: string,
  port: number,
  build = `npm run build -- --outDir ${output}`,
) {
  return {
    // Vite allows one preview per project unless told otherwise.
    command: `${build} && npm run preview -- --outDir ${output} --port ${port} --strictPort --bypass-lock`,
    env: { CONTENT_DIR: course ?? '' },
    url: address(port),
    reuseExistingServer: false,
  };
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  // Most tests use a frozen course, so that editing lessons doesn't break them.
  use: { baseURL: address(4173), trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    // The engine behind Safari, and every browser on an iPhone.
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'] } },
    { name: 'webkit-phone', use: { ...devices['iPhone 15'] } },
  ],
  // Tests run against production builds.
  webServer: [
    serve('tests/first-lesson', 'dist-first-lesson', 4173),
    serve('tests/samples', 'dist-samples', 4174),
    // The site as it is published, with the developer guide.
    serve(undefined, 'dist', 4175, 'npm run build:site'),
  ],
});
