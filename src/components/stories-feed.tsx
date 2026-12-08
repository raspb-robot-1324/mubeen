"use client";

import { useMemo, useState } from "react";
import { BookOpen, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  STORY_SECTIONS,
  STORIES,
  type StoryItem,
  type StorySectionId,
} from "@/lib/stories";
import type { NewsArticle } from "@/lib/news";
import { cn } from "@/lib/utils";

type Props = {
  onOpen: (article: NewsArticle) => void;
};

function toArticle(story: StoryItem): NewsArticle {
  return {
    id: story.id,
    title: story.title,
    summary: story.summary,
    content: story.content,
    source: "مُبِين — قصص",
    sourceId: "stories",
    publishedAt: new Date().toISOString(),
    category: story.sectionLabel,
    isSample: true,
    showHarakat: true,
  };
}

export function StoriesFeed({ onOpen }: Props) {
  const [section, setSection] = useState<StorySectionId | "all">("all");

  const items = useMemo(
    () =>
      section === "all"
        ? STORIES
        : STORIES.filter((story) => story.section === section),
    [section],
  );

  return (
    <div className="mx-auto w-full max-w-lg px-4 pb-28 pt-2">
      <header className="mb-5 space-y-3">
        <p className="text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)]">
          READ · PRACTICE
        </p>
        <h1 className="font-[family-name:var(--font-naskh)] text-4xl font-semibold text-[var(--paper)]">
          قصص ونصوص
        </h1>
        <p className="max-w-[20rem] text-sm leading-6 text-[var(--paper)]/70">
          أقسام للقراءة القصيرة بنفس آلية التظليل: ترجمة وتعريف وتشكيل.
        </p>
        <Badge className="bg-[var(--accent-teal)] text-[var(--paper)] hover:bg-[var(--accent-teal)]">
          <BookOpen className="size-3" />
          تظليل للترجمة والتشكيل
        </Badge>
      </header>

      <div className="-mx-4 mb-4 overflow-x-auto px-4 pb-1">
        <div className="flex w-max gap-2">
          <button
            type="button"
            onClick={() => setSection("all")}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition",
              section === "all"
                ? "bg-[var(--accent-gold)] text-[var(--ink)]"
                : "bg-[var(--paper)]/12 text-[var(--paper)]/80 hover:bg-[var(--paper)]/18",
            )}
          >
            الكل
          </button>
          {STORY_SECTIONS.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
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

      {section !== "all" && (
        <p className="mb-4 text-xs leading-6 text-[var(--paper)]/55">
          {STORY_SECTIONS.find((s) => s.id === section)?.description}
        </p>
      )}

      <div className="space-y-3">
        {items.map((story, index) => (
          <button
            key={story.id}
            type="button"
            onClick={() => onOpen(toArticle(story))}
            className="group w-full rounded-3xl bg-[var(--paper)] p-4 text-right shadow-[0_10px_40px_-28px_rgba(8,24,32,0.55)] transition duration-300 hover:-translate-y-0.5"
            style={{
              animation: "rise-in 420ms ease both",
              animationDelay: `${Math.min(index, 8) * 45}ms`,
            }}
          >
            <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>{story.sectionLabel}</span>
              <span className="inline-flex items-center gap-1">
                <Clock3 className="size-3" />
                {story.readingMinutes} د
              </span>
            </div>
            <h2 className="font-[family-name:var(--font-naskh)] text-lg font-semibold leading-8 text-[var(--ink)] group-hover:text-[var(--accent-teal)]">
              {story.title}
            </h2>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--ink)]/70">
              {story.summary}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
