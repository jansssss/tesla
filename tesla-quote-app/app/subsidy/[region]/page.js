import { notFound } from "next/navigation";
import { loadSubsidySnapshot } from "@/lib/subsidy";
import { METRO_BY_SLUG, ALL_SLUGS, calcMetroSubsidyStats, isIndexedRegion } from "@/lib/regions";
import { CALC_DATA_DATE } from "@/lib/calcExtra";
import { TRIM_PRICES, VEHICLE_DATA_VERIFIED_AT } from "@/lib/vehicleData";
import RegionHero from "@/components/seo/RegionHero";
import RegionSubsidyTable from "@/components/seo/RegionSubsidyTable";
import RegionPresetButtons from "@/components/seo/RegionPresetButtons";
import RegionFAQ from "@/components/seo/RegionFAQ";
import RegionInternalLinks from "@/components/seo/RegionInternalLinks";
import RegionDecisionGuide from "@/components/seo/RegionDecisionGuide";
import RegionDataInsight from "@/components/seo/RegionDataInsight";
import { DEFAULT_LOAN_RATE } from "@/lib/quoteCalculations";
import { buildMunicipalRows } from "@/lib/subsidyTable";
import Link from "@/components/AppLink";
import SubsidyStatusNotice from "@/components/SubsidyStatusNotice";

export async function generateStaticParams() {
  return ALL_SLUGS.map((slug) => ({ region: slug }));
}

export const revalidate = 604800; // 7일 ISR

export async function generateMetadata({ params }) {
  const { region } = await params;
  const metro = METRO_BY_SLUG[region];
  if (!metro) return {};

  // noindex 기준:
  //  - 그 지역만의 내용이 없는 페이지(lib/regions.js의 INDEXED_REGION_SLUGS에 없는 곳)
  //  - 보조금 수치가 없는 지역
  const snapshot = loadSubsidySnapshot();
  const stats = calcMetroSubsidyStats(snapshot.rows, metro);
  const hasData = stats.statsByModel.some((s) => (s.max || 0) > 0);
  const noindex = !isIndexedRegion(metro) || !hasData;
  const isSeoul = region === "seoul";
  const isJeju = region === "jeju";
  const title = isSeoul
    ? "2026 서울 테슬라 보조금 — Model Y·3 금액·실구매가"
    : isJeju
      ? "2026 제주 테슬라 보조금 — Model Y·3 금액·실구매가"
    : `2026 ${metro.name} 테슬라 보조금 실구매가 계산`;
  const description = isSeoul
    ? `서울 테슬라 Model Y·3의 국고·지방보조금과 차감 예상가를 ${snapshot.dataDate} 기준으로 정리했습니다. 2026년 접수 마감과 출고·등록 순 지급, 서울 밖으로 팔 때 돌려주는 시비까지 계산했습니다.`
    : isJeju
      ? `제주 테슬라 Model Y·3의 국고·도비 보조금과 차감 예상가를 ${snapshot.dataDate} 기준으로 정리했습니다. 일찍 닫힌 2026년 접수 기록, 서울과의 차량가 차이, 보조금을 못 받을 때 늘어나는 월납입금을 계산했습니다.`
    : `${metro.name} 테슬라 Model 3·Model Y 보조금을 ${snapshot.dataDate} 자료로 비교합니다. 현재 지급액·잔여 예산은 별도 확인이 필요합니다. 신청 전 체크리스트와 예상 월납입금 계산을 제공합니다.`;

  return {
    title,
    description,
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description,
      url: `https://www.paytesla.kr/subsidy/${region}`,
      siteName: "하우머치 테슬라",
      locale: "ko_KR",
      type: "website",
    },
    alternates: {
      canonical: `https://www.paytesla.kr/subsidy/${region}`,
    },
  };
}

export default async function RegionSubsidyPage({ params }) {
  const { region } = await params;
  const metro = METRO_BY_SLUG[region];
  if (!metro) notFound();

  const snapshot = loadSubsidySnapshot();
  const stats = calcMetroSubsidyStats(snapshot.rows, metro);
  const table = buildMunicipalRows(snapshot.rows, snapshot.regions);

  const m3rwd = stats.statsByModel.find((s) => s.trimId === "m3-rwd");
  const myRwd = stats.statsByModel.find((s) => s.trimId === "my-rwd");

  // 신청 상태 판정 대상: si → 대표 코드, do → 소속 시·군 전체
  const statusCodes =
    metro.type === "si" ? [metro.representativeCode] : stats.districts.map((d) => d.code);

  // 대표 코드: si → representativeCode, do → 가장 보조금 높은 기초자치단체
  const repCode =
    metro.representativeCode ?? m3rwd?.repCode ?? stats.districts[0]?.code ?? "";

  const presets = [
    {
      label: "Model 3 RWD · 기본 조건",
      sublabel: `선수금 1,000만원 · 60개월 · 연 ${DEFAULT_LOAN_RATE}% 가정`,
      url: `/subsidy?model=model3&trim=m3-rwd&region=${repCode}&downPayment=10000000&months=60&rate=${DEFAULT_LOAN_RATE}`,
    },
    {
      label: "Model 3 Long Range · 60개월",
      sublabel: `선수금 1,000만원 · 60개월 · 연 ${DEFAULT_LOAN_RATE}% 가정`,
      url: `/subsidy?model=model3&trim=m3-lr&region=${repCode}&downPayment=10000000&months=60&rate=${DEFAULT_LOAN_RATE}`,
    },
    {
      label: "Model Y RWD · 선수금 1,500만",
      sublabel: `선수금 1,500만원 · 60개월 · 연 ${DEFAULT_LOAN_RATE}% 가정`,
      url: `/subsidy?model=modely&trim=my-rwd&region=${repCode}&downPayment=15000000&months=60&rate=${DEFAULT_LOAN_RATE}`,
    },
  ];

  // JSON-LD BreadcrumbList
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: "https://www.paytesla.kr" },
      { "@type": "ListItem", position: 2, name: `${metro.name} 테슬라 보조금`, item: `https://www.paytesla.kr/subsidy/${region}` },
    ],
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Hero */}
      <RegionHero metro={metro} stats={stats} dataDate={snapshot.dataDate} statusCodes={statusCodes} />

      {/* 메인 콘텐츠 */}
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-10">
        <RegionDataInsight metro={metro} table={table} dataDate={snapshot.dataDate} />
        <RegionDecisionGuide metro={metro} dataDate={snapshot.dataDate} />
        {/* 보조금 현황 테이블 — 마감·접수 중이면 표 바로 위에 다시 표시 */}
        <SubsidyStatusNotice codes={statusCodes} hideUnknown className="-mb-6" />
        <RegionSubsidyTable stats={stats} metro={metro} dataDate={snapshot.dataDate} />

        {/* 데이터 출처·확인 신뢰 박스 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <h2 className="text-sm font-bold text-slate-800 mb-3">데이터 출처 및 확인 안내</h2>
          <dl className="space-y-1.5 text-xs md:text-sm text-slate-600">
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 font-semibold text-slate-500">보조금 기준일</dt>
              <dd>{snapshot.dataDate ?? CALC_DATA_DATE}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 font-semibold text-slate-500">차량 가격 검증일</dt>
              <dd>{VEHICLE_DATA_VERIFIED_AT || CALC_DATA_DATE} (테슬라 공식 홈페이지)</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 font-semibold text-slate-500">국고보조금 출처</dt>
              <dd>무공해차 통합누리집(기후에너지환경부)</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 font-semibold text-slate-500">지방보조금 출처</dt>
              <dd>무공해차 통합누리집에 등록된 {metro.name} 금액</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            최종 지급액은 예산 잔액, 출고·등록일, 자격요건에 따라 달라질 수 있습니다.
          </p>
          <a
            href="https://ev.or.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            무공해차 통합누리집에서 공식 공고 확인 →
          </a>
        </section>

        {/* 계산기 프리셋 버튼 */}
        <RegionPresetButtons presets={presets} metro={metro} />

        {/* 공통 요약·문답. 고유 내용이 있어 색인하는 지역에는 같은 글을 되풀이하지 않는다 */}
        {isIndexedRegion(metro) ? null : (
          <>
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6">
              <h2 className="text-base font-bold mb-3 text-gray-800">
                {metro.name} 테슬라 구매 요약
              </h2>
              <SubsidyStatusNotice codes={statusCodes} hideUnknown className="mb-3" />
              <div className="text-sm text-gray-600 space-y-2 leading-relaxed">
                <p>
                  {metro.name} 기준 2026년 테슬라 Model 3 RWD 보조금 차감 예상 차량가는{" "}
                  <strong>
                    {m3rwd?.max
                      ? `약 ${Math.round((TRIM_PRICES["m3-rwd"] - m3rwd.max * 10000) / 10000).toLocaleString()}만원`
                      : "보조금 적용 후 계산기 확인"}
                  </strong>
                  입니다 (보조금 최대 {m3rwd?.max ?? 0}만원 반영, 취득세·등록비 등 제외).
                </p>
                <p>
                  Model Y RWD는{" "}
                  <strong>
                    {myRwd?.max
                      ? `약 ${Math.round((TRIM_PRICES["my-rwd"] - myRwd.max * 10000) / 10000).toLocaleString()}만원`
                      : "보조금 적용 후 계산기 확인"}
                  </strong>{" "}
                  수준입니다 (보조금 최대 {myRwd?.max ?? 0}만원 반영, 취득세·등록비 등 제외).
                </p>
                {metro.type === "do" && (
                  <p>
                    {metro.name}은 시/군/구별로 지방보조금이 다르게 책정됩니다.
                    정확한 보조금은 위 시/군/구 선택 후 계산기에서 확인하세요.
                  </p>
                )}
                <p className="text-xs text-gray-500 pt-1">
                  보조금 자료 {snapshot.dataDate} · 가격 자료 {VEHICLE_DATA_VERIFIED_AT} 기준 비교입니다. 현재 지급액을 뜻하지 않습니다.
                </p>
              </div>
            </section>
            <RegionFAQ metro={metro} dataDate={snapshot.dataDate} />
          </>
        )}

        {/* 계산기 CTA */}
        <section className="rounded-[32px] bg-[linear-gradient(135deg,#0f172a_0%,#1e3a8a_100%)] px-8 py-10 md:px-12 md:py-12 text-white">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="mb-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-blue-200">
                지역별 계산기
              </span>
              <h2 className="mt-3 text-xl md:text-2xl font-black leading-tight">
                내 조건으로 예상<br />
                월 납입금을 계산해보세요
              </h2>
              <p className="mt-2 text-sm text-blue-100/70">
                저장된 지역 자료로 비교합니다. 선수금·할부 기간·금리를 직접 바꿔보세요.
              </p>
            </div>
            <div className="shrink-0">
              <Link
                href={`/subsidy?region=${repCode}`}
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-blue-50"
              >
                {metro.shortName} 계산기 바로가기
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </section>

        {/* 내부 링크 */}
        <RegionInternalLinks currentSlug={region} />
      </div>
    </main>
  );
}
