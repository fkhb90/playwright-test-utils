import { describe, it, expect } from 'vitest';
import { globToRegExp, matchRoute, type MockRule } from '../src/network';

describe('globToRegExp', () => {
    it('matches a glob against a full URL', () => {
        const re = globToRegExp('https://api.example.com/*');
        expect(re.test('https://api.example.com/users')).toBe(true);
        expect(re.test('https://api.example.com/')).toBe(true);
    });

    it('anchors the match so unrelated hosts do not match', () => {
        const re = globToRegExp('https://api.example.com/*');
        expect(re.test('https://evil.com/?x=https://api.example.com/u')).toBe(false);
    });

    it('treats ** the same as * (any sequence)', () => {
        expect(globToRegExp('**/users').test('https://api.example.com/v1/users')).toBe(true);
    });
});

describe('matchRoute', () => {
    const rules: MockRule[] = [
        { url: 'https://api.example.com/users', json: [{ id: 1 }] },
        { url: 'https://api.example.com/*', status: 404 },
        { url: /\/analytics\//, abort: true },
    ];

    it('returns the first matching rule (specific before catch-all)', () => {
        expect(matchRoute('https://api.example.com/users', rules)).toBe(rules[0]);
    });

    it('falls through to a later glob rule', () => {
        expect(matchRoute('https://api.example.com/orders', rules)).toBe(rules[1]);
    });

    it('supports RegExp rules', () => {
        expect(matchRoute('https://cdn.example.com/analytics/t.js', rules)).toBe(rules[2]);
    });

    it('returns undefined when nothing matches', () => {
        expect(matchRoute('https://example.org/', rules)).toBeUndefined();
    });
});
