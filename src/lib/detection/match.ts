export function matchAll(pattern: RegExp, input: string): RegExpExecArray[] {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const regex = new RegExp(pattern.source, flags);
  const matches: RegExpExecArray[] = [];
  let match = regex.exec(input);
  while (match) {
    matches.push(match);
    if (match[0].length === 0) {
      regex.lastIndex += 1;
    }
    match = regex.exec(input);
  }
  return matches;
}

export function isWordChar(char: string | undefined): boolean {
  return char !== undefined && /[A-Za-z0-9_]/.test(char);
}

export function nearbyWindow(input: string, start: number, end: number, radius = 48): string {
  return input.slice(Math.max(0, start - radius), Math.min(input.length, end + radius));
}

export function hasContext(haystack: string, keywords: readonly string[]): boolean {
  const lower = haystack.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword));
}

export function digitCount(value: string): number {
  let count = 0;
  for (const char of value) {
    if (char >= "0" && char <= "9") count += 1;
  }
  return count;
}
