import SwitchToTeslaCalculator from "@/components/calc/SwitchToTeslaCalculator";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { ASSUMPTION_SOURCES, CALC_DATA_DATE, CALC_DEFAULTS, FUEL_PRICE } from "@/lib/calcExtra";
import { carBasis, charging, gasoline, km, loan, man, man1, subsidyFor } from "@/lib/calcExamples";
import { DEFAULT_LOAN_RATE } from "@/lib/quoteCalculations";

export const metadata = {
  title: "내연기관 → 테슬라 전환 비교 계산기 — 월 절감액·회수 기간",
  description:
    "지금 타는 내연기관차의 월 유지비와 테슬라 전환 후 총비용을 비교합니다. 연료비·보험료·정비비·할부금을 입력해 월 절감액과 선수금 회수 기간을 계산하고, 연 주행거리별 손익분기점을 확인하세요.",
  openGraph: {
    title: "내연기관 → 테슬라 전환 비교 계산기",
    description: "내연기관 월 비용 vs 테슬라 월 비용 비교. 월 절감액과 회수 기간을 계산합니다.",
    url: "https://www.paytesla.kr/calc/switch-to-tesla",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  alternates: { canonical: "https://www.paytesla.kr/calc/switch-to-tesla" },
};

const ICE = CALC_DEFAULTS.ice;
const car = carBasis("my-rwd");
// 계산기 첫 화면과 같은 월 고정 비용(원)
const iceFixed = ICE.maintenancePerYear / 12 + 100000 + 25000;
const evFixed = 20000 + 110000 + Math.round(130000 / 12);
const monthOf = (monthlyKm, down, months = 60) => {
  const fuel = gasoline(monthlyKm);
  const charge = charging({ monthlyKm, fastRatio: 20, slowRatio: 80 }).monthly;
  const installment = loan(car.net - down, DEFAULT_LOAN_RATE, months).monthly;
  return { fuel, charge, installment, ice: fuel + iceFixed, ev: charge + evFixed + installment };
};
const typical = monthOf(1250, 10000000);
const heavy = monthOf(3500, 25000000);
const afterLoan = typical.ice - (typical.ev - typical.installment);

const FUEL_ROWS = [5000, 10000, 15000, 20000, 30000].map((d) => {
  const f = gasoline(d);
  const c = charging({ monthlyKm: d, fastRatio: 20, slowRatio: 80 }).monthly;
  return [km(d), man(f), man(c), man(f - c)];
});

const SECTIONS = [
  {
    heading: "지금 차를 계속 탈 때와 바꿀 때의 월 비용",
    lead: "연료비는 줄고 할부금은 새로 생깁니다. 이 계산기는 두 변화를 합쳐 매달 지출이 늘어나는지 줄어드는지 보여 줍니다.",
    blocks: [
      {
        type: "formula",
        lines: [
          "지금 차 월 비용 = 주유비 + 정비비 + 보험료 + 자동차세",
          "테슬라 월 비용 = 할부금 + 충전비 + 소모품비 + 보험료 + 자동차세",
          "월 차액 = 지금 차 월 비용 − 테슬라 월 비용",
          "선수금 회수 기간 = 선수금 ÷ 월 차액 (차액이 0보다 클 때만)",
        ],
        note: `휘발유는 ${FUEL_PRICE.week} 전국 평균 ${FUEL_PRICE.gasoline.toLocaleString()}원, 충전은 완속 ${CALC_DEFAULTS.slowPrice}원·급속 ${CALC_DEFAULTS.fastPrice}원입니다. 보험료와 정비비는 가정값이므로 본인 금액으로 바꾸세요.`,
      },
    ],
  },
  {
    heading: "할부가 끝난 차를 타고 있다면 월 지출은 대개 늘어난다",
    lead: `서울에서 ${car.name}를 보조금 뺀 ${man(car.net)}에 사는 조건입니다.`,
    blocks: [
      {
        type: "example",
        title: "예시 1. 한 달 1,250km, 선수금 1,000만원, 60개월",
        given: [["주유비", man1(typical.fuel)], ["충전비", man1(typical.charge)], ["지금 차 월 비용", man1(typical.ice)], ["새 할부금", man1(typical.installment)]],
        steps: [
          `주유비에서 충전비로 바뀌며 매달 ${man1(typical.fuel - typical.charge)}이 줄어듭니다.`,
          `테슬라 월 비용: ${man1(typical.ev)}`,
        ],
        result: `할부를 갚는 5년 동안은 매달 ${man1(typical.ev - typical.ice)}을 더 냅니다. 할부가 끝난 뒤에는 지금보다 매달 ${man1(afterLoan)} 적게 듭니다.`,
      },
      {
        type: "example",
        title: "예시 2. 한 달 3,500km, 선수금 2,500만원, 60개월",
        given: [["주유비", man1(heavy.fuel)], ["충전비", man1(heavy.charge)], ["지금 차 월 비용", man1(heavy.ice)], ["새 할부금", man1(heavy.installment)]],
        steps: [
          `주유비에서 충전비로 바뀌며 매달 ${man1(heavy.fuel - heavy.charge)}이 줄어듭니다.`,
          `테슬라 월 비용: ${man1(heavy.ev)}`,
        ],
        result:
          heavy.ice > heavy.ev
            ? `할부를 내면서도 매달 ${man1(heavy.ice - heavy.ev)} 적게 듭니다. 선수금 2,500만원을 이 차액으로 되찾으려면 ${Math.ceil(25000000 / (heavy.ice - heavy.ev))}개월이 걸립니다.`
            : `많이 타도 할부 기간에는 매달 ${man1(heavy.ev - heavy.ice)}을 더 냅니다. 연료비로 아낀 돈이 할부금을 거의 따라잡는 수준입니다.`,
      },
    ],
  },
  {
    heading: "1년에 몇 km를 타야 연료비 차이가 커지나",
    blocks: [
      {
        type: "table",
        headers: ["연 주행거리", "주유비", "충전비", "1년 차이"],
        rows: FUEL_ROWS,
        note: `연비 ${ICE.fuelEfficiency}km/L, 전비 ${CALC_DEFAULTS.efficiency}km/kWh, 완속 80%·급속 20% 기준입니다. 지금 차가 하이브리드라면 연비 칸에 실제 연비를 넣으세요. 차이가 크게 줄어듭니다.`,
      },
      {
        type: "text",
        paragraphs: [
          "1년에 5,000km 정도 타는 사람은 연료비로 차값 차이를 메우기 어렵습니다. 차를 바꾸고 싶은 다른 이유가 있는지 먼저 따져 보는 편이 낫습니다.",
        ],
      },
    ],
  },
  {
    heading: "넣기 전에 확인할 네 가지 숫자",
    blocks: [
      {
        type: "steps",
        items: [
          "최근 석 달 주유비를 카드 명세서에서 더해 3으로 나눕니다. 연비와 유가를 추정하는 것보다 정확합니다.",
          "지금 차를 팔아 받을 돈은 개인 거래가가 아니라 매입 업체 견적으로 잡습니다. 남은 할부와 중도상환수수료를 뺀 금액이 선수금에 보탤 수 있는 돈입니다.",
          "완속 비율은 실제로 꽂을 수 있는 횟수로 정합니다. 단지에 충전기가 있어도 저녁마다 자리가 없다면 80%는 과한 값입니다.",
          "보험료는 같은 운전자 조건으로 두 차 견적을 받아 차이만 봅니다.",
        ],
      },
    ],
  },
  {
    heading: "전환 이익을 크게 보게 되는 실수",
    blocks: [
      {
        type: "list",
        items: [
          "할부금을 빼고 유지비만 비교하는 경우. 할부가 끝난 차에서 바꾸면 매달 나가는 돈은 늘어납니다.",
          "회수 기간을 전환 이익으로 읽는 경우. 선수금을 되찾는 기간일 뿐이고, 할부 이자와 차값 하락은 따로 계산해야 합니다.",
          "지금 차에 곧 들어갈 큰 정비비를 빼먹는 경우. 타이어나 타이밍벨트 교체가 예정돼 있으면 그 돈도 비교에 넣어야 합니다.",
          "노후차 폐차나 판매로 받는 전환지원금을 이중으로 세는 경우. 보조금 계산기에서 켰다면 여기 보조금 칸에는 합계만 넣습니다.",
        ],
      },
    ],
  },
];

export default function SwitchToTeslaPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <div className="mx-auto max-w-4xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            전환 비교 계산기
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            내연기관 → 테슬라 전환 비교
          </h1>
          <p className="mt-3 text-sm md:text-base leading-7 text-slate-600">
            지금 타는 차의 월 비용과 테슬라 전환 후 비용을 나란히 비교합니다. 월 절감액과 선수금
            회수 기간을 확인하고, 아래 해설에서 그 숫자를 어떻게 읽어야 하는지 함께 보세요.
          </p>
        </header>
        <SwitchToTeslaCalculator dataDate={CALC_DATA_DATE} defaultSubsidy={subsidyFor("my-rwd").total} />
      </div>

      <PurchaseCrossLinks
        items={[
          {
            href: "/subsidy",
            label: "테슬라 실구매가·월납입금 계산기",
            desc: "전환 비교의 출발점입니다. 지역별 보조금이 적용된 실구매가와 정확한 할부 월납입금을 먼저 구하세요.",
          },
          {
            href: "/calc/tco",
            label: "총소유비용(TCO) 계산기",
            desc: "할부가 끝난 뒤까지 포함해 감가상각과 운영비를 합산한 장기 손익을 확인합니다.",
          },
          {
            href: "/calc/charging",
            label: "충전비 계산기",
            desc: "전환 손익의 핵심 변수인 월 충전비를 완속·급속 비율에 따라 정확히 구합니다.",
          },
        ]}
      />

      <div className="mt-10">
        <CalcContent
          sections={SECTIONS}
          currentHref="/calc/switch-to-tesla"
          dataDate={CALC_DATA_DATE}
          dataNote="보험료, 정비비, 연비, 전비는 이 사이트의 가정값입니다. 지금 차의 실제 지출로 바꿔 계산하세요."
          sources={[
            ASSUMPTION_SOURCES.fuel,
            ASSUMPTION_SOURCES.opinet,
            ASSUMPTION_SOURCES.publicCharge,
            ASSUMPTION_SOURCES.subsidy,
          ]}
        />
      </div>
    </main>
  );
}
