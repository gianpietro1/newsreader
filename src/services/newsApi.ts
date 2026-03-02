import { NEWS_API_KEY, NEWS_API_BASE_URL } from '../config/constants';
import type {
  Article,
  NewsApiResponse,
  Result,
} from '../types/news';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

function err<T>(error: Error): Result<T> {
  return { ok: false, error };
}

async function request(
  endpoint: string,
  params: Record<string, string>,
): Promise<Result<Article[]>> {
  const query = new URLSearchParams({ ...params, apiKey: NEWS_API_KEY });
  const url = `${NEWS_API_BASE_URL}/${endpoint}?${query.toString()}`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Network request failed';
    return err(new Error(`Network error: ${message}`));
  }

  let body: NewsApiResponse;
  try {
    body = (await response.json()) as NewsApiResponse;
  } catch {
    return err(new Error(`Failed to parse response (HTTP ${response.status})`));
  }

  if (body.status === 'error') {
    return err(new Error(`NewsAPI error [${body.code}]: ${body.message}`));
  }

  return ok(body.articles);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetch top headlines for a given country (ISO 3166-1 alpha-2, e.g. "us").
 * Returns up to `pageSize` articles (max 100 per NewsAPI docs).
 */
export async function fetchTopHeadlines(
  country: string,
  pageSize: number,
): Promise<Result<Article[]>> {
  return request('top-headlines', {
    country,
    pageSize: String(pageSize),
  });
}

/**
 * Search all articles matching `query`.
 * Returns up to `pageSize` articles sorted by relevance.
 */
export async function fetchEverything(
  query: string,
  pageSize: number,
): Promise<Result<Article[]>> {
  return request('everything', {
    q: query,
    pageSize: String(pageSize),
    sortBy: 'relevancy',
  });
}
