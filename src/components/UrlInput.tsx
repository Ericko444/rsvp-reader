import { useState, type FormEvent } from 'react';
import type { ExtractedArticle } from '../lib/types';

export interface UrlInputProps {
  onExtracted: (article: ExtractedArticle, url: string) => void;
}

type Status = 'idle' | 'loading' | 'error';

export function UrlInput({ onExtracted }: UrlInputProps) {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setStatus('loading');
    setError('');

    try {
      const response = await fetch(`/api/extract?url=${encodeURIComponent(url.trim())}`);
      const body = await response.json();

      if (!response.ok) {
        setStatus('error');
        setError(body.error ?? 'Failed to extract this newsletter');
        return;
      }

      setStatus('idle');
      onExtracted(body as ExtractedArticle, url.trim());
    } catch {
      setStatus('error');
      setError('Failed to reach the extraction service');
    }
  }

  return (
    <form className="url-input" onSubmit={handleSubmit}>
      <input
        type="url"
        placeholder="Paste a newsletter URL..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        disabled={status === 'loading'}
        required
      />
      <button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Loading…' : 'Read'}
      </button>
      {status === 'error' && (
        <p className="url-input-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
