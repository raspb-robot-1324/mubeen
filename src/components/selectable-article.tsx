"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LookupSheet } from "@/components/lookup-sheet";
import type { LookupResult } from "@/lib/lookup";
import { hasArabic } from "@/lib/arabic";

type Props = {
  title: string;
  content: string;
  showHarakat?: boolean;
};

export function SelectableArticle({
  title,
  content,
  showHarakat = true,
}: Props) {
  const articleRef = useRef<HTMLElement>(null);
  const [selection, setSelection] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [hintVisible, setHintVisible] = useState(true);

  const runLookup = useCallback(
    async (text: string) => {
      setSelection(text);
      setOpen(true);
      setLoading(true);
      setError(null);
      setResult(null);
      try {
        const res = await fetch("/api/lookup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
          text,
          // Always send an explicit boolean so the API never misreads omission.
          showHarakat: showHarakat !== false,
        }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error || "فشل الطلب");
        }
        const data = (await res.json()) as LookupResult;
        setResult(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "حدث خطأ");
      } finally {
        setLoading(false);
      }
    },
    [showHarakat],
  );

  useEffect(() => {
    const el = articleRef.current;
    if (!el) return;

    const onMouseUp = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      const text = sel.toString().trim();
      if (!text || text.length < 1 || !hasArabic(text)) return;
      if (!el.contains(sel.anchorNode) || !el.contains(sel.focusNode)) return;
      setHintVisible(false);
      void runLookup(text.slice(0, 800));
    };

    el.addEventListener("mouseup", onMouseUp);
    el.addEventListener("touchend", onMouseUp);
    return () => {
      el.removeEventListener("mouseup", onMouseUp);
      el.removeEventListener("touchend", onMouseUp);
    };
  }, [runLookup]);

  const paragraphs = content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <article ref={articleRef} className="select-text">
        <h1 className="mb-6 font-[family-name:var(--font-naskh)] text-[1.65rem] font-semibold leading-10 text-[var(--ink)] sm:text-3xl">
          {title}
        </h1>

        {hintVisible && (
          <p className="mb-6 rounded-2xl border border-dashed border-[var(--accent-teal)]/35 bg-[var(--accent-teal)]/8 px-4 py-3 text-sm leading-7 text-[var(--ink)]/80 animate-pulse">
            {showHarakat
              ? "ظلّل كلمة أو جملة عربية لترى التشكيل والترجمة والتعريف فوراً."
              : "ظلّل كلمة أو جملة عربية لترى الترجمة والتعريف فوراً."}
          </p>
        )}

        <div className="space-y-5 font-[family-name:var(--font-naskh)] text-lg leading-9 text-[var(--ink)] sm:text-xl sm:leading-10">
          {paragraphs.map((p, i) => (
            <p key={i} className="selection:bg-[var(--accent-gold)]/35">
              {p}
            </p>
          ))}
        </div>
      </article>

      <LookupSheet
        open={open}
        onOpenChange={setOpen}
        selection={selection}
        result={result}
        loading={loading}
        error={error}
        showHarakat={showHarakat}
      />
    </>
  );
}
