/** Strip Arabic harakat / tatweel for dictionary lookup. */
export function stripHarakat(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/\u0640/g, "")
    .trim();
}

export function hasArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export function tokenizeArabicWords(text: string): string[] {
  return text
    .split(/[\s\u060C\u061B\u061F.,!?;:()[\]{}«»"""']+/u)
    .map((w) => stripHarakat(w))
    .filter((w) => w.length > 0 && hasArabic(w));
}

export function isLikelySingleWord(text: string): boolean {
  const words = tokenizeArabicWords(text);
  return words.length === 1;
}
