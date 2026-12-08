import type { HeroHeadlineLine } from "@/types/cms";

/**
 * Splits a hero heading into balanced display lines and automatically
 * highlights the final word/token in champagne gold.
 */
export function buildHeroHeadingLines(heading: string): HeroHeadlineLine[] {
  const words = heading.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  if (words.length === 1) {
    return [{ text: words[0], highlight: null }];
  }

  const lastWord = words[words.length - 1];
  const prefixWords = words.slice(0, -1);

  const lines: string[] = [];
  let current = "";

  for (const word of prefixWords) {
    if (!current) {
      current = word;
    } else if (word === "&" || current.length + 1 + word.length <= 19) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }

  return lines.map((lineText, idx) => ({
    text: lineText,
    highlight: idx === lines.length - 1 ? lastWord : null,
  }));
}
