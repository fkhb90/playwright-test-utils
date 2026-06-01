# playwright-test-utils

> Reusable [Playwright](https://playwright.dev) test utilities — declarative network mocking, smart retry, accessibility assertions, and stable screenshot naming. Stop re-writing the same fixtures in every project.

[![CI](https://github.com/fkhb90/playwright-test-utils/actions/workflows/ci.yml/badge.svg)](https://github.com/fkhb90/playwright-test-utils/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/playwright-test-utils.svg)](https://www.npmjs.com/package/playwright-test-utils)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)

Every Playwright suite ends up re-implementing the same handful of helpers: intercepting network calls, retrying a flaky step, checking accessibility, and naming screenshots consistently. `playwright-test-utils` packages those into a small, well-tested, framework-idiomatic library so you can delete the boilerplate.

The matching/timing logic is pure and unit-tested; the browser-facing helpers are thin wrappers over Playwright's own APIs.

## Features

- **`mockNetwork`** — declarative, first-match-wins request mocking. Fulfill with JSON/body, set status, or abort to simulate failures.
- **`retry`** — exponential-backoff retry for genuinely flaky steps, with an `onRetry` hook. Surfaces the final error instead of hiding it.
- **`assertAccessible`** — one-line axe-core accessibility assertion with a readable, actionable failure message.
- **`screenshotName`** — deterministic, filesystem-safe baseline names for visual diffs.
- **Tiny surface, typed throughout.** Tree-shakeable named exports; `@playwright/test` stays a peer dependency.

## Installation

```bash
npm install -D playwright-test-utils
```

`@playwright/test` is a peer dependency (you almost certainly already have it):

```bash
npm install -D @playwright/test
```

Requires Node.js >= 18.

## Usage

### Declarative network mocking

```ts
import { test, expect } from '@playwright/test';
import { mockNetwork } from 'playwright-test-utils';

test('renders users from the API', async ({ page }) => {
    await mockNetwork(page, [
        { url: 'https://api.example.com/users', json: [{ id: 1, name: 'Ada' }] },
        { url: 'https://api.example.com/*', status: 404 }, // catch-all fallback
        { url: /\/analytics\//, abort: true },             // block trackers
    ]);

    await page.goto('/');
    await expect(page.getByText('Ada')).toBeVisible();
});
```

### Retry a flaky step

```ts
import { retry } from 'playwright-test-utils';

const token = await retry(() => fetchAuthToken(), {
    retries: 3,
    delayMs: 200,
    onRetry: (err, attempt) => console.warn(`auth retry #${attempt}:`, err),
});
```

### Accessibility assertion

```ts
import { assertAccessible } from 'playwright-test-utils';

test('home page is accessible', async ({ page }) => {
    await page.goto('/');
    await assertAccessible(page, { disableRules: ['color-contrast'] });
});
```

### Stable screenshot names

```ts
import { screenshotName } from 'playwright-test-utils';

test('home', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.screenshot({
        path: `screenshots/${screenshotName({ project: testInfo.project.name, title: testInfo.title })}`,
    });
    // -> screenshots/chromium--home.png
});
```

## Before / After

**Before** — copy-pasted into every spec:

```ts
await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.includes('/api/users')) {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(users) });
    }
    return route.continue();
});
```

**After**:

```ts
await mockNetwork(page, [{ url: '**/api/users', json: users }]);
```

## Examples

Runnable Playwright specs live in [`examples/`](examples/example.spec.ts):

```bash
npm install
npx playwright install chromium
npm run example
```

## Roadmap

- [ ] **v0.2** — `mockNetwork` request assertions (`expect(mock).toHaveBeenRequested()`)
- [ ] **v0.3** — `retry` integration as a Playwright fixture (`test.extend`)
- [ ] **v0.4** — accessibility results as an attached HTML report artifact
- [ ] **v0.5** — test-data factory helpers
- [ ] **v1.0** — stable API + cookbook docs

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The pure logic is covered by Vitest unit
tests (`npm test`); browser behavior is demonstrated by the Playwright examples.

```bash
git clone https://github.com/fkhb90/playwright-test-utils.git
cd playwright-test-utils
npm install
npm test
```

## Related projects

- [url-filter-analyzer](https://github.com/fkhb90/url-filter-analyzer) — lint, test, and analyze ad-block / URL filter lists.

## License

[MIT](LICENSE) © fkhb90
