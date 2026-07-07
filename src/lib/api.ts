import type { ExtractedArticle } from './types';

export async function fetchArticle(url: string): Promise<ExtractedArticle> {
  let response: Response;
  try {
    response = await fetch(`/api/extract?url=${encodeURIComponent(url)}`);
  } catch {
    throw new Error('Failed to reach the extraction service');
  }

  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error ?? 'Failed to extract this newsletter');
  }

  return body as ExtractedArticle;
}
