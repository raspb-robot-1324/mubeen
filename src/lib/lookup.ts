import {
  hasArabic,
  isLikelySingleWord,
  stripHarakat,
  tokenizeArabicWords,
} from "./arabic";
import { lookupLocal, type DictionaryEntry } from "./dictionary";

export type LookupResult = {
  query: string;
  translation: string;
  harakat: string;
  definitionAr: string;
  definitionEn: string;
  pos?: string;
  sources: string[];
  isPhrase: boolean;
};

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
      responseStatus?: number;
    };
    const t = data.responseData?.translatedText?.trim();
    if (!t || /MYMEMORY WARNING/i.test(t)) return null;
    return t;
  } catch {
    return null;
  }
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
    // Prefer a vocalized form if the title or extract starts with harakat-bearing Arabic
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

/** Lightweight free vocalization: dictionary → Wiktionary → soft heuristic. */
function heuristicHarakat(word: string): string {
  const w = stripHarakat(word);
  // Soft educational heuristic — not linguistic truth; labeled in UI as تقدير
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
    // default fatha between consonants — learning aid only
    out.push("َ");
  }
  return out.join("");
}

export async function lookupSelection(raw: string): Promise<LookupResult> {
  const query = raw.replace(/\s+/g, " ").trim();
  if (!query || !hasArabic(query)) {
    return {
      query,
      translation: "",
      harakat: query,
      definitionAr: "حدّد نصاً عربياً للترجمة والتعريف والتشكيل.",
      definitionEn: "Select Arabic text to translate, define, and vocalize.",
      sources: ["local"],
      isPhrase: false,
    };
  }

  const sources: string[] = [];
  const single = isLikelySingleWord(query);
  const local = single ? lookupLocal(query) : null;

  let harakat = local?.harakat || "";
  let definitionAr = local?.definitionAr || "";
  let definitionEn = local?.definitionEn || "";
  let pos = local?.pos;
  if (local) sources.push("قاموس مُبِين");

  if (single && (!harakat || !definitionAr)) {
    const wiki = await wiktionaryHarakatAndDef(query);
    if (wiki) {
      sources.push("ويكاموس");
      if (!harakat && wiki.harakat) harakat = wiki.harakat;
      if (!definitionAr && wiki.definitionAr) definitionAr = wiki.definitionAr;
    }
  }

  if (!harakat) {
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

  let translation = local?.definitionEn?.split(".")[0] || "";
  if (!single || !translation || translation.length < 2) {
    const remote = await translateMyMemory(query);
    if (remote) {
      translation = remote;
      sources.push("MyMemory");
    }
  } else if (local) {
    translation = local.definitionEn;
  }

  if (!translation) {
    translation = single
      ? "Translation unavailable offline — try again online."
      : "تعذّرت الترجمة الآن. حاول مجدداً عند توفر الشبكة.";
    sources.push("offline");
  }

  if (!definitionAr) {
    definitionAr = single
      ? "لا يوجد تعريف محلي بعد. الترجمة أعلاه قد تكفي للفهم السريع."
      : "هذه جملة أو عبارة. راجع الترجمة الإنجليزية، والتشكيل التقريبي لكل كلمة.";
  }
  if (!definitionEn && single && local) {
    definitionEn = local.definitionEn;
  } else if (!definitionEn) {
    definitionEn = translation;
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
  };
}
