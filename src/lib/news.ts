import Parser from "rss-parser";
import { classifyCategory } from "./categories";
import { SAMPLE_ARTICLES, type NewsArticle } from "./sample-articles";

export type { NewsArticle };

const parser = new Parser({
  timeout: 8000,
  headers: {
    "User-Agent": "MubeenNews/1.0 (+https://localhost; Arabic news reader)",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
  },
});

export const NEWS_SOURCES = [
  {
    id: "bbc",
    name: "بي بي سي عربي",
    feedUrl: "https://feeds.bbci.co.uk/arabic/rss.xml",
    category: "عالمي",
  },
  {
    id: "france24",
    name: "فرانس 24",
    feedUrl: "https://www.france24.com/ar/rss",
    category: "عالمي",
  },
  {
    id: "aljazeera",
    name: "الجزيرة",
    feedUrl: "https://www.aljazeera.net/xml/rss/all.xml",
    category: "عالمي",
  },
] as const;

function hashId(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `rss-${(h >>> 0).toString(16)}`;
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchFeed(
  source: (typeof NEWS_SOURCES)[number],
): Promise<NewsArticle[]> {
  const feed = await parser.parseURL(source.feedUrl);
  return (feed.items ?? []).slice(0, 12).map((item) => {
    const raw =
      item.contentSnippet ||
      item.content ||
      item.summary ||
      item.title ||
      "";
    const summary = stripHtml(String(raw)).slice(0, 320);
    const content = stripHtml(
      String(item.content || item["content:encoded"] || item.summary || raw),
    );
    const title = stripHtml(String(item.title || "بدون عنوان"));
    const body = content.length > 80 ? content : summary;
    return {
      id: hashId(`${source.id}:${item.link || item.guid || item.title}`),
      title,
      summary,
      content: body,
      source: source.name,
      sourceId: source.id,
      publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
      url: item.link,
      imageUrl:
        item.enclosure?.url ||
        (item as { itunes?: { image?: string } }).itunes?.image,
      category: classifyCategory(title, summary, source.category),
      showHarakat: true,
    } satisfies NewsArticle;
  });
}

export async function getNewsFeed(): Promise<{
  articles: NewsArticle[];
  liveCount: number;
  sourcesOk: string[];
  sourcesFailed: string[];
}> {
  const results = await Promise.allSettled(
    NEWS_SOURCES.map(async (source) => ({
      source,
      articles: await fetchFeed(source),
    })),
  );

  const live: NewsArticle[] = [];
  const sourcesOk: string[] = [];
  const sourcesFailed: string[] = [];

  for (const result of results) {
    if (result.status === "fulfilled") {
      sourcesOk.push(result.value.source.id);
      live.push(...result.value.articles);
    } else {
      // keep going — free feeds can be flaky
    }
  }

  for (const source of NEWS_SOURCES) {
    if (!sourcesOk.includes(source.id)) sourcesFailed.push(source.id);
  }

  live.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  const articles = [...SAMPLE_ARTICLES, ...live];
  return {
    articles,
    liveCount: live.length,
    sourcesOk,
    sourcesFailed,
  };
}

export function findArticle(
  articles: NewsArticle[],
  id: string,
): NewsArticle | undefined {
  return articles.find((a) => a.id === id);
}
