const STORAGE_PREFIX = 'rsvp-reader:position:';

export function savePosition(url: string, index: number): void {
  localStorage.setItem(STORAGE_PREFIX + url, String(index));
}

export function getPosition(url: string): number {
  const raw = localStorage.getItem(STORAGE_PREFIX + url);
  if (raw === null) return 0;

  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}
