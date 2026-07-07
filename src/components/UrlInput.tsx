import { useState, type FormEvent } from 'react';
import { fetchArticle } from '../lib/api';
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
      const article = await fetchArticle(url.trim());
      setStatus('idle');
      onExtracted(article, url.trim());
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to extract this newsletter');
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
