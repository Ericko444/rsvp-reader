import { useEffect, useRef, useState } from 'react';

export interface RsvpPlayerProps {
  words: string[];
  initialIndex?: number;
  onPositionChange: (index: number) => void;
}

const MIN_WPM = 100;
const MAX_WPM = 900;
const WPM_STEP = 25;

export function RsvpPlayer({ words, initialIndex = 0, onPositionChange }: RsvpPlayerProps) {
  const [index, setIndex] = useState(() => clampIndex(initialIndex, words.length));
  const [wpm, setWpm] = useState(300);
  const [isPlaying, setIsPlaying] = useState(false);

  const onPositionChangeRef = useRef(onPositionChange);
  onPositionChangeRef.current = onPositionChange;

  useEffect(() => {
    onPositionChangeRef.current(index);
  }, [index]);

  useEffect(() => {
    if (!isPlaying) return;

    const msPerWord = 60000 / wpm;
    const timer = setInterval(() => {
      setIndex((current) => {
        const next = current + 1;
        if (next >= words.length) {
          setIsPlaying(false);
          return current;
        }
        return next;
      });
    }, msPerWord);

    return () => clearInterval(timer);
  }, [isPlaying, wpm, words.length]);

  const isFinished = index >= words.length - 1;

  function handlePlayPause() {
    if (isFinished && !isPlaying) {
      setIndex(0);
    }
    setIsPlaying((playing) => !playing);
  }

  function handleRewind() {
    setIsPlaying(false);
    setIndex((current) => Math.max(0, current - 1));
  }

  return (
    <div className="rsvp-player">
      <div className="rsvp-word" data-testid="rsvp-word">
        {words[index] ?? ''}
      </div>

      <div className="rsvp-controls">
        <button type="button" onClick={handleRewind} aria-label="Rewind">
          ⏮ Rewind
        </button>
        <button type="button" onClick={handlePlayPause} aria-label={isPlaying ? 'Pause' : 'Play'}>
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
      </div>

      <div className="rsvp-speed">
        <label htmlFor="wpm-slider">{wpm} WPM</label>
        <input
          id="wpm-slider"
          type="range"
          min={MIN_WPM}
          max={MAX_WPM}
          step={WPM_STEP}
          value={wpm}
          onChange={(e) => setWpm(Number(e.target.value))}
        />
      </div>

      <div className="rsvp-progress">
        {words.length > 0 ? `${index + 1} / ${words.length}` : ''}
      </div>
    </div>
  );
}

function clampIndex(index: number, length: number): number {
  if (length === 0) return 0;
  return Math.min(Math.max(index, 0), length - 1);
}
