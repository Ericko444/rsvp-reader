import type { HistoryEntry } from '../lib/types';

export interface HistoryItemView extends HistoryEntry {
  /** Fraction of the article read, from 0 to 1. */
  progress: number;
}

export interface HistoryListProps {
  entries: HistoryItemView[];
  onSelect: (url: string) => void;
}

export function HistoryList({ entries, onSelect }: HistoryListProps) {
  if (entries.length === 0) return null;

  return (
    <ul className="history-list">
      {entries.map((entry) => (
        <li key={entry.url}>
          <button type="button" className="history-item" onClick={() => onSelect(entry.url)}>
            <span className="history-item-title">{entry.title}</span>
            <span className="history-item-progress">{formatProgress(entry.progress)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function formatProgress(progress: number): string {
  if (progress >= 1) return 'Finished';
  return `${Math.round(progress * 100)}% read`;
}
