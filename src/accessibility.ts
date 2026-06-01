// Accessibility assertions backed by axe-core.
//
// This module wraps @axe-core/playwright into two ergonomic helpers. It is
// intentionally thin: all formatting lives in `format.ts` (pure, unit-tested),
// while this file only handles the Playwright + axe wiring that requires a live
// browser page.

import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { formatViolations, type A11yViolation } from './format';

export interface AccessibilityOptions {
    /** CSS selectors to scope the scan to (defaults to the whole page). */
    include?: string[];
    /** axe rule IDs to skip (e.g. ['color-contrast']). */
    disableRules?: string[];
}

/** Run an axe scan against `page` and return the raw violations. */
export async function getAccessibilityViolations(
    page: Page,
    options: AccessibilityOptions = {},
): Promise<A11yViolation[]> {
    let builder = new AxeBuilder({ page });

    if (options.include) {
        for (const selector of options.include) {
            builder = builder.include(selector);
        }
    }
    if (options.disableRules?.length) {
        builder = builder.disableRules(options.disableRules);
    }

    const results = await builder.analyze();
    return results.violations as unknown as A11yViolation[];
}

/**
 * Assert that `page` has no accessibility violations, throwing a formatted,
 * actionable error if it does. Use inside any test runner:
 *
 *   await assertAccessible(page);
 */
export async function assertAccessible(
    page: Page,
    options?: AccessibilityOptions,
): Promise<void> {
    const violations = await getAccessibilityViolations(page, options);
    if (violations.length > 0) {
        throw new Error(`Accessibility check failed:\n${formatViolations(violations)}`);
    }
}
