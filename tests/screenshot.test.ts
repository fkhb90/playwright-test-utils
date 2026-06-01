import { describe, it, expect } from 'vitest';
import { screenshotName } from '../src/screenshot';

describe('screenshotName', () => {
    it('slugifies a single title', () => {
        expect(screenshotName({ title: 'Home page' })).toBe('home-page.png');
    });

    it('joins project, title, and label with --', () => {
        expect(screenshotName({ project: 'chromium', title: 'Checkout flow', label: 'mobile' })).toBe(
            'chromium--checkout-flow--mobile.png',
        );
    });

    it('drops empty or whitespace-only parts', () => {
        expect(screenshotName({ title: 'Dashboard', label: '   ' })).toBe('dashboard.png');
    });

    it('collapses non-alphanumeric runs into single hyphens', () => {
        expect(screenshotName({ title: 'User  &  Settings!!' })).toBe('user-settings.png');
    });
});
