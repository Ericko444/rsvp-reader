import { describe, it, expect } from 'vitest';
import { splitIntoWords } from '../src/lib/rsvp';

describe('splitIntoWords', () => {
  it('splits plain text into words', () => {
    expect(splitIntoWords('the quick brown fox')).toEqual(['the', 'quick', 'brown', 'fox']);
  });

  it('handles punctuation attached to words without dropping it', () => {
    expect(splitIntoWords('Hello, world! Is this working?')).toEqual([
      'Hello,',
      'world!',
      'Is',
      'this',
      'working?',
    ]);
  });

  it('collapses multiple whitespace and newlines between words', () => {
    expect(splitIntoWords('one\n\n  two\t\tthree')).toEqual(['one', 'two', 'three']);
  });

  it('trims leading and trailing whitespace', () => {
    expect(splitIntoWords('   padded text   ')).toEqual(['padded', 'text']);
  });

  it('returns an empty array for empty or whitespace-only input', () => {
    expect(splitIntoWords('')).toEqual([]);
    expect(splitIntoWords('   \n\t  ')).toEqual([]);
  });
});
