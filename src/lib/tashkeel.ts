import "server-only";

import { Diacritizer } from "ichkil";
import { hasArabic } from "./arabic";

type DiacritizerInstance = Awaited<ReturnType<typeof Diacritizer.create>>;

let diacritizerPromise: Promise<DiacritizerInstance> | null = null;

function getDiacritizer(): Promise<DiacritizerInstance> {
  if (!diacritizerPromise) {
    diacritizerPromise = Diacritizer.create({
      // Keep model under the project so deploys/restarts stay warm when possible.
      cacheDir: process.env.ICHKIL_CACHE_DIR || undefined,
      numThreads: 1,
    }).catch((err) => {
      diacritizerPromise = null;
      throw err;
    });
  }
  return diacritizerPromise;
}

/** True when the result actually carries Arabic diacritics. */
export function hasHarakatMarks(text: string): boolean {
  return /[\u064B-\u065F\u0670]/.test(text);
}

/**
 * High-quality free Arabic diacritization via the offline ichkil ONNX model.
 * First call may download ~22MB from Hugging Face, then runs locally.
 */
export async function diacritizeArabic(
  text: string,
): Promise<{ harakat: string; source: string } | null> {
  const input = text.replace(/\s+/g, " ").trim();
  if (!input || !hasArabic(input)) return null;

  try {
    const d = await getDiacritizer();
    const harakat = (await d.diacritize(input)).trim();
    if (!harakat || !hasHarakatMarks(harakat)) return null;
    return { harakat, source: "ichkil" };
  } catch (err) {
    console.error("[tashkeel] ichkil failed:", err);
    return null;
  }
}

/** Warm the model so the first user lookup is faster. */
export async function warmTashkeel(): Promise<void> {
  try {
    await diacritizeArabic("مرحبا");
  } catch {
    // ignore warm failures
  }
}
