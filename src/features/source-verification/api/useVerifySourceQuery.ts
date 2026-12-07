'use client';

import { useQuery } from '@tanstack/react-query';
import type { VerifiedSourceMetadata } from '@/entities/animal/model/types';

async function fetchVerifiedSource(
  doi: string,
  signal?: AbortSignal
): Promise<VerifiedSourceMetadata> {
  const response = await fetch(`/api/sources/verify?doi=${encodeURIComponent(doi)}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error('Не удалось проверить DOI источника.');
  }
  return (await response.json()) as VerifiedSourceMetadata;
}

export function useVerifySourceQuery(doi: string, enabled: boolean) {
  return useQuery<VerifiedSourceMetadata, Error>({
    queryKey: ['verify-source', doi],
    queryFn: ({ signal }) => fetchVerifiedSource(doi, signal),
    enabled: enabled && doi.length > 0,
    staleTime: 1000 * 60 * 60,
    retry: 1,
  });
}
