// A small, framework-agnostic retry helper for flaky async operations.
//
// Playwright's web-first assertions already auto-wait, but some steps (a third-
// party login, an eventually-consistent API, a slow webhook) still need
// explicit retries. This helper is pure async/await with no Playwright
// dependency, so it is fully unit-testable.

export interface RetryOptions {
    /** Number of retries AFTER the initial attempt. Defaults to 2 (3 attempts total). */
    retries?: number;
    /** Base delay in ms before the first retry. Defaults to 100. */
    delayMs?: number;
    /** Exponential growth factor between retries. Defaults to 2. */
    factor?: number;
    /** Upper bound on any single delay. Defaults to 5000. */
    maxDelayMs?: number;
    /** Called before each retry with the error and the (1-based) retry number. */
    onRetry?: (error: unknown, attempt: number) => void;
}

/**
 * Exponential backoff for the Nth retry (1-based), capped at `maxDelayMs`.
 * Exposed separately so the timing policy can be tested without real waits.
 */
export function computeBackoff(attempt: number, opts: RetryOptions = {}): number {
    const { delayMs = 100, factor = 2, maxDelayMs = 5000 } = opts;
    const delay = delayMs * Math.pow(factor, attempt - 1);
    return Math.min(delay, maxDelayMs);
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Run `fn`, retrying on rejection with exponential backoff. Rethrows the last
 * error if every attempt fails — failures are surfaced, never swallowed.
 */
export async function retry<T>(fn: () => Promise<T>, opts: RetryOptions = {}): Promise<T> {
    const retries = opts.retries ?? 2;
    let lastError: unknown;

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;
            if (attempt === retries) break;
            opts.onRetry?.(error, attempt + 1);
            await sleep(computeBackoff(attempt + 1, opts));
        }
    }

    throw lastError;
}
