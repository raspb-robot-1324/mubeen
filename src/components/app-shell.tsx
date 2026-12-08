"use client";

import { useState } from "react";
import { BookMarked, BookOpenText, House, Info } from "lucide-react";
import { ArticleView } from "@/components/article-view";
import { NewsFeed } from "@/components/news-feed";
import { StoriesFeed } from "@/components/stories-feed";
import type { NewsArticle } from "@/lib/news";
import { cn } from "@/lib/utils";

type Tab = "home" | "stories" | "learn" | "about";

export function AppShell() {
  const [tab, setTab] = useState<Tab>("home");
  const [article, setArticle] = useState<NewsArticle | null>(null);

  if (article) {
    return (
      <div className="min-h-dvh bg-[var(--paper)]">
        <ArticleView article={article} onBack={() => setArticle(null)} />
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[var(--ink)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 100% -10%, rgba(196,163,90,0.28), transparent 55%), radial-gradient(ellipse 70% 45% at 0% 20%, rgba(26,95,90,0.35), transparent 50%), linear-gradient(165deg, #0b1c24 0%, #12303a 48%, #0e242c 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <main className="relative z-10">
        {tab === "home" && <NewsFeed onOpen={setArticle} />}
        {tab === "stories" && <StoriesFeed onOpen={setArticle} />}
        {tab === "learn" && <LearnTab onOpenSample={setArticle} />}
        {tab === "about" && <AboutTab />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--paper)]/10 bg-[var(--ink)]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
          {(
            [
              { id: "home", label: "أخبار", icon: House },
              { id: "stories", label: "قصص", icon: BookOpenText },
              { id: "learn", label: "تعلّم", icon: BookMarked },
              { id: "about", label: "حول", icon: Info },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex min-w-[4.25rem] flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] transition",
                  active
                    ? "bg-[var(--paper)]/12 text-[var(--accent-gold)]"
                    : "text-[var(--paper)]/55 hover:text-[var(--paper)]/85",
                )}
              >
                <Icon className="size-5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function LearnTab({
  onOpenSample,
}: {
  onOpenSample: (a: NewsArticle) => void;
}) {
  const demo: NewsArticle = {
    id: "learn-demo",
    title: "كيف تستخدم مُبِين لتعلّم العربية؟",
    summary: "ظلّل أي كلمة للحصول على الترجمة والتعريف.",
    content: `مرحباً بك في مُبِين.

ظلّل كلمة مثل حكومة أو اقتصاد أو انتخابات لترى الحركات والترجمة والتعريف.

في قسم القصص يمكنك قراءة نصوص قصيرة بلا تشكيل، مع الإبقاء على الترجمة والتعريف.

يمكنك أيضاً تظليل جملة كاملة مثل: أعلنت الحكومة عن خطة لدعم الاستثمار في قطاع الطاقة.`,
    source: "دليل مُبِين",
    sourceId: "mubeen",
    publishedAt: new Date().toISOString(),
    category: "تعلّم",
    isSample: true,
    showHarakat: true,
  };

  return (
    <div className="mx-auto max-w-lg px-4 pb-28 pt-6 text-[var(--paper)]">
      <h2 className="font-[family-name:var(--font-naskh)] text-3xl font-semibold">
        تعلّم أثناء القراءة
      </h2>
      <p className="mt-3 text-sm leading-7 text-[var(--paper)]/70">
        استخدم الأخبار والقصص بنفس الأسلوب: ظلّل أي كلمة للترجمة والتعريف
        والتشكيل.
      </p>
      <button
        type="button"
        onClick={() => onOpenSample(demo)}
        className="mt-6 w-full rounded-3xl bg-[var(--paper)] p-5 text-right text-[var(--ink)] shadow-lg transition hover:-translate-y-0.5"
      >
        <p className="text-xs text-muted-foreground">تمرين تفاعلي</p>
        <p className="mt-1 font-[family-name:var(--font-naskh)] text-lg font-semibold leading-8">
          افتح نصاً تجريبياً وجرّب التظليل الآن
        </p>
      </button>
      <ul className="mt-6 space-y-3 text-sm leading-7 text-[var(--paper)]/75">
        <li>• فلترة الأخبار حسب السياسة والتقنية والرياضة وغيرها</li>
        <li>• قصص قصيرة وحكايات ونصوص يومية مع الترجمة والتشكيل</li>
        <li>• ترجمة إنجليزية أوضح مع رفض النتائج العربية الخاطئة</li>
      </ul>
    </div>
  );
}

function AboutTab() {
  return (
    <div className="mx-auto max-w-lg px-4 pb-28 pt-6 text-[var(--paper)]">
      <h2 className="font-[family-name:var(--font-naskh)] text-3xl font-semibold">
        حول مُبِين
      </h2>
      <p className="mt-3 text-sm leading-7 text-[var(--paper)]/75">
        مُبِين تطبيق ويب بواجهة شبيهة بآيفون لقراءة الأخبار والقصص العربية مع
        أدوات تعلّم مدمجة. لا يتطلب حساباً ولا اشتراكاً.
      </p>
      <div className="mt-6 space-y-3 rounded-3xl bg-[var(--paper)]/10 p-5 text-sm leading-7">
        <p>
          الأخبار: خلاصات RSS عامة مع تصنيفات تلقائية، إضافة إلى مقالات نموذجية.
        </p>
        <p>
          القصص: أقسام للقراءة القصيرة بنفس التظليل والترجمة والتشكيل.
        </p>
        <p>
          للتجربة كتطبيق على الآيفون: افتح الصفحة في Safari ثم{" "}
          <span className="text-[var(--accent-gold)]">
            مشاركة ← إضافة إلى الشاشة الرئيسية
          </span>
          .
        </p>
      </div>
    </div>
  );
}
