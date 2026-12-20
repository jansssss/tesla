import { METRO_REGIONS, calcMetroSubsidyStats, isIndexedRegion } from '@/lib/regions';
import { loadSubsidySnapshot } from '@/lib/subsidy';
import { getAllGuides, GUIDES_SECTION_PUBLIC } from "@/lib/guides";
import { fetchAllGuidesMeta } from "@/lib/supabase-server";
import { getAnswerSlugs, getAnswerUpdatedAt, ANSWERS_UPDATED_AT } from "@/lib/answers";
import { CALCULATORS } from "@/lib/calculators";
import { SITE_URL, isIndexablePage } from "@/lib/indexing";

/** usesSubsidy: 보조금 자료로 금액을 만드는 페이지. 갱신일은 자료 수집일이다 */
const STATIC_PAGES = [
  { path: "/", usesSubsidy: true, changeFrequency: "weekly", priority: 1.0 },
  { path: "/subsidy/data", usesSubsidy: true, changeFrequency: "weekly", priority: 0.99 },
  { path: "/subsidy/changes", usesSubsidy: true, changeFrequency: "weekly", priority: 0.95 },
  { path: "/calc", changeFrequency: "weekly", priority: 0.95 },
  ...CALCULATORS.map((c) => ({ path: c.href, usesSubsidy: true, changeFrequency: "weekly", priority: c.href === "/subsidy" ? 0.98 : 0.9 })),
  { path: "/models/model-3", usesSubsidy: true, changeFrequency: "weekly", priority: 0.9 },
  { path: "/models/model-y", usesSubsidy: true, changeFrequency: "weekly", priority: 0.9 },
  { path: "/models/model-y-l", usesSubsidy: true, changeFrequency: "weekly", priority: 0.9 },
  { path: "/compare/model-3-vs-model-y", changeFrequency: "weekly", priority: 0.85 },
  { path: "/compare/rwd-vs-awd", changeFrequency: "weekly", priority: 0.85 },
  { path: "/answers", lastModified: ANSWERS_UPDATED_AT, changeFrequency: "weekly", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/editorial-policy", changeFrequency: "monthly", priority: 0.4 },
  { path: "/data-sources", changeFrequency: "monthly", priority: 0.4 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.4 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.4 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
  { path: "/disclaimer", changeFrequency: "monthly", priority: 0.4 },
];

export default async function sitemap() {
  const baseUrl = SITE_URL;
  const subsidySnapshot = loadSubsidySnapshot();

  // 고정 페이지. 색인 여부는 lib/indexing.js가 정한다.
  // lastModified는 실제 자료 날짜가 있는 페이지에만 적는다(빌드할 때마다 오늘로 바뀌면 검색엔진이 무시한다).
  const staticPages = STATIC_PAGES.filter(({ path }) => isIndexablePage(path)).map(({ path, usesSubsidy, ...rest }) => ({
    url: `${baseUrl}${path === "/" ? "" : path}`,
    ...(usesSubsidy ? { lastModified: subsidySnapshot.dataDate } : {}),
    ...rest,
  }));

  // 지역별 보조금 페이지 — 그 지역만의 내용이 있고 보조금 수치가 있는 페이지만 넣는다(noindex 기준과 동일).
  const regionPages = METRO_REGIONS
    .filter((r) => {
      if (!isIndexedRegion(r)) return false;
      const stats = calcMetroSubsidyStats(subsidySnapshot.rows, r);
      return stats.statsByModel.some((s) => (s.max || 0) > 0);
    })
    .map((r) => ({
      url: `${baseUrl}/subsidy/${r.slug}`,
      lastModified: subsidySnapshot.dataDate,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

  // 가이드 — 섹션 비노출(GUIDES_SECTION_PUBLIC=false) 기간에는 사이트맵에서 제외한다.
  // 개별 글은 noindex 처리되어 있으므로 사이트맵에 넣으면 신호가 충돌한다.
  let guidePages = [];
  if (GUIDES_SECTION_PUBLIC) {
    const supabaseGuides = await fetchAllGuidesMeta();
    const supabaseSlugs = new Set(supabaseGuides.map((g) => g.slug));

    const supabaseGuidePages = supabaseGuides.map((g) => ({
      url: `${baseUrl}/guides/${g.slug}`,
      lastModified: (g.updated_at || g.published_at || subsidySnapshot.dataDate).slice(0, 10),
      changeFrequency: 'monthly',
      priority: 0.8,
    }));

    // 정적 guides.js에만 있는 항목 보완
    const staticGuidePages = getAllGuides()
      .filter((g) => !supabaseSlugs.has(g.slug))
      .map((g) => ({
        url: `${baseUrl}/guides/${g.slug}`,
        lastModified: g.updatedAt || g.publishedAt,
        changeFrequency: 'monthly',
        priority: 0.8,
      }));

    guidePages = [...supabaseGuidePages, ...staticGuidePages];
  }

  // 구매 질문 답변 페이지 — 내린 답변은 getAnswerSlugs에 없다.
  const answerPages = getAnswerSlugs().map((slug) => ({
    url: `${baseUrl}/answers/${slug}`,
    lastModified: getAnswerUpdatedAt(slug),
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [
    ...staticPages,
    ...answerPages,
    ...regionPages,
    ...guidePages,
  ];
}
