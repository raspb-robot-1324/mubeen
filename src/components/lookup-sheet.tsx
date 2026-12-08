"use client";

import { BookOpenText, Languages, Loader2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import type { LookupResult } from "@/lib/lookup";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selection: string;
  result: LookupResult | null;
  loading: boolean;
  error: string | null;
  showHarakat?: boolean;
};

export function LookupSheet({
  open,
  onOpenChange,
  selection,
  result,
  loading,
  error,
  showHarakat = true,
}: Props) {
  // Prefer the reader mode (news vs stories). Don't let a stale API flag hide shakl on news.
  const withHarakat = showHarakat;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[85vh] max-w-lg overflow-y-auto rounded-t-3xl border-border/60 bg-[var(--paper)] px-5 pb-8 pt-3 text-right"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="gap-1 text-right">
          <SheetTitle className="font-[family-name:var(--font-naskh)] text-xl leading-relaxed text-[var(--ink)]">
            {selection || "تحديد"}
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            {withHarakat
              ? "ترجمة · تعريف · تشكيل بالحركات"
              : "ترجمة · تعريف"}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          {loading && (
            <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
              <Loader2 className="size-5 animate-spin" />
              <span>جاري التحليل…</span>
            </div>
          )}

          {error && !loading && (
            <p className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}

          {result && !loading && (
            <>
              {withHarakat && (
                <>
                  <section className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <Badge variant="secondary" className="font-normal">
                        التشكيل
                      </Badge>
                      <Sparkles className="size-4 text-[var(--accent-gold)]" />
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="rounded-2xl bg-[var(--ink)] px-4 py-5 text-center font-[family-name:var(--font-naskh)] text-[1.75rem] leading-[2.1] text-[var(--paper)] [letter-spacing:0] [font-feature-settings:'liga'_1]"
                    >
                      {result.harakat?.trim() || selection}
                    </p>
                    {result.sources.includes("تشكيل عصبي") ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        تشكيل آلي بنموذج مجاني يعمل محلياً بعد التحميل الأول.
                      </p>
                    ) : (result.sources.includes("تقدير تشكيلي") ||
                        result.sources.includes("تشكيل الكلمات")) && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        التشكيل تقديري احتياطي — جودة أقل من النموذج العصبي.
                      </p>
                    )}
                  </section>
                  <Separator />
                </>
              )}

              <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge variant="outline" className="font-normal">
                    Translation
                  </Badge>
                  <Languages className="size-4 text-[var(--accent-teal)]" />
                </div>
                <p
                  className="text-base leading-relaxed text-[var(--ink)]"
                  dir="ltr"
                  lang="en"
                >
                  {result.translation}
                </p>
              </section>

              <Separator />

              <section className="animate-in fade-in slide-in-from-bottom-2 duration-700">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-normal">
                      تعريف
                    </Badge>
                    {result.pos && (
                      <Badge variant="secondary" className="font-normal">
                        {result.pos}
                      </Badge>
                    )}
                  </div>
                  <BookOpenText className="size-4 text-[var(--accent-teal)]" />
                </div>
                <p className="font-[family-name:var(--font-naskh)] text-base leading-8 text-[var(--ink)]">
                  {result.definitionAr}
                </p>
                {result.definitionEn &&
                  result.definitionEn !== result.translation && (
                    <p
                      className="mt-2 text-sm leading-relaxed text-muted-foreground"
                      dir="ltr"
                      lang="en"
                    >
                      {result.definitionEn}
                    </p>
                  )}
              </section>

              <p className="text-[11px] text-muted-foreground">
                المصادر: {result.sources.join(" · ")} — مجاني بالكامل
              </p>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
