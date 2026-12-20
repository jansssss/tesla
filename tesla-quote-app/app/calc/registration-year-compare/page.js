import { Suspense } from "react";
import RegistrationYearCompare from "@/components/calc/RegistrationYearCompare";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { loadSubsidySnapshot } from "@/lib/subsidy";
import { TRIM_CATALOG } from "@/lib/regions";
import { COMPARE_YEARS, POLICY_YEARS } from "@/lib/policyYears";
import { ACQ_TAX_SOURCES } from "@/lib/acquisitionTax";
import { carBasis, man } from "@/lib/calcExamples";
import { compareRegistrationYears } from "@/lib/registrationYearCompare";
import { VEHICLE_TRIMS } from "@/lib/vehicleData";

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
const P_THIS = POLICY_YEARS[thisYear];
const FLOOR = P_NEXT.nationalPriceRule.fullBelow;

const compareTrim = (trimId, assumeSameSubsidy = true) => {
  const car = carBasis(trimId);
  const r = compareRegistrationYears({
    basePrice: car.price,
    subsidy: {
      national_subsidy_manwon: car.subsidy.nationalManwon,
      local_subsidy_manwon: car.subsidy.local / 10000,
      total_subsidy_manwon: car.subsidy.total / 10000,
    },
    assumeSameSubsidy,
    thisYear,
    nextYear,
  });
  const gov = r.scenarios.find((s) => s.id === "gov");
  const lapse = r.scenarios.find((s) => s.id === "lapse");
  const taxNext = (id) => r.nextYear.acqTax.find((s) => s.id === id).tax;
  return { car, r, gov, lapse, taxThis: r.thisYear.acqTax[0].tax, taxGov: taxNext("gov"), taxLapse: taxNext("lapse") };
};

const ex1 = compareTrim("my-rwd");
const ex2 = compareTrim("my-lr");

const TAX_ROWS = VEHICLE_TRIMS.map((t) => {
  const x = compareTrim(t.id);
  return [t.trimFull, man(t.priceKrw), man(x.taxThis), man(x.taxGov), man(x.taxLapse)];
});

const SECTIONS = [
  {
    heading: `${thisYear}년 12월에 등록할까, ${nextYear}년으로 넘길까`,
    lead: "이 계산기는 같은 트림을 같은 지역에서 등록할 때 해가 바뀌면 얼마가 달라지는지 비교합니다. 정해진 값과 아직 정해지지 않은 값을 나눠 보여 줍니다.",
    blocks: [
      {
        type: "table",
        headers: ["항목", `${thisYear}년`, `${nextYear}년`, `${nextYear}년 상태`],
        rows: [
          [
            "취득세 감면 한도",
            man(P_THIS.acqTax[0].cap),
            P_NEXT.acqTax.map((s) => `${s.label} ${s.cap ? man(s.cap) : "감면 없음"}`).join(" / "),
            "국회 심의 중",
          ],
          ["국비 전액 기준(기본가격)", `${man(P_THIS.nationalPriceRule.fullBelow)} 미만`, `${man(FLOOR)} 미만`, "예고"],
          ["국비 절반 기준(기본가격)", `${man(P_THIS.nationalPriceRule.halfBelow)} 미만`, `${man(P_NEXT.nationalPriceRule.halfBelow)} 미만`, "예고"],
          ["개별소비세 감면 한도", man(P_THIS.exciseCap.value), man(P_NEXT.exciseCap.value), "국회 통과 보도, 공포 전"],
          ["차종별 국비·지방비", "누리집 등록 금액", "없음", "미발표"],
        ],
        note: `제도 항목은 ${P_NEXT.acqTax[0].checkedAt.replaceAll("-", ".")}에 확인했습니다. 법안이 의결되거나 지침이 나오면 이 표와 계산기를 함께 고칩니다.`,
      },
      {
        type: "formula",
        lines: [
          "과세표준 = 출고가 ÷ 1.1 (부가세 제외)",
          "취득세 = 과세표준 × 7% − 감면 한도 (0원 아래로는 내려가지 않음)",
          "연도별 합계 = 출고가 − 보조금 + 취득세",
        ],
      },
    ],
  },
  {
    heading: "취득세만 놓고 보면 트림마다 얼마나 오르나",
    blocks: [
      {
        type: "table",
        headers: ["트림", "출고가", `${thisYear}년`, `${nextYear}년 개정안 통과`, `${nextYear}년 감면 종료`],
        rows: TAX_ROWS,
        note: `개정안이 통과되면 감면 한도가 ${man(P_NEXT.acqTax[0].cap)}으로 줄고, 통과되지 않으면 감면이 사라집니다. 올해 취득세가 이미 나오는 트림은 어느 쪽이든 한도가 줄어든 만큼 더 냅니다.`,
      },
    ],
  },
  {
    heading: "보조금까지 넣은 서울 예시",
    lead: `${nextYear}년 보조금은 발표되지 않았습니다. 아래 두 예시는 올해 금액이 그대로 이어진다고 가정하고, 예고된 가격 기준만 적용했습니다.`,
    blocks: [
      {
        type: "example",
        title: `예시 1. ${ex1.car.name}, 출고가 ${man(ex1.car.price)}`,
        given: [["올해 보조금", man(ex1.r.thisYear.subsidyWon)], ["올해 취득세", man(ex1.taxThis)], ["내년 보조금(가정)", man(ex1.r.nextYear.subsidyWon)], ["내년 취득세(개정안)", man(ex1.taxGov)]],
        steps: [
          `올해 합계: ${man(ex1.car.price)} − ${man(ex1.r.thisYear.subsidyWon)} + ${man(ex1.taxThis)} = ${man(ex1.r.thisYear.total)}`,
          `내년 합계: ${man(ex1.car.price)} − ${man(ex1.r.nextYear.subsidyWon)} + ${man(ex1.taxGov)} = ${man(ex1.gov.total)}`,
        ],
        result: `개정안이 통과되면 ${man(ex1.gov.totalDiff)}, 감면이 끝나면 ${man(ex1.lapse.totalDiff)} 더 듭니다. 출고가가 내년 전액 기준 ${man(FLOOR)}보다 ${man(FLOOR - ex1.car.price)} 낮을 뿐이라, 차값이 조금만 올라도 국비가 절반이 됩니다.`,
      },
      {
        type: "example",
        title: `예시 2. ${ex2.car.name}, 출고가 ${man(ex2.car.price)}`,
        given: [["올해 보조금", man(ex2.r.thisYear.subsidyWon)], ["올해 취득세", man(ex2.taxThis)], ["내년 보조금(가정)", man(ex2.r.nextYear.subsidyWon)], ["내년 취득세(개정안)", man(ex2.taxGov)]],
        steps: [
          `올해 합계: ${man(ex2.r.thisYear.total)}`,
          `내년 합계: ${man(ex2.gov.total)}`,
        ],
        result: `개정안이 통과되면 ${man(ex2.gov.totalDiff)}, 감면이 끝나면 ${man(ex2.lapse.totalDiff)} 더 듭니다. 이 트림은 올해도 국비가 절반만 나오는 구간이라 가격 기준 변화의 영향은 받지 않습니다.`,
      },
    ],
  },
  {
    heading: "연말에 서두르다 놓치는 것",
    blocks: [
      {
        type: "list",
        items: [
          "계약일로 판단하는 경우. 취득세와 보조금은 차를 등록하는 시점, 개별소비세는 차가 출고장에서 나오는 날이 기준입니다. 12월에 계약해도 1월에 등록하면 내년 기준입니다.",
          "보조금 접수가 끝난 지역에서 올해 금액을 기대하는 경우. 서울과 인천은 2026년 신청을 11월 30일에 마감했습니다. 이 지역에서 지금 등록하면 취득세 감면은 받아도 보조금은 받지 못할 수 있습니다.",
          "내년 보조금이 올해와 같다고 믿는 경우. ‘올해와 같다고 가정’을 켠 결과는 비교용일 뿐입니다. 국비 지침은 보통 연초에 나오고 지자체 공고는 그 뒤에 나옵니다.",
          "개별소비세 감면 축소를 그대로 차값에 더하는 경우. 테슬라가 판매가를 어떻게 정할지 알 수 없어 이 계산에는 넣지 않았습니다.",
          "연식 차이를 빼놓는 경우. 12월 말에 등록한 차는 며칠 뒤 한 해 지난 차가 됩니다. 몇 년 안에 팔 생각이면 중고 시세에서 손해를 볼 수 있습니다.",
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
          sections={SECTIONS}
          currentHref="/calc/registration-year-compare"
          dataDate={snapshot.dataDate}
          dataNote="보조금 자료 기준일입니다. 제도 항목의 확인일은 계산기 각 항목에 표시됩니다."
          sources={[
            ...ACQ_TAX_SOURCES,
            { name: "국민참여입법센터 — 지방세특례제한법 일부개정법률안(제2221925호)", url: P_NEXT.acqTax[0].sourceUrl, note: "전기차 취득세 감면 한도 축소·연장안" },
            { name: "국가법령정보센터 — 조세특례제한법 제109조", url: P_NEXT.exciseCap.sourceUrl, note: "전기차 개별소비세 감면" },
            { name: "무공해차 통합누리집", url: "https://ev.or.kr", note: "보조금 지침·차종별 보조금" },
          ]}
        />
      </div>
    </main>
  );
}
