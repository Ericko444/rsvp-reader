import { describe, it, expect, beforeEach } from 'vitest';
import { savePosition, getPosition, getHistory, upsertHistoryEntry } from '../src/lib/storage';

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

describe('history', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns an empty array when no history has been saved', () => {
    expect(getHistory()).toEqual([]);
  });

  it('adds a new entry and round-trips its fields', () => {
    upsertHistoryEntry({ url: 'https://example.com/a', title: 'Article A', wordCount: 100 });

    const history = getHistory();
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ url: 'https://example.com/a', title: 'Article A', wordCount: 100 });
    expect(typeof history[0].updatedAt).toBe('number');
  });

  it('orders entries most-recently-upserted first', () => {
    upsertHistoryEntry({ url: 'https://example.com/a', title: 'Article A', wordCount: 100 });
    upsertHistoryEntry({ url: 'https://example.com/b', title: 'Article B', wordCount: 200 });

    expect(getHistory().map((e) => e.url)).toEqual([
      'https://example.com/b',
      'https://example.com/a',
    ]);
  });

  it('updates an existing entry in place and moves it to the top', () => {
    upsertHistoryEntry({ url: 'https://example.com/a', title: 'Article A', wordCount: 100 });
    upsertHistoryEntry({ url: 'https://example.com/b', title: 'Article B', wordCount: 200 });
    upsertHistoryEntry({ url: 'https://example.com/a', title: 'Article A (updated)', wordCount: 150 });

    const history = getHistory();
    expect(history).toHaveLength(2);
    expect(history.map((e) => e.url)).toEqual([
      'https://example.com/a',
      'https://example.com/b',
    ]);
    expect(history[0]).toMatchObject({ title: 'Article A (updated)', wordCount: 150 });
  });
});
