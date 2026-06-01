import { describe, it, expect } from 'vitest';
import { formatViolations, type A11yViolation } from '../src/format';

describe('formatViolations', () => {
    it('returns a friendly message when there are no violations', () => {
        expect(formatViolations([])).toBe('No accessibility violations detected.');
    });

    it('renders each violation with impact, id, help, and node count', () => {
        const violations: A11yViolation[] = [
            { id: 'color-contrast', impact: 'serious', help: 'Elements must have sufficient color contrast', nodes: [{}, {}] },
            { id: 'label', impact: 'critical', help: 'Form elements must have labels', nodes: [{}] },
        ];
        const out = formatViolations(violations);
        expect(out).toContain('[serious] color-contrast: Elements must have sufficient color contrast (2 nodes)');
        expect(out).toContain('[critical] label: Form elements must have labels (1 node)');
    });

    it('falls back to "unknown" impact when impact is null', () => {
        expect(formatViolations([{ id: 'x', impact: null, help: 'h', nodes: [] }])).toContain('[unknown] x');
    });
});
