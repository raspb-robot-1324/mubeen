import "server-only";

import { createRequire } from "node:module";
import { hasArabic } from "./arabic";

type DiacritizerClass = {
  create: (options?: {
    cacheDir?: string;
    numThreads?: number;
  }) => Promise<{
    diacritize: (text: string) => Promise<string>;
  }>;
};

type DiacritizerInstance = Awaited<ReturnType<DiacritizerClass["create"]>>;

const nodeRequire = createRequire(process.cwd() + "/package.json");

let diacritizerPromise: Promise<DiacritizerInstance> | null = null;
let loadError: string | null = null;

function loadDiacritizerClass(): DiacritizerClass | null {
  try {
    // Runtime require so Turbopack/Webpack do not try to bundle native ONNX bindings.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = nodeRequire("ichkil") as {
      Diacritizer?: DiacritizerClass;
      default?: { Diacritizer?: DiacritizerClass };
    };
    return mod.Diacritizer || mod.default?.Diacritizer || null;
  } catch (err) {
    loadError = err instanceof Error ? err.message : String(err);
    console.error("[tashkeel] failed to load ichkil:", loadError);
    return null;
  }
}

function getDiacritizer(): Promise<DiacritizerInstance> | null {
  if (loadError) return null;
  if (!diacritizerPromise) {
    const Diacritizer = loadDiacritizerClass();
    if (!Diacritizer) return null;
    diacritizerPromise = Diacritizer.create({
      cacheDir: process.env.ICHKIL_CACHE_DIR || undefined,
      numThreads: 1,
    }).catch((err) => {
      diacritizerPromise = null;
      loadError = err instanceof Error ? err.message : String(err);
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
    const pending = getDiacritizer();
    if (!pending) return null;
    const d = await pending;
    const harakat = (await d.diacritize(input)).trim();
    if (!harakat || !hasHarakatMarks(harakat)) return null;
    return { harakat, source: "ichkil" };
  } catch (err) {
    console.error("[tashkeel] ichkil failed:", err);
    return null;
  }
}

/** Warm the model so the first user lookup is faster. Safe no-op on failure. */
export async function warmTashkeel(): Promise<void> {
  try {
    await diacritizeArabic("مرحبا");
  } catch {
    // ignore warm failures
  }
}
