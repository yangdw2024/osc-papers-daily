export interface OscMetrics {
  pce?: string;
  voc?: string;
  jsc?: string;
  ff?: string;
  materials?: string[];
}

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  publishedDate: string;
  source: "OpenAlex" | "Crossref" | "arXiv" | "Semantic Scholar" | string;
  journal?: string;
  url: string;
  doi?: string;
  arxivId?: string;
  citations?: number;
  metrics?: OscMetrics;
  tags: string[];
  fetchedAt: string;
}

export interface FetchResult {
  totalFetched: number;
  newPapers: number;
  duplicates: number;
  sources?: Record<string, number>;
  errors: string[];
}

export interface TagInfo {
  name: string;
  count: number;
}
