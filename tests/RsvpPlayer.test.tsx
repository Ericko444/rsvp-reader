import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { RsvpPlayer } from '../src/components/RsvpPlayer';

const words = ['one', 'two', 'three', 'four', 'five'];

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('RsvpPlayer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the first word initially', () => {
    render(<RsvpPlayer words={words} onPositionChange={() => {}} />);
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('one');
  });

  it('advances to the next word over time when playing', () => {
    render(<RsvpPlayer words={words} onPositionChange={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));

    // Default 300 WPM -> 200ms per word
    advance(200);
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('two');

    advance(200);
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('three');
  });

  it('halts advancement when paused', () => {
    render(<RsvpPlayer words={words} onPositionChange={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    advance(200);
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('two');

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    advance(1000);
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('two');
  });

  it('rewind steps back one word and stops playback', () => {
    render(<RsvpPlayer words={words} onPositionChange={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    advance(400); // now at index 2 ("three")
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('three');

    fireEvent.click(screen.getByRole('button', { name: 'Rewind' }));
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('two');

    // playback should be paused now — advancing time shouldn't move it
    advance(1000);
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('two');
  });

  it('calls onPositionChange as the index advances', () => {
    const onPositionChange = vi.fn();
    render(<RsvpPlayer words={words} onPositionChange={onPositionChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    advance(200);

    expect(onPositionChange).toHaveBeenCalledWith(1);
  });

  it('starts from initialIndex when provided', () => {
    render(<RsvpPlayer words={words} initialIndex={3} onPositionChange={() => {}} />);
    expect(screen.getByTestId('rsvp-word')).toHaveTextContent('four');
  });
});
