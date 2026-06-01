// Declarative network mocking for Playwright.
//
// The matching logic (`globToRegExp`, `matchRoute`) is deliberately pure and
// framework-free so it can be unit-tested without launching a browser. Only the
// thin `mockNetwork` adapter touches Playwright — and it does so through a
// type-only import, so importing this module never loads Playwright at runtime.

import type { Page, Route } from '@playwright/test';

export interface MockRule {
    /** A URL glob (supports `*`) or a RegExp to match the request URL against. */
    url: string | RegExp;
    /** HTTP status to fulfill with. Defaults to 200. */
    status?: number;
    /** Raw response body. Ignored if `json` is provided. */
    body?: string;
    /** Response body as JSON. Sets `application/json` content type unless overridden. */
    json?: unknown;
    /** Response content type. */
    contentType?: string;
    /** Abort the request instead of fulfilling it (simulates a network failure). */
    abort?: boolean;
}

const GLOB_SPECIALS = /[.+?()[\]{}\\$^=!|/-]/g;

/**
 * Convert a URL glob into an anchored RegExp. `*` (and `**`) match any sequence
 * of characters; everything else is matched literally. Anchoring with `^`/`$`
 * means a rule only matches the whole URL, which avoids surprising partial hits.
 */
export function globToRegExp(glob: string): RegExp {
    let out = '';
    let literalStart = 0;

    for (let i = 0; i < glob.length; i++) {
        const char = glob[i];
        if (char !== '*') continue;

        if (literalStart < i) {
            out += glob.slice(literalStart, i).replace(GLOB_SPECIALS, '\\$&');
        }

        // Collapse `**` into `*`; both mean "any sequence" for URL matching.
        if (glob[i + 1] === '*') i++;
        out += '.*';
        literalStart = i + 1;
    }

    if (literalStart < glob.length) {
        out += glob.slice(literalStart).replace(GLOB_SPECIALS, '\\$&');
    }

    return new RegExp('^' + out + '$');
}

/**
 * Return the first rule whose pattern matches `url`, or `undefined` if none do.
 * First-match-wins lets callers order specific rules before catch-all rules.
 */
export function matchRoute(url: string, rules: MockRule[]): MockRule | undefined {
    for (const rule of rules) {
        const re = rule.url instanceof RegExp ? rule.url : globToRegExp(rule.url);
        if (re.test(url)) return rule;
    }
    return undefined;
}

/**
 * Install `rules` as route handlers on `page`. Requests matching a rule are
 * fulfilled (or aborted) per that rule; unmatched requests fall through to the
 * network unchanged via `route.continue()`.
 */
export async function mockNetwork(page: Page, rules: MockRule[]): Promise<void> {
    await page.route('**/*', async (route: Route) => {
        const rule = matchRoute(route.request().url(), rules);
        if (!rule) {
            await route.continue();
            return;
        }
        if (rule.abort) {
            await route.abort();
            return;
        }
        await route.fulfill({
            status: rule.status ?? 200,
            contentType:
                rule.contentType ?? (rule.json !== undefined ? 'application/json' : 'text/plain'),
            body: rule.json !== undefined ? JSON.stringify(rule.json) : rule.body ?? '',
        });
    });
}
