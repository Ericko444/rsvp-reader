export interface ExtractedArticle {
  title: string;
  text: string;
}

export interface HistoryEntry {
  url: string;
  title: string;
  wordCount: number;
  updatedAt: number;
}
