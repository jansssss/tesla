import { Suspense } from "react";
import RegistrationYearCompare from "@/components/calc/RegistrationYearCompare";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { loadSubsidySnapshot } from "@/lib/subsidy";
import { TRIM_CATALOG } from "@/lib/regions";
import { COMPARE_YEARS, POLICY_YEARS } from "@/lib/policyYears";
import { ACQ_TAX_SOURCES } from "@/lib/acquisitionTax";

const { thisYear, nextYear } = COMPARE_YEARS;
const PAGE_URL = "https://www.paytesla.kr/calc/registration-year-compare";
const TITLE = `테슬라 ${thisYear}년 등록 vs ${nextYear}년 등록 비교 — 취득세·보조금 차이`;
const DESC = `같은 트림·지역에서 ${thisYear}년과 ${nextYear}년에 등록할 때 취득세·보조금이 어떻게 달라지는지 비교합니다. 예고·미발표 항목은 확정 금액과 구분해 표시합니다.`;

export const metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: TITLE,
    description: DESC,
    url: PAGE_URL,
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  alternates: { canonical: PAGE_URL },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: `테슬라 ${thisYear}년 vs ${nextYear}년 등록 비교 계산기`,
      url: PAGE_URL,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      description: DESC,
      offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: "https://www.paytesla.kr" },
        { "@type": "ListItem", position: 2, name: "계산기", item: "https://www.paytesla.kr/calc" },
        { "@type": "ListItem", position: 3, name: "올해 vs 내년 등록 비교", item: PAGE_URL },
      ],
    },
  ],
};

const P_NEXT = POLICY_YEARS[nextYear];
const man = (won) => `${Math.round(won / 10000).toLocaleString()}만원`;

/*
 * ⚠ 사람 검토 필요(DRAFT) — 아래 해설은 초안입니다.
 * 제도 상태(예고·미발표)가 바뀌면 lib/policyYears.js와 함께 문구를 검토하세요.
 * 금액은 모두 lib/policyYears.js에서 가져오며 본문에 직접 적지 않습니다.
 */
const SECTIONS_DRAFT_NEEDS_REVIEW = [
  {
    heading: `${thisYear}년과 ${nextYear}년, 무엇이 달라지나`,
    lead: "해가 바뀌면 같은 차라도 등록 시점의 제도가 적용됩니다. 확정된 것과 예고만 된 것을 구분해서 봐야 합니다.",
    blocks: [
      {
        type: "table",
        headers: ["항목", `${thisYear}년`, `${nextYear}년`, `${nextYear}년 상태`],
        rows: [
          [
            "취득세 감면 한도",
            man(POLICY_YEARS[thisYear].acqTax[0].cap),
            P_NEXT.acqTax.map((s) => `${s.label} ${man(s.cap)}`).join(" / "),
            "예고(국회 심의 중)",
          ],
          [
            "국비 100% 기본가격 기준",
            `${man(POLICY_YEARS[thisYear].nationalPriceRule.fullBelow)} 미만`,
            `${man(P_NEXT.nationalPriceRule.fullBelow)} 미만`,
            "예고",
          ],
          [
            "국비 50% 기본가격 상한",
            `${man(POLICY_YEARS[thisYear].nationalPriceRule.halfBelow)} 미만`,
            `${man(P_NEXT.nationalPriceRule.halfBelow)} 미만`,
            "예고",
          ],
          [
            "개별소비세 감면 한도",
            man(POLICY_YEARS[thisYear].exciseCap.value),
            man(P_NEXT.exciseCap.value),
            "예고(공포 전)",
          ],
          ["차종별 국비·지방비", "저장 자료", "—", "미발표"],
        ],
        note: "예고 항목은 국회 의결·공포나 지침 확정 후 달라질 수 있습니다. 확정되면 이 표와 계산기가 함께 갱신됩니다.",
      },
    ],
  },
  {
    heading: "취득세가 두 가지로 나오는 이유",
    blocks: [
      {
        type: "text",
        paragraphs: [
          `현행 지방세특례제한법의 전기차 취득세 감면은 ${thisYear}년 12월 31일 취득분까지만 적용됩니다. 정부는 감면 한도를 ${man(P_NEXT.acqTax[0].cap)}으로 줄여 연장하는 개정안을 냈지만 아직 국회 심의 중입니다.`,
          "개정안이 통과되면 '정부 개정안' 금액을, 통과되지 않으면 감면 없이 '개정안 미통과 시' 금액을 내게 됩니다. 계산기는 두 경우를 모두 보여줍니다.",
        ],
      },
    ],
  },
  {
    heading: "계산에 넣지 않은 것",
    blocks: [
      {
        type: "list",
        items: [
          `${nextYear}년 차종별 보조금 — 발표 전이라 기본값은 '미발표'입니다. '올해와 같다고 가정'을 켜야 숫자가 나옵니다.`,
          "개별소비세 감면 한도 변화 — 테슬라가 차값을 어떻게 정할지 알 수 없어 금액에 반영하지 않았습니다.",
          "탁송료·등록 비용·보험료·할부 이자.",
        ],
      },
    ],
  },
  {
    heading: "자주 묻는 것들",
    blocks: [
      {
        type: "faq",
        items: [
          {
            q: "계약을 올해 하면 올해 기준이 적용되나요?",
            a: "아닙니다. 보조금과 취득세는 등록(취득) 시점, 개별소비세는 차량 반출일 기준입니다. 올해 계약해도 등록이 내년이면 내년 제도가 적용됩니다.",
          },
          {
            q: `${nextYear}년 보조금은 언제 나오나요?`,
            a: "국비는 보통 연초 기후에너지환경부 지침으로, 지방비는 그 뒤 지자체 공고로 정해집니다. 발표 전까지 이 계산기는 금액을 만들어 쓰지 않습니다.",
          },
        ],
      },
    ],
  },
];

export default function RegistrationYearComparePage() {
  const snapshot = loadSubsidySnapshot();
  const models = new Set(TRIM_CATALOG.map((t) => t.csvModel));
  const rows = snapshot.rows
    .filter((r) => models.has(r.model))
    .map(({ local_code, model, national_subsidy_manwon, local_subsidy_manwon, total_subsidy_manwon }) => ({
      local_code,
      model,
      national_subsidy_manwon,
      local_subsidy_manwon,
      total_subsidy_manwon,
    }));

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-3xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            올해 vs 내년 등록
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
            {thisYear}년 등록과 {nextYear}년 등록, 얼마나 다를까
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">
            같은 트림·지역에서 등록 연도만 바꿨을 때의 취득세·보조금 차이를 비교합니다. 확정·예고·미발표 항목을 구분해 표시하며,
            발표되지 않은 금액은 만들어 쓰지 않습니다.
          </p>
        </header>
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-100" />}>
          <RegistrationYearCompare rows={rows} regions={snapshot.regions} dataDate={snapshot.dataDate} />
        </Suspense>
      </div>

      <PurchaseCrossLinks
        items={[
          { href: "/subsidy", label: "실구매가·월납입금 계산기", desc: "올해 보조금을 적용한 차값과 할부 월납입금을 계산합니다." },
          { href: "/answers/tesla-car-tax", label: "자동차세·취득세 정리", desc: "취득세 계산 방식과 트림별 금액을 확인합니다." },
          { href: "/calc/monthly-real-cost", label: "월 실제 부담금 계산기", desc: "할부금에 충전비·보험료·자동차세를 더해 봅니다." },
        ]}
      />

      <div className="mt-10">
        <CalcContent
          sections={SECTIONS_DRAFT_NEEDS_REVIEW}
          currentHref="/calc/registration-year-compare"
          dataDate={snapshot.dataDate}
          dataNote="보조금 자료 기준일입니다. 제도 항목의 확인일은 계산기 각 항목에 표시됩니다."
          sources={[
            ...ACQ_TAX_SOURCES,
            { name: "국회입법예고 — 지방세특례제한법 일부개정법률안", url: P_NEXT.acqTax[0].sourceUrl, note: "전기차 취득세 감면 한도 축소·연장안" },
            { name: "국가법령정보센터 — 조세특례제한법 제109조", url: P_NEXT.exciseCap.sourceUrl, note: "전기차 개별소비세 감면" },
            { name: "무공해차 통합누리집", url: "https://ev.or.kr", note: "보조금 지침·차종별 보조금" },
          ]}
        />
      </div>
    </main>
  );
}
