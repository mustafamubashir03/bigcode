import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/config/logger.config', () => ({
    default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }
}));

import { sanitizeMarkdown } from '../src/utils/helpers/markdown-sanitizer';

describe('sanitizeMarkdown', () => {
    it('removes script tags and event handlers', async () => {
        const result = await sanitizeMarkdown('<script>alert(1)</script><img src="x" onerror="alert(2)">hello');
        expect(result).not.toContain('<script');
        expect(result).not.toContain('onerror');
        expect(result).not.toContain('alert');
        expect(result).toContain('hello');
    });

    it('preserves plain markdown formatting', async () => {
        const result = await sanitizeMarkdown('**bold** and `code`');
        expect(result).toContain('**bold**');
        expect(result).toContain('`code`');
    });

    it('returns an empty string for empty or non-string input', async () => {
        expect(await sanitizeMarkdown('')).toBe('');
        expect(await sanitizeMarkdown(undefined as unknown as string)).toBe('');
    });
});
