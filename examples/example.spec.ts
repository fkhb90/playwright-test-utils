import { test, expect } from '@playwright/test';
import { mockNetwork, assertAccessible, retry, screenshotName } from '../src';

// Runnable demonstration of every utility. Run with:
//   npm install && npx playwright install chromium && npm run example

test('mockNetwork fulfills a matched request with JSON', async ({ page }) => {
    await mockNetwork(page, [
        { url: 'https://api.example.com/users', json: [{ id: 1, name: 'Ada' }] },
    ]);

    const body = await page.evaluate(async () => {
        const res = await fetch('https://api.example.com/users');
        return res.json();
    });

    expect(body).toEqual([{ id: 1, name: 'Ada' }]);
});

test('assertAccessible passes on a well-formed page', async ({ page }) => {
    await page.setContent(`
        <!doctype html>
        <html lang="en">
            <head><title>Demo</title></head>
            <body>
                <main>
                    <h1>Welcome</h1>
                    <button type="button">Continue</button>
                </main>
            </body>
        </html>
    `);

    await assertAccessible(page);
});

test('retry wraps a flaky step', async () => {
    let calls = 0;
    const value = await retry(
        async () => {
            calls++;
            if (calls < 2) throw new Error('not ready yet');
            return 'ready';
        },
        { retries: 3, delayMs: 10 },
    );
    expect(value).toBe('ready');
});

test('screenshotName builds a stable baseline name', async ({ page }, testInfo) => {
    await page.setContent('<h1>Home</h1>');
    const name = screenshotName({ project: testInfo.project.name, title: 'Home page' });
    expect(name).toBe('chromium--home-page.png');
});
