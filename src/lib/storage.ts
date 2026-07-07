import type { HistoryEntry } from './types';

const STORAGE_PREFIX = 'rsvp-reader:position:';
const HISTORY_KEY = 'rsvp-reader:history';

export function savePosition(url: string, index: number): void {
  localStorage.setItem(STORAGE_PREFIX + url, String(index));
}

export function getPosition(url: string): number {
  const raw = localStorage.getItem(STORAGE_PREFIX + url);
  if (raw === null) return 0;

  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function getHistory(): HistoryEntry[] {
  const raw = localStorage.getItem(HISTORY_KEY);
  if (raw === null) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function upsertHistoryEntry(entry: { url: string; title: string; wordCount: number }): void {
  const rest = getHistory().filter((existing) => existing.url !== entry.url);
  const updated: HistoryEntry = { ...entry, updatedAt: Date.now() };
  localStorage.setItem(HISTORY_KEY, JSON.stringify([updated, ...rest]));
}
