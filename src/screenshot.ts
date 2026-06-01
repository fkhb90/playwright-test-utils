// Deterministic, filesystem-safe screenshot names.
//
// Stable names are what make visual-diff baselines reproducible across machines
// and CI. Pure function — easy to test, no Playwright needed.

export interface ScreenshotNameParts {
    /** Usually the test title. */
    title: string;
    /** Optional project / browser name to disambiguate cross-browser baselines. */
    project?: string;
    /** Optional extra label, e.g. a viewport or state ('mobile', 'logged-in'). */
    label?: string;
}

function slug(value: string): string {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Build a `.png` name from its parts, slugified and joined with `--`. Empty or
 * missing parts are dropped, so `screenshotName({ title: 'Home page' })`
 * yields `home-page.png`.
 */
export function screenshotName(parts: ScreenshotNameParts): string {
    const segments = [parts.project, parts.title, parts.label]
        .filter((s): s is string => Boolean(s && s.trim()))
        .map(slug)
        .filter((s) => s.length > 0);

    return segments.join('--') + '.png';
}
