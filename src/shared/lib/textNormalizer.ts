export function normalizeSignalText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesAnyKeyword(normalizedText: string, keywords: readonly string[]): boolean {
  if (!normalizedText) {
    return false;
  }
  return keywords.some((keyword) => {
    const normalizedKeyword = normalizeSignalText(keyword);
    return normalizedKeyword.length > 0 && normalizedText.includes(normalizedKeyword);
  });
}
