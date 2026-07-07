import { describe, it, expect, beforeEach } from 'vitest';
import { savePosition, getPosition } from '../src/lib/storage';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips a saved position for a given URL', () => {
    savePosition('https://example.com/article', 42);
    expect(getPosition('https://example.com/article')).toBe(42);
  });

  it('returns 0 for a URL that has never been saved', () => {
    expect(getPosition('https://example.com/never-seen')).toBe(0);
  });

  it('keeps positions for different URLs independent', () => {
    savePosition('https://example.com/a', 10);
    savePosition('https://example.com/b', 20);

    expect(getPosition('https://example.com/a')).toBe(10);
    expect(getPosition('https://example.com/b')).toBe(20);
  });

  it('overwrites a previously saved position for the same URL', () => {
    savePosition('https://example.com/article', 5);
    savePosition('https://example.com/article', 15);

    expect(getPosition('https://example.com/article')).toBe(15);
  });
});
