"use client";

import { ArrowRight, ExternalLink } from "lucide-react";
import { SelectableArticle } from "@/components/selectable-article";
import type { NewsArticle } from "@/lib/news";

type Props = {
  article: NewsArticle;
  onBack: () => void;
};

export function ArticleView({ article, onBack }: Props) {
  return (
    <div className="mx-auto min-h-full w-full max-w-lg bg-[var(--paper)] px-4 pb-28 pt-3">
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm font-medium text-[var(--ink)] hover:bg-muted"
        >
          <ArrowRight className="size-4" />
          العودة
        </button>
        {article.url && (
          <a
            href={article.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted"
          >
            المصدر
            <ExternalLink className="size-3.5" />
          </a>
        )}
      </div>

      <p className="mb-2 text-xs text-muted-foreground">
        {article.source} · {article.category}
      </p>

      <SelectableArticle
        title={article.title}
        content={article.content}
        showHarakat={article.showHarakat !== false}
      />
    </div>
  );
}
