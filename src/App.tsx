import { useState } from 'react';
import { UrlInput } from './components/UrlInput';
import { RsvpPlayer } from './components/RsvpPlayer';
import { splitIntoWords } from './lib/rsvp';
import { savePosition, getPosition } from './lib/storage';
import type { ExtractedArticle } from './lib/types';
import './App.css';

interface Article extends ExtractedArticle {
  url: string;
}

function App() {
  const [article, setArticle] = useState<Article | null>(null);

  function handleExtracted(extracted: ExtractedArticle, url: string) {
    setArticle({ ...extracted, url });
  }

  function handleBack() {
    setArticle(null);
  }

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

      {!article && <UrlInput onExtracted={handleExtracted} />}

      {article && (
        <main>
          <h2 className="article-title">{article.title}</h2>
          <RsvpPlayer
            key={article.url}
            words={splitIntoWords(article.text)}
            initialIndex={getPosition(article.url)}
            onPositionChange={(index) => savePosition(article.url, index)}
          />
        </main>
      )}
    </div>
  );
}

export default App;
