import MonthlyRealCostCalculator from "@/components/calc/MonthlyRealCostCalculator";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { ASSUMPTION_SOURCES, CALC_DATA_DATE, CALC_DEFAULTS } from "@/lib/calcExtra";
import { carBasis, charging, km, loan, man, man1, subsidyFor } from "@/lib/calcExamples";
import { DEFAULT_LOAN_RATE } from "@/lib/quoteCalculations";

export const metadata = {
  title: "테슬라 월 실제 부담금 계산기 — 할부+충전비+보험 합산",
  description:
    "할부 월납입금에 충전비·보험료·자동차세를 합산한 월 실제 부담금을 계산합니다. 선수금과 할부 기간이 월 부담에 어떻게 작용하는지, 소득 대비 적정선은 어디인지까지 함께 확인하세요.",
  openGraph: {
    title: "테슬라 월 실제 부담금 계산기",
    description: "월납입금 + 충전비 + 보험료 + 자동차세 = 월 실제 부담금 계산.",
    url: "https://www.paytesla.kr/calc/monthly-real-cost",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  alternates: { canonical: "https://www.paytesla.kr/calc/monthly-real-cost" },
};

const RATE = DEFAULT_LOAN_RATE;
const car = carBasis("my-rwd");
const chargeMonthly = charging({ monthlyKm: 1250, fastRatio: 20, slowRatio: 80 }).monthly;
const insurance = CALC_DEFAULTS.insurancePerYear / 12;
const tax = CALC_DEFAULTS.taxPerYear / 12;
const running = chargeMonthly + insurance + tax;

const a = loan(car.net - 10000000, RATE, 60);
const b = loan(car.net - 20000000, RATE, 72);
const bAt60 = loan(car.net - 20000000, RATE, 60);

const TERM_ROWS = [36, 48, 60, 72].map((m) => {
  const l = loan(40000000, 5, m);
  return [`${m}개월`, man1(l.monthly), man(l.interest), man(40000000 + l.interest)];
});
const t60 = loan(40000000, 5, 60);
const t72 = loan(40000000, 5, 72);

const SECTIONS = [
  {
    heading: "할부금 말고 매달 더 나가는 돈",
    lead: "이 계산기는 ‘테슬라를 사면 매달 통장에서 얼마가 나가나’에 답합니다. 할부 월납입금에 충전비, 보험료, 자동차세를 더합니다.",
    blocks: [
      {
        type: "formula",
        lines: [
          "할부 원금 = 출고가 − 보조금 − 선수금",
          "월 납입금 = 원리금균등 상환 (원금, 연 금리, 개월)",
          "월 실제 부담금 = 월 납입금 + 월 충전비 + (연 보험료 + 연 자동차세) ÷ 12",
        ],
        note: `금리 ${RATE}%는 이 사이트의 가정입니다. 캐피탈 견적에는 수수료와 신용등급별 금리가 반영되므로, 견적서를 받았다면 그 금리를 넣으세요.`,
      },
    ],
  },
  {
    heading: `서울에서 ${car.name}를 사면 매달 얼마인가`,
    lead: `출고가 ${man(car.price)}에서 서울 보조금 ${man(car.subsidy.total)}을 빼면 ${man(car.net)}입니다. 선수금과 기간만 바꿔 두 번 계산했습니다.`,
    blocks: [
      {
        type: "example",
        title: "예시 1. 선수금 1,000만원, 60개월",
        given: [["할부 원금", man(a.principal)], ["금리", `연 ${RATE}%`], ["월 주행거리", `${km(1250)} (완속 80%)`], ["보험료", `연 ${man(CALC_DEFAULTS.insurancePerYear)}`]],
        steps: [
          `월 납입금: ${man1(a.monthly)}`,
          `충전비 ${man1(chargeMonthly)} + 보험료 ${man1(insurance)} + 자동차세 ${man1(tax)} = ${man1(running)}`,
        ],
        result: `매달 ${man1(a.monthly + running)}입니다. 할부금만 보고 예산을 세우면 ${man1(running)}이 비게 됩니다.`,
      },
      {
        type: "example",
        title: "예시 2. 선수금 2,000만원, 72개월",
        given: [["할부 원금", man(b.principal)], ["금리", `연 ${RATE}%`], ["운영비", `예시 1과 같은 ${man1(running)}`]],
        steps: [
          `월 납입금: ${man1(b.monthly)}`,
          `총이자: ${man(b.interest)} (같은 선수금으로 60개월이면 ${man(bAt60.interest)})`,
        ],
        result: `매달 ${man1(b.monthly + running)}으로 줄어듭니다. 월 부담은 예시 1보다 ${man1(a.monthly - b.monthly)} 낮지만, 60개월로 끝낼 때보다 이자를 ${man(b.interest - bAt60.interest)} 더 냅니다.`,
      },
    ],
  },
  {
    heading: "기간을 늘리면 월 납입금과 이자가 반대로 움직인다",
    blocks: [
      {
        type: "table",
        title: "할부 원금 4,000만원, 연 5%일 때",
        headers: ["기간", "월 납입금", "총이자", "갚는 돈 합계"],
        rows: TERM_ROWS,
        note: `60개월을 72개월로 늘리면 매달 ${man1(t60.monthly - t72.monthly)}이 줄고 이자는 ${man(t72.interest - t60.interest)} 늘어납니다.`,
      },
      {
        type: "text",
        paragraphs: [
          "기간이 길면 차값이 떨어지는 속도보다 원금이 줄어드는 속도가 느릴 수 있습니다. 그 사이에 차를 팔면 매각 대금으로 남은 할부를 다 갚지 못합니다. 5년 안에 바꿀 생각이라면 60개월 이하로 계산해 보세요.",
        ],
      },
    ],
  },
  {
    heading: "월 부담금이 실제와 달라지는 입력",
    blocks: [
      {
        type: "list",
        items: [
          "출고가 칸에 이미 보조금을 뺀 금액을 넣고 보조금 칸에도 다시 적는 경우. 보조금이 두 번 빠집니다.",
          `보조금을 받지 못하는 시기에 계약하는 경우. 이 예시에서 보조금 ${man(car.subsidy.total)}이 빠지면 60개월 납입금은 매달 ${man1(loan(car.price - 10000000, RATE, 60).monthly - a.monthly)} 올라갑니다.`,
          `취득세를 선수금에 포함하는 경우. ${car.name}의 취득세는 ${man(car.acqTax)}이고 등록할 때 따로 냅니다. 선수금에서 이 돈을 빼고 넣으세요.`,
          "보험료를 첫해에 한 번에 내는 경우. 월로 나눈 값은 평균일 뿐이고 실제로는 가입하는 달에 1년치가 나갑니다.",
          "차값이 떨어지는 것을 잊는 경우. 매달 빠져나가지 않아 여기에는 없지만, 팔 때 한꺼번에 드러납니다. 총소유비용 계산기가 이 부분을 계산합니다.",
        ],
      },
    ],
  },
];

export default function MonthlyRealCostPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <div className="mx-auto max-w-3xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            월 실제 부담 계산기
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            테슬라 월 실제 부담금 계산기
          </h1>
          <p className="mt-3 text-sm md:text-base leading-7 text-slate-600">
            할부금만이 아닌 충전비·보험료·자동차세까지 합산한 <strong>실제 월 지출액</strong>을
            계산합니다. 아래 해설에서 선수금·할부 기간을 어떻게 조합해야 하는지도 함께 확인하세요.
          </p>
        </header>
        <MonthlyRealCostCalculator dataDate={CALC_DATA_DATE} defaultSubsidy={subsidyFor("my-rwd").total} />
      </div>

      <PurchaseCrossLinks
        items={[
          {
            href: "/subsidy",
            label: "테슬라 월납입금 계산기",
            desc: "할부 월납입금의 기준이 되는 지역별 보조금·실구매가를 먼저 정확히 계산하세요.",
          },
          {
            href: "/calc/maintenance",
            label: "유지비 계산기",
            desc: "충전비·보험료·자동차세로 구성된 유지비를 월·연 단위로 따로 확인합니다.",
          },
          {
            href: "/calc/tco",
            label: "총소유비용(TCO) 계산기",
            desc: "감가상각까지 반영한 5년 보유 총비용을 내연기관차와 비교합니다.",
          },
        ]}
      />

      <div className="mt-10">
        <CalcContent
          sections={SECTIONS}
          currentHref="/calc/monthly-real-cost"
          dataDate={CALC_DATA_DATE}
          dataNote="서울 보조금과 출고가로 계산했습니다. 금리, 보험료, 전비는 이 사이트의 가정값입니다. 항목별 금액은 반올림해 적어 합계와 0.1만원쯤 차이 날 수 있습니다."
          sources={[
            ASSUMPTION_SOURCES.subsidy,
            ASSUMPTION_SOURCES.price,
            ASSUMPTION_SOURCES.publicCharge,
            ASSUMPTION_SOURCES.carTax,
          ]}
        />
      </div>
    </main>
  );
}
