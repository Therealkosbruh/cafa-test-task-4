export function sanitizePlainText(input: string, maxLength = 1000): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/javascript:/gi, '')
    .trim()
    .slice(0, maxLength);
}
