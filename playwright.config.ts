import { defineConfig, devices } from '@playwright/test';

// Configuration for the runnable example specs in `examples/`.
// These demonstrate the utilities against a real browser. Run with:
//   npx playwright install chromium
//   npm run example
export default defineConfig({
    testDir: './examples',
    fullyParallel: true,
    reporter: 'list',
    use: {
        trace: 'on-first-retry',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
