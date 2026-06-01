// Pure formatting helpers for accessibility results.
//
// Kept separate from `accessibility.ts` (which imports axe-core and Playwright)
// so this logic can be unit-tested without those runtime dependencies.

export interface A11yViolation {
    id: string;
    impact?: string | null;
    help: string;
    /** axe reports one entry per matching DOM node; we only need the count here. */
    nodes: unknown[];
}

/**
 * Render a list of axe violations as a readable, multi-line report. Returns a
 * friendly message when there are none, so it doubles as a success line.
 */
export function formatViolations(violations: A11yViolation[]): string {
    if (violations.length === 0) {
        return 'No accessibility violations detected.';
    }

    return violations
        .map((v) => {
            const count = Array.isArray(v.nodes) ? v.nodes.length : 0;
            const impact = v.impact ?? 'unknown';
            return `- [${impact}] ${v.id}: ${v.help} (${count} node${count === 1 ? '' : 's'})`;
        })
        .join('\n');
}
