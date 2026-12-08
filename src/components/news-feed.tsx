"use client";

import { useMemo, useState } from "react";
import { Newspaper, RefreshCw, Sparkles, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNews } from "@/hooks/use-news";
import {
  NEWS_FILTERS,
  matchesNewsFilter,
  type NewsFilterId,
} from "@/lib/categories";
import type { NewsArticle } from "@/lib/news";
import { cn } from "@/lib/utils";

function formatTime(iso: string) {
  try {
    return new Intl.DateTimeFormat("ar", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

type Props = {
  onOpen: (article: NewsArticle) => void;
};

export function NewsFeed({ onOpen }: Props) {
  const { articles, liveCount, sourcesFailed, loading, error, refresh } =
    useNews();
  const [filter, setFilter] = useState<NewsFilterId>("all");

  const filtered = useMemo(
    () => articles.filter((a) => matchesNewsFilter(a.category, filter)),
    [articles, filter],
  );

  const available = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      counts.set(a.category, (counts.get(a.category) || 0) + 1);
    }
    return NEWS_FILTERS.filter(
      (f) => f.id === "all" || (counts.get(f.id) || 0) > 0,
    );
  }, [articles]);

  return (
    <div className="mx-auto w-full max-w-lg px-4 pb-28 pt-2">
      <header className="mb-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)]">
              NEWS · LEARN
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-naskh)] text-4xl font-semibold text-[var(--paper)]">
              مُبِين
            </h1>
            <p className="mt-2 max-w-[18rem] text-sm leading-6 text-[var(--paper)]/70">
              أخبار عربية مع تظليل فوري للترجمة والتعريف والتشكيل — مجاناً.
            </p>
          </div>
          <Button
            variant="secondary"
            size="icon"
            onClick={refresh}
            aria-label="تحديث"
            className="rounded-full bg-[var(--paper)]/12 text-[var(--paper)] hover:bg-[var(--paper)]/20"
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge className="bg-[var(--accent-teal)] text-[var(--paper)] hover:bg-[var(--accent-teal)]">
            <Sparkles className="size-3" />
            تظليل للترجمة
          </Badge>
          <Badge
            variant="outline"
            className="border-[var(--paper)]/25 text-[var(--paper)]/85"
          >
            <Newspaper className="size-3" />
            {liveCount > 0 ? `${liveCount} خبراً مباشراً` : "نماذج للقراءة"}
          </Badge>
        </div>
      </header>

      <div className="-mx-4 mb-4 overflow-x-auto px-4 pb-1">
        <div className="flex w-max gap-2">
          {available.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition",
                  active
                    ? "bg-[var(--accent-gold)] text-[var(--ink)]"
                    : "bg-[var(--paper)]/12 text-[var(--paper)]/80 hover:bg-[var(--paper)]/18",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-3 rounded-2xl bg-[var(--paper)] px-4 py-3 text-sm text-[var(--ink)]">
          <WifiOff className="mt-0.5 size-4 shrink-0" />
          <div className="space-y-2">
            <p>{error}</p>
            <Button size="sm" onClick={refresh}>
              إعادة المحاولة
            </Button>
          </div>
        </div>
      )}

      {sourcesFailed.length > 0 && liveCount > 0 && (
        <p className="mb-3 text-xs text-[var(--paper)]/55">
          بعض المصادر غير متاحة الآن — نعرض الباقي مع مقالات نموذجية للتعلّم.
        </p>
      )}

      <div className="space-y-3">
        {loading &&
          Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="rounded-3xl bg-[var(--paper)] p-4 shadow-sm"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <Skeleton className="mb-3 h-3 w-20" />
              <Skeleton className="mb-2 h-5 w-full" />
              <Skeleton className="h-5 w-[80%]" />
              <Skeleton className="mt-3 h-12 w-full" />
            </div>
          ))}

        {!loading && filtered.length === 0 && (
          <div className="rounded-3xl bg-[var(--paper)] px-4 py-8 text-center text-sm text-[var(--ink)]/70">
            لا توجد أخبار في هذا القسم حالياً. جرّب تصفية أخرى.
          </div>
        )}

        {!loading &&
          filtered.map((article, index) => (
            <button
              key={article.id}
              type="button"
              onClick={() => onOpen(article)}
              className="group w-full rounded-3xl bg-[var(--paper)] p-4 text-right shadow-[0_10px_40px_-28px_rgba(8,24,32,0.55)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_50px_-30px_rgba(8,24,32,0.65)]"
              style={{
                animation: "rise-in 420ms ease both",
                animationDelay: `${Math.min(index, 8) * 45}ms`,
              }}
            >
              <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>
                  {article.source}
                  {article.isSample ? " · للتعلّم" : ""}
                </span>
                <span>{formatTime(article.publishedAt)}</span>
              </div>
              <h2 className="font-[family-name:var(--font-naskh)] text-lg font-semibold leading-8 text-[var(--ink)] group-hover:text-[var(--accent-teal)]">
                {article.title}
              </h2>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--ink)]/70">
                {article.summary}
              </p>
              <div className="mt-3">
                <Badge variant="secondary" className="font-normal">
                  {article.category}
                </Badge>
              </div>
            </button>
          ))}
      </div>
    </div>
  );
}
