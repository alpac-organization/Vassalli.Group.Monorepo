export function truncateText(text: string, maxChars: number): string {
  const clean = (text ?? "").trim();
  return clean.length > maxChars
    ? `${clean.slice(0, maxChars - 1).trimEnd()}…`
    : clean;
}
