import HomeHero from "@/components/home/HomeHero";
import HomeContent from "@/components/HomeContent";
import RecentGuides from "@/components/RecentGuides";
import { loadSubsidySnapshot } from "@/lib/subsidy";
import {
  METRO_REGIONS,
  TRIM_CATALOG,
  groupRegionsBySubsidy,
  rankRegionsBySubsidy,
  summarizeSubsidyRange,
} from "@/lib/regions";

export const metadata = {
  // 대표 계산기 키워드는 /subsidy가 가져간다. 홈은 플랫폼 전체를 대표하는 제목으로 분리해
  // 두 페이지가 같은 질의로 경쟁하지 않게 한다.
  title: {
    absolute: "하우머치 테슬라 — 테슬라 실구매가·보조금·유지비 계산 플랫폼",
  },
  description:
    "테슬라 Model 3·Model Y를 살 때 드는 돈을 지역별 보조금부터 월납입금·유지비까지 한 곳에서 계산합니다. 계산기와 구매 질문, 대표 가이드 30편으로 구매 판단 순서를 확인합니다.",
  openGraph: {
    title: "하우머치 테슬라 — 테슬라 실구매가·보조금·유지비 계산 플랫폼",
    description:
      "지역별 보조금 자동 반영 실구매가 계산기와 구매 질문 30편. 테슬라 구매 판단에 필요한 숫자를 한 곳에서.",
    url: "https://www.paytesla.kr",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  alternates: { canonical: "https://www.paytesla.kr" },
};

const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "하우머치 테슬라",
      url: "https://www.paytesla.kr",
      description:
        "테슬라 구매 비용을 지역별 보조금·월납입금·유지비까지 계산하는 독립 계산 플랫폼.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: "https://www.paytesla.kr" },
      ],
    },
  ],
};

/** 히어로 프리뷰용 대표 트림 — 문의·검색량이 가장 많은 구성 */
const PREVIEW_TRIM_ID = "my-rwd";

/**
 * 히어로 카드용 데이터.
 * - 전국: /subsidy 계산기의 전체 지역 목록에서 최대·최소 지역과 차액을 계산한다.
 * - 주요 9곳: 특별·광역시·세종·제주만 따로 묶어 보여주며, 화면에 범위를 밝힌다.
 * 지역명·금액은 문구에 직접 쓰지 않고 모두 CSV에서 계산한다. 0원(미공고) 지역은 제외.
 */
function buildHeroPreview(snapshot) {
  const trim = TRIM_CATALOG.find((t) => t.trimId === PREVIEW_TRIM_ID);
  if (!trim) return null;
  const ranked = rankRegionsBySubsidy(snapshot.rows, snapshot.regions, trim.csvModel);
  const national = summarizeSubsidyRange(ranked);
  if (!national) return null;

  const metroCodes = new Set(
    METRO_REGIONS.filter((r) => r.type === "si").map((r) => r.representativeCode)
  );
  const metroRanked = ranked.filter((r) => metroCodes.has(r.code));

  return {
    trimLabel: trim.label,
    price: trim.price,
    national,
    metroCount: metroRanked.length,
    metroGroups: groupRegionsBySubsidy(metroRanked),
    dataDate: snapshot.dataDate,
  };
}

export default function HomePage() {
  const snapshot = loadSubsidySnapshot();
  const preview = buildHeroPreview(snapshot);

  return (
    <main className="page bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      {preview ? <HomeHero preview={preview} /> : null}
      <RecentGuides />
      <HomeContent />
    </main>
  );
}
