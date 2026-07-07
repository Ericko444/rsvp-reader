import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';
import type { IncomingMessage, ServerResponse } from 'http';

interface VercelRequest extends IncomingMessage {
  query: Partial<{ [key: string]: string | string[] }>;
}

interface VercelResponse extends ServerResponse {
  status(code: number): VercelResponse;
  json(body: unknown): VercelResponse;
}

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export interface ExtractedArticle {
  title: string;
  text: string;
}

export interface ExtractError {
  error: string;
}

export function extractArticle(html: string, url: string): ExtractedArticle | ExtractError {
  let article;
  try {
    const dom = new JSDOM(html, { url });
    const reader = new Readability(dom.window.document);
    article = reader.parse();
  } catch {
    return { error: 'Could not extract readable content from this URL' };
  }

  const MIN_CONTENT_LENGTH = 200;
  if (!article || (article.textContent?.trim().length ?? 0) < MIN_CONTENT_LENGTH) {
    return { error: 'Could not extract readable content from this URL' };
  }

  return {
    title: article.title ?? '',
    text: article.textContent.trim(),
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const rawUrl = req.query.url;
  const url = Array.isArray(rawUrl) ? rawUrl[0] : rawUrl;

  if (!url) {
    res.status(400).json({ error: 'Missing "url" query parameter' });
    return;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    res.status(400).json({ error: 'Invalid URL' });
    return;
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    res.status(400).json({ error: 'URL must use http or https' });
    return;
  }

  let html: string;
  try {
    const response = await fetch(parsedUrl.toString(), {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!response.ok) {
      res.status(502).json({ error: `Failed to fetch URL (status ${response.status})` });
      return;
    }
    html = await response.text();
  } catch {
    res.status(502).json({ error: 'Failed to fetch URL' });
    return;
  }

  const result = extractArticle(html, parsedUrl.toString());
  if ('error' in result) {
    res.status(422).json(result);
    return;
  }

  res.status(200).json(result);
}
