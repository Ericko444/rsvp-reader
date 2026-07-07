import { useState } from 'react';
import { UrlInput } from './components/UrlInput';
import { RsvpPlayer } from './components/RsvpPlayer';
import { HistoryList, type HistoryItemView } from './components/HistoryList';
import { splitIntoWords } from './lib/rsvp';
import { fetchArticle } from './lib/api';
import { savePosition, getPosition, getHistory, upsertHistoryEntry } from './lib/storage';
import type { ExtractedArticle } from './lib/types';
import './App.css';

interface Article {
  url: string;
  title: string;
  words: string[];
}

type HistoryStatus = 'idle' | 'loading' | 'error';

function App() {
  const [article, setArticle] = useState<Article | null>(null);
  const [historyStatus, setHistoryStatus] = useState<HistoryStatus>('idle');
  const [historyError, setHistoryError] = useState('');

  function openArticle(extracted: ExtractedArticle, url: string) {
    const words = splitIntoWords(extracted.text);
    upsertHistoryEntry({ url, title: extracted.title, wordCount: words.length });
    setArticle({ url, title: extracted.title, words });
  }

  function handleExtracted(extracted: ExtractedArticle, url: string) {
    openArticle(extracted, url);
  }

  async function handleHistorySelect(url: string) {
    if (historyStatus === 'loading') return;

    setHistoryStatus('loading');
    setHistoryError('');

    try {
      const extracted = await fetchArticle(url);
      setHistoryStatus('idle');
      openArticle(extracted, url);
    } catch (err) {
      setHistoryStatus('error');
      setHistoryError(err instanceof Error ? err.message : 'Failed to extract this newsletter');
    }
  }

  function handleBack() {
    setArticle(null);
  }

  const historyEntries: HistoryItemView[] = getHistory().map((entry) => ({
    ...entry,
    progress: entry.wordCount > 0 ? Math.min(1, (getPosition(entry.url) + 1) / entry.wordCount) : 0,
  }));

  return (
    <div className="app">
      <header className="app-header">
        <h1>RSVP Reader</h1>
        {article && (
          <button type="button" className="back-button" onClick={handleBack}>
            ← New URL
          </button>
        )}
      </header>

      {!article && (
        <>
          <UrlInput onExtracted={handleExtracted} />
          {historyStatus === 'loading' && <p className="history-status">Loading…</p>}
          {historyStatus === 'error' && (
            <p className="history-status history-status-error" role="alert">
              {historyError}
            </p>
          )}
          <HistoryList entries={historyEntries} onSelect={handleHistorySelect} />
        </>
      )}

      {article && (
        <main>
          <h2 className="article-title">{article.title}</h2>
          <RsvpPlayer
            key={article.url}
            words={article.words}
            initialIndex={getPosition(article.url)}
            onPositionChange={(index) => savePosition(article.url, index)}
          />
        </main>
      )}
    </div>
  );
}

export default App;
