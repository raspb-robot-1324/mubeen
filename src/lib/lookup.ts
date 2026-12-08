import {
  hasArabic,
  isLikelySingleWord,
  stripHarakat,
  tokenizeArabicWords,
} from "./arabic";
import { lookupLocal, type DictionaryEntry } from "./dictionary";
import { diacritizeArabic, hasHarakatMarks } from "./tashkeel";

export type LookupResult = {
  query: string;
  translation: string;
  harakat: string;
  definitionAr: string;
  definitionEn: string;
  pos?: string;
  sources: string[];
  isPhrase: boolean;
  showHarakat: boolean;
};

export type LookupOptions = {
  showHarakat?: boolean;
};

/** Reject “translations” that are still mostly Arabic (common MyMemory failure). */
export function isUsableEnglish(text: string): boolean {
  const t = text.trim();
  if (!t || /MYMEMORY WARNING/i.test(t)) return false;
  const arabic = (t.match(/[\u0600-\u06FF]/g) || []).length;
  const latin = (t.match(/[A-Za-z]/g) || []).length;
  if (latin < 2) return false;
  if (arabic === 0) return true;
  return latin >= arabic * 2;
}

async function translateGoogleFree(text: string): Promise<string | null> {
  try {
    const url = new URL("https://translate.googleapis.com/translate_a/single");
    url.searchParams.set("client", "gtx");
    url.searchParams.set("sl", "ar");
    url.searchParams.set("tl", "en");
    url.searchParams.set("dt", "t");
    url.searchParams.set("q", text.slice(0, 450));
    const res = await fetch(url.toString(), {
      headers: { Accept: "*/*" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const joined = data[0]
      .map((part) => (Array.isArray(part) ? String(part[0] ?? "") : ""))
      .join("")
      .trim();
    return isUsableEnglish(joined) ? joined : null;
  } catch {
    return null;
  }
}

async function translateMyMemory(text: string): Promise<string | null> {
  try {
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", text.slice(0, 450));
    url.searchParams.set("langpair", "ar|en");
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseData?: { translatedText?: string };
    };
    const t = data.responseData?.translatedText?.trim();
    if (!t || !isUsableEnglish(t)) return null;
    return t;
  } catch {
    return null;
  }
}

async function translateToEnglish(text: string): Promise<{
  translation: string | null;
  source?: string;
}> {
  const google = await translateGoogleFree(text);
  if (google) return { translation: google, source: "Google Translate" };

  const memory = await translateMyMemory(text);
  if (memory) return { translation: memory, source: "MyMemory" };

  return { translation: null };
}

function localPhraseTranslation(text: string): string | null {
  const words = tokenizeArabicWords(text);
  if (words.length === 0) return null;
  const parts: string[] = [];
  let hits = 0;
  for (const w of words) {
    const entry = lookupLocal(w);
    if (entry?.definitionEn) {
      hits += 1;
      parts.push(entry.definitionEn.split(/[.;]/)[0].trim());
    } else {
      parts.push(stripHarakat(w));
    }
  }
  if (hits === 0) return null;
  const joined = parts.join(" · ");
  return isUsableEnglish(joined) ? joined : null;
}

async function wiktionaryHarakatAndDef(
  word: string,
): Promise<Partial<DictionaryEntry> | null> {
  const key = stripHarakat(word);
  try {
    const api = new URL("https://ar.wiktionary.org/w/api.php");
    api.searchParams.set("action", "query");
    api.searchParams.set("format", "json");
    api.searchParams.set("prop", "extracts");
    api.searchParams.set("exintro", "1");
    api.searchParams.set("explaintext", "1");
    api.searchParams.set("redirects", "1");
    api.searchParams.set("titles", key);
    api.searchParams.set("origin", "*");

    const res = await fetch(api.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          { title?: string; extract?: string; missing?: string }
        >;
      };
    };
    const pages = data.query?.pages;
    if (!pages) return null;
    const page = Object.values(pages)[0];
    if (!page || page.missing != null || !page.extract) return null;

    const extract = page.extract.replace(/\n+/g, " ").trim();
    const vocalMatch = extract.match(
      /[\u0600-\u06FF][\u0600-\u06FF\u064B-\u065F\u0670]{2,}/,
    );
    const harakat =
      vocalMatch && /[\u064B-\u065F\u0670]/.test(vocalMatch[0])
        ? vocalMatch[0]
        : undefined;

    return {
      word: key,
      harakat,
      definitionAr: extract.slice(0, 280),
      definitionEn: "",
    };
  } catch {
    return null;
  }
}

function heuristicHarakat(word: string): string {
  const w = stripHarakat(word);
  if (w.length <= 1) return w;
  const chars = [...w];
  const out: string[] = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    out.push(ch);
    const next = chars[i + 1];
    const isLetter = /[\u0621-\u064A]/.test(ch);
    const nextLetter = next && /[\u0621-\u064A]/.test(next);
    if (!isLetter || !nextLetter) continue;
    if (ch === "ا" || ch === "و" || ch === "ي" || ch === "ى") continue;
    if (next === "ا") {
      out.push("َ");
      continue;
    }
    if (next === "و") {
      out.push("ُ");
      continue;
    }
    if (next === "ي" || next === "ى") {
      out.push("ِ");
      continue;
    }
    out.push("َ");
  }
  return out.join("");
}

export async function lookupSelection(
  raw: string,
  options: LookupOptions = {},
): Promise<LookupResult> {
  const showHarakat = options.showHarakat !== false;
  const query = raw.replace(/\s+/g, " ").trim();
  if (!query || !hasArabic(query)) {
    return {
      query,
      translation: "",
      harakat: query,
      definitionAr: "حدّد نصاً عربياً للترجمة والتعريف.",
      definitionEn: "Select Arabic text to translate and define.",
      sources: ["local"],
      isPhrase: false,
      showHarakat,
    };
  }

  const sources: string[] = [];
  const single = isLikelySingleWord(query);
  const local = single ? lookupLocal(query) : null;

  let harakat = "";
  let definitionAr = local?.definitionAr || "";
  let definitionEn = local?.definitionEn || "";
  let pos = local?.pos;
  if (local) sources.push("قاموس مُبِين");

  if (showHarakat) {
    // Primary: neural diacritizer (free, offline after first download).
    const neural = await diacritizeArabic(query);
    if (neural) {
      harakat = neural.harakat;
      sources.push("تشكيل عصبي");
    }

    // Secondary: curated dictionary / Wiktionary if model missed marks.
    if (!hasHarakatMarks(harakat) && local?.harakat) {
      harakat = local.harakat;
      sources.push("قاموس مُبِين");
    }

    if (single && !definitionAr) {
      const wiki = await wiktionaryHarakatAndDef(query);
      if (wiki) {
        sources.push("ويكاموس");
        if (!hasHarakatMarks(harakat) && wiki.harakat) harakat = wiki.harakat;
        if (!definitionAr && wiki.definitionAr) definitionAr = wiki.definitionAr;
      }
    }

    if (!hasHarakatMarks(harakat)) {
      if (single) {
        harakat = heuristicHarakat(query);
        sources.push("تقدير تشكيلي");
      } else {
        const words = tokenizeArabicWords(query);
        harakat = words
          .map((w) => lookupLocal(w)?.harakat || heuristicHarakat(w))
          .join(" ");
        sources.push("تشكيل الكلمات");
      }
    }
  } else if (single && !definitionAr) {
    const wiki = await wiktionaryHarakatAndDef(query);
    if (wiki?.definitionAr) {
      definitionAr = wiki.definitionAr;
      sources.push("ويكاموس");
    }
  }

  let translation = "";
  if (local?.definitionEn && isUsableEnglish(local.definitionEn)) {
    translation = local.definitionEn;
  }

  // Prefer remote EN for phrases always; for single words, only if local EN is missing.
  if (!single || !translation) {
    const remote = await translateToEnglish(query);
    if (remote.translation) {
      // Prefer Google/MyMemory over a short local gloss when remote looks better,
      // but never keep an Arabic echo as "translation".
      translation = remote.translation;
      if (remote.source) sources.push(remote.source);
    }
  }

  if (!translation) {
    const phrase = localPhraseTranslation(query);
    if (phrase) {
      translation = phrase;
      sources.push("قاموس مُبِين");
    }
  }

  if (!translation || !isUsableEnglish(translation)) {
    translation = "English translation unavailable — try another selection.";
    sources.push("offline");
  }

  if (!definitionAr) {
    definitionAr = single
      ? "لا يوجد تعريف محلي بعد. راجع الترجمة الإنجليزية أعلاه."
      : "هذه جملة أو عبارة. راجع الترجمة الإنجليزية للتوضيح.";
  }

  if (!definitionEn || !isUsableEnglish(definitionEn)) {
    definitionEn = isUsableEnglish(translation) ? translation : "";
  }

  // Final guarantee: always return something when shakl is requested.
  if (showHarakat && !harakat.trim()) {
    harakat = query;
  }

  return {
    query,
    translation,
    harakat,
    definitionAr,
    definitionEn,
    pos,
    sources: [...new Set(sources)],
    isPhrase: !single,
    showHarakat,
  };
}
