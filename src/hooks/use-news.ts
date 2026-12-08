"use client";

import { useEffect, useState } from "react";
import type { NewsArticle } from "@/lib/news";

type FeedState = {
  articles: NewsArticle[];
  liveCount: number;
  sourcesOk: string[];
  sourcesFailed: string[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

export function useNews(): FeedState {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [liveCount, setLiveCount] = useState(0);
  const [sourcesOk, setSourcesOk] = useState<string[]>([]);
  const [sourcesFailed, setSourcesFailed] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/news");
        if (!res.ok) throw new Error("news");
        const data = (await res.json()) as {
          articles: NewsArticle[];
          liveCount: number;
          sourcesOk: string[];
          sourcesFailed: string[];
        };
        if (cancelled) return;
        setArticles(data.articles);
        setLiveCount(data.liveCount);
        setSourcesOk(data.sourcesOk);
        setSourcesFailed(data.sourcesFailed);
      } catch {
        if (!cancelled) setError("تعذّر تحميل الأخبار. حاول مجدداً.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return {
    articles,
    liveCount,
    sourcesOk,
    sourcesFailed,
    loading,
    error,
    refresh: () => setTick((t) => t + 1),
  };
}
