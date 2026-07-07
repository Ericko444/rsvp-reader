import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { extractArticle } from '../api/extract';

function loadFixture(name: string): string {
  return readFileSync(join(__dirname, 'fixtures', name), 'utf-8');
}

describe('extractArticle', () => {
  it('extracts clean title and body text from a well-formed article page', () => {
    const html = loadFixture('success.html');
    const result = extractArticle(html, 'https://example.com/newsletter/42');

    expect('error' in result).toBe(false);
    if ('error' in result) return;

    expect(result.title).toContain('Weekly Dev Digest');
    expect(result.text).toContain('build tooling in the JavaScript ecosystem');
    expect(result.text).toContain('annual survey');

    // Nav, ads, and footer junk should not leak into the extracted text
    expect(result.text).not.toContain('Sponsored');
    expect(result.text).not.toContain('Unsubscribe');
    expect(result.text).not.toContain('Manage preferences');
  });

  it('returns an error when the page has no extractable article content', () => {
    const html = loadFixture('malformed.html');
    const result = extractArticle(html, 'https://example.com/empty');

    expect('error' in result).toBe(true);
  });
});
