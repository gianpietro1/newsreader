// ---------------------------------------------------------------------------
// Generic result type — avoids throwing across async boundaries
// ---------------------------------------------------------------------------

export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

// ---------------------------------------------------------------------------
// NewsAPI domain types
// ---------------------------------------------------------------------------

export type ArticleSource = {
  id: string | null;
  name: string;
};

export type Article = {
  source: ArticleSource;
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
};

// ---------------------------------------------------------------------------
// NewsAPI response shapes
// ---------------------------------------------------------------------------

export type NewsApiSuccessResponse = {
  status: 'ok';
  totalResults: number;
  articles: Article[];
};

export type NewsApiErrorResponse = {
  status: 'error';
  code: string;
  message: string;
};

export type NewsApiResponse = NewsApiSuccessResponse | NewsApiErrorResponse;
