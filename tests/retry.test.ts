import { describe, it, expect, vi } from 'vitest';
import { computeBackoff, retry } from '../src/retry';

describe('computeBackoff', () => {
    it('grows exponentially from the base delay', () => {
        const opts = { delayMs: 100, factor: 2 };
        expect(computeBackoff(1, opts)).toBe(100);
        expect(computeBackoff(2, opts)).toBe(200);
        expect(computeBackoff(3, opts)).toBe(400);
    });

    it('caps at maxDelayMs', () => {
        expect(computeBackoff(5, { delayMs: 100, factor: 2, maxDelayMs: 250 })).toBe(250);
    });
});

describe('retry', () => {
    it('resolves once the function eventually succeeds', async () => {
        let calls = 0;
        const fn = vi.fn(async () => {
            calls++;
            if (calls < 3) throw new Error('transient');
            return 'ok';
        });

        const result = await retry(fn, { retries: 2, delayMs: 0 });
        expect(result).toBe('ok');
        expect(fn).toHaveBeenCalledTimes(3);
    });

    it('rethrows the last error after exhausting retries', async () => {
        const fn = vi.fn(async () => {
            throw new Error('always fails');
        });

        await expect(retry(fn, { retries: 1, delayMs: 0 })).rejects.toThrow('always fails');
        expect(fn).toHaveBeenCalledTimes(2); // initial attempt + 1 retry
    });

    it('invokes onRetry before each retry with a 1-based attempt number', async () => {
        const attempts: number[] = [];
        let calls = 0;
        await retry(
            async () => {
                calls++;
                if (calls < 3) throw new Error('x');
                return 1;
            },
            { retries: 3, delayMs: 0, onRetry: (_e, attempt) => attempts.push(attempt) },
        );
        expect(attempts).toEqual([1, 2]);
    });
});
