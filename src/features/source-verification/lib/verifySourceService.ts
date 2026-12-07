import type { VerifiedSourceMetadata } from '@/entities/animal/model/types';

const DOI_PATTERN = /^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/;

interface CrossrefWorkMessage {
  title?: string[];
  publisher?: string;
  'is-referenced-by-count'?: number;
  issued?: {
    'date-parts'?: number[][];
  };
}

interface CrossrefResponse {
  message?: CrossrefWorkMessage;
}

interface OpenAlexResponse {
  display_name?: string;
  publication_year?: number;
  cited_by_count?: number;
  primary_location?: {
    source?: {
      display_name?: string;
    };
  };
}

export function isValidDoi(doi: string): boolean {
  return DOI_PATTERN.test(doi);
}

async function fetchFromCrossref(doi: string): Promise<VerifiedSourceMetadata | null> {
  const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(4500),
    next: { revalidate: 86400 },
  });
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as CrossrefResponse;
  const msg = data.message;
  if (!msg) {
    return null;
  }
  return {
    doi,
    verified: true,
    provider: 'crossref',
    title: msg.title?.[0],
    publishedYear: msg.issued?.['date-parts']?.[0]?.[0],
    citationCount: msg['is-referenced-by-count'],
    publisher: msg.publisher,
    checkedAt: new Date().toISOString(),
  };
}

async function fetchFromOpenAlex(doi: string): Promise<VerifiedSourceMetadata | null> {
  const url = `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(doi)}`;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(4500),
    next: { revalidate: 86400 },
  });
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as OpenAlexResponse;
  return {
    doi,
    verified: true,
    provider: 'openalex',
    title: data.display_name,
    publishedYear: data.publication_year,
    citationCount: data.cited_by_count,
    publisher: data.primary_location?.source?.display_name,
    checkedAt: new Date().toISOString(),
  };
}

export async function verifySourceByDoi(doi: string): Promise<VerifiedSourceMetadata> {
  const providers = [fetchFromCrossref, fetchFromOpenAlex];

  for (const fetchProvider of providers) {
    try {
      const result = await fetchProvider(doi);
      if (result) {
        return result;
      }
    } catch {
      // Try next registry provider
    }
  }

  return {
    doi,
    verified: false,
    provider: 'fallback',
    checkedAt: new Date().toISOString(),
    errorMessage: 'Не удалось связаться с Crossref/OpenAlex. Используются локальные метаданные базы.',
  };
}
