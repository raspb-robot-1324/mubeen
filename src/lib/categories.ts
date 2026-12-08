export const NEWS_FILTERS = [
  { id: "all", label: "الكل" },
  { id: "سياسة", label: "سياسة" },
  { id: "اقتصاد", label: "اقتصاد" },
  { id: "تقنية", label: "تقنية" },
  { id: "رياضة", label: "رياضة" },
  { id: "ثقافة", label: "ثقافة" },
  { id: "تعليم", label: "تعليم" },
  { id: "بيئة", label: "بيئة" },
  { id: "صحة", label: "صحة" },
  { id: "عالمي", label: "عالمي" },
] as const;

export type NewsFilterId = (typeof NEWS_FILTERS)[number]["id"];

const KEYWORDS: Record<Exclude<NewsFilterId, "all">, string[]> = {
  سياسة: [
    "سياسة",
    "سياسي",
    "حكومة",
    "رئيس",
    "وزير",
    "برلمان",
    "انتخابات",
    "دبلوماس",
    "سفير",
    "معارضة",
    "اتفاقية",
    "مفاوضات",
    "عقوبات",
    "مجلس الأمن",
    "قمة",
  ],
  اقتصاد: [
    "اقتصاد",
    "اقتصادي",
    "سوق",
    "بورصة",
    "تضخم",
    "بطالة",
    "استثمار",
    "ميزانية",
    "ضريبة",
    "بنك",
    "نفط",
    "دولار",
    "يورو",
    "أسعار",
    "تمويل",
    "شركة",
  ],
  تقنية: [
    "تقنية",
    "تكنولوجيا",
    "ذكاء اصطناعي",
    "إنترنت",
    "تطبيق",
    "هاتف",
    "رقمي",
    "برمج",
    "حاسوب",
    "سيبراني",
    "بيانات",
    "روبوت",
    "ابتكار",
    "شركة تقنية",
    "آبل",
    "غوغل",
    "مايكروسوفت",
  ],
  رياضة: [
    "رياضة",
    "رياضي",
    "مباراة",
    "دوري",
    "هدف",
    "فريق",
    "لاعب",
    "كأس",
    "أولمبي",
    "مدرب",
    "كرة",
    "بطولة",
  ],
  ثقافة: [
    "ثقافة",
    "ثقافي",
    "فن",
    "سينما",
    "موسيقى",
    "مسرح",
    "معرض",
    "أدب",
    "رواية",
    "شعر",
    "مهرجان",
  ],
  تعليم: [
    "تعليم",
    "جامعة",
    "مدرسة",
    "طالب",
    "طلاب",
    "منهج",
    "امتحان",
    "بحث علمي",
    "كلية",
  ],
  بيئة: [
    "بيئة",
    "مناخ",
    "انبعاث",
    "طاقة متجددة",
    "تلوث",
    "غابات",
    "جفاف",
    "فيضان",
    "احتباس",
  ],
  صحة: [
    "صحة",
    "مستشفى",
    "طبيب",
    "دواء",
    "لقاح",
    "مرض",
    "وباء",
    "علاج",
    "طبي",
  ],
  عالمي: ["عالمي", "دولي", "أمم متحدة", "أوروبا", "أمريكا", "الصين", "روسيا"],
};

export function classifyCategory(
  title: string,
  summary = "",
  fallback = "عالمي",
): string {
  const text = `${title} ${summary}`.toLowerCase();
  let best: string = fallback;
  let bestScore = 0;

  for (const [category, words] of Object.entries(KEYWORDS)) {
    let score = 0;
    for (const word of words) {
      if (text.includes(word.toLowerCase())) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = category;
    }
  }

  return bestScore > 0 ? best : fallback;
}

export function matchesNewsFilter(
  category: string,
  filter: NewsFilterId,
): boolean {
  if (filter === "all") return true;
  return category === filter;
}
