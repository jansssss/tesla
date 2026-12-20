import ChargingCalculator from "@/components/calc/ChargingCalculator";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { ASSUMPTION_SOURCES, CALC_DATA_DATE, CALC_DEFAULTS, FUEL_PRICE, PUBLIC_CHARGE_RATES } from "@/lib/calcExtra";
import { charging, gasoline, km, man, man1, won } from "@/lib/calcExamples";

export const metadata = {
  title: "테슬라 충전비 계산기 — 월·연 충전 비용",
  description:
    "월 주행거리·전비·급속/완속 비율과 단가를 입력해 테슬라 월·연 충전비를 계산합니다. 완속과 급속의 단가 차이, 슈퍼차저 비용, 겨울철 전비 하락까지 감안한 실제 충전비를 확인하세요.",
  openGraph: {
    title: "테슬라 충전비 계산기 — 월·연 충전 비용",
    description: "주행거리·전비·급속/완속 비율로 테슬라 충전비를 계산합니다.",
    url: "https://www.paytesla.kr/calc/charging",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  alternates: { canonical: "https://www.paytesla.kr/calc/charging" },
};

const base = charging({ monthlyKm: 1250 });
const FAST_200 = PUBLIC_CHARGE_RATES.tiers.at(-1).price;
const noHome = charging({ monthlyKm: 1250, fastRatio: 90, slowRatio: 10, fastPrice: FAST_200 });

const KM_ROWS = [500, 1000, 1250, 2000, 3000].map((d) => {
  const c = charging({ monthlyKm: d });
  return [km(d), `${c.monthlyKwh}kWh`, man1(c.monthly), man1(gasoline(d)), man1(gasoline(d) - c.monthly)];
});

const WINTER_ROWS = [0, 10, 20, 30].map((drop) => {
  const efficiency = CALC_DEFAULTS.efficiency * (1 - drop / 100);
  const c = charging({ monthlyKm: 1250, efficiency });
  return [drop ? `${drop}% 하락` : "기본값", `${efficiency.toFixed(2)}km/kWh`, `${c.monthlyKwh}kWh`, man1(c.monthly)];
});

const SECTIONS = [
  {
    heading: "한 달 충전비는 거리, 전비, 단가로 정해진다",
    lead: "이 계산기는 ‘지금 다니는 거리라면 테슬라 충전비가 한 달에 얼마인가’에 답합니다.",
    blocks: [
      {
        type: "text",
        paragraphs: [
          "거리와 전비는 필요한 전력량을 정하고, 충전 장소는 1kWh를 사는 값을 정합니다. 그래서 급속과 완속 비율을 따로 받습니다. 같은 거리를 달려도 집 완속 위주인 사람과 고속도로 급속 위주인 사람의 금액이 다릅니다.",
        ],
      },
      {
        type: "formula",
        lines: [
          "월 충전량(kWh) = 월 주행거리 ÷ 전비",
          "평균 단가 = 급속 비율 × 급속 단가 + 완속 비율 × 완속 단가",
          "월 충전비 = 월 충전량 × 평균 단가",
        ],
        note: `전비 기본값 ${CALC_DEFAULTS.efficiency}km/kWh는 이 사이트의 가정입니다. 차가 있다면 화면에 표시되는 평균으로 바꾸세요.`,
      },
    ],
  },
  {
    heading: "1kWh에 얼마인가: 2026년 8월에 바뀐 공공요금",
    lead: "기후에너지환경부 공공충전요금은 2026년 8월 1일부터 충전기 출력에 따라 다섯 단계로 나뉩니다. 계산기의 처음 단가도 이 표에서 가져왔습니다.",
    blocks: [
      {
        type: "table",
        headers: ["충전기 출력", "지금 요금", "7월까지 요금", "차이"],
        rows: PUBLIC_CHARGE_RATES.tiers.map((t) => {
          const d = t.price - t.before;
          return [t.power, `${t.price.toFixed(1)}원`, `${t.before}원`, `${d > 0 ? "+" : "−"}${Math.abs(d).toFixed(1)}원`];
        }),
        note: "기후에너지환경부 공공충전기와, 협약을 맺은 민간 충전기에서 기후부 회원카드로 결제할 때의 요금입니다. 확인일 2026-12-20.",
      },
      {
        type: "text",
        paragraphs: [
          `완속 칸에는 30kW 미만 요금 ${CALC_DEFAULTS.slowPrice}원, 급속 칸에는 100~200kW 미만 요금 ${CALC_DEFAULTS.fastPrice}원이 들어 있습니다. 아파트 충전기는 운영사가 요금을 따로 정하므로 충전기 화면이나 운영사 앱에 적힌 단가로 바꿔야 합니다.`,
          "수퍼차저는 테슬라코리아가 2024년 10월 23일부터 1kWh당 339원으로 내린다고 발표했습니다. 그 뒤 요금이 바뀌었는지, 시간대에 따라 다른지는 공식 자료로 확인하지 못했습니다. 테슬라 앱에서 이용할 충전소를 골라 표시되는 단가를 넣으세요.",
        ],
      },
    ],
  },
  {
    heading: "같은 1,250km, 집 완속과 초급속의 차이",
    lead: "연 15,000km를 달리는 사람의 한 달 거리입니다. 충전 장소만 바꿔 두 번 계산했습니다.",
    blocks: [
      {
        type: "example",
        title: "예시 1. 아파트 완속 70%, 이동 중 급속 30%",
        given: [["월 주행거리", km(1250)], ["전비", `${CALC_DEFAULTS.efficiency}km/kWh`], ["완속 단가", `${CALC_DEFAULTS.slowPrice}원`], ["급속 단가", `${CALC_DEFAULTS.fastPrice}원`]],
        steps: [
          `충전량: 1,250 ÷ ${CALC_DEFAULTS.efficiency} = ${base.monthlyKwh}kWh`,
          `평균 단가: ${CALC_DEFAULTS.slowPrice} × 70% + ${CALC_DEFAULTS.fastPrice} × 30% = ${base.blendedPrice}원`,
        ],
        result: `한 달 ${won(base.monthly)}, 1년이면 ${man(base.annual)}입니다.`,
      },
      {
        type: "example",
        title: "예시 2. 집 충전기가 없어 초급속을 90% 쓰는 경우",
        given: [["월 주행거리", km(1250)], ["급속 비율", "90%"], ["급속 단가", `${FAST_200}원 (200kW 이상)`], ["완속 단가", `${CALC_DEFAULTS.slowPrice}원`]],
        steps: [
          `충전량은 그대로 ${noHome.monthlyKwh}kWh`,
          `평균 단가: ${FAST_200} × 90% + ${CALC_DEFAULTS.slowPrice} × 10% = ${noHome.blendedPrice}원`,
        ],
        result: `한 달 ${won(noHome.monthly)}입니다. 예시 1보다 한 달에 ${won(noHome.monthly - base.monthly)}, 1년에 ${man(noHome.annual - base.annual)} 더 듭니다.`,
      },
    ],
  },
  {
    heading: "주행거리별 충전비와 가솔린차 연료비",
    blocks: [
      {
        type: "table",
        headers: ["월 주행거리", "충전량", "충전비", "가솔린차 연료비", "차이"],
        rows: KM_ROWS,
        note: `충전은 완속 70%·급속 30%입니다. 가솔린차는 연비 ${CALC_DEFAULTS.ice.fuelEfficiency}km/L로 가정하고, 휘발유는 ${FUEL_PRICE.week} 전국 평균 ${FUEL_PRICE.gasoline.toLocaleString()}원을 적용했습니다.`,
      },
    ],
  },
  {
    heading: "겨울 충전비는 전비를 낮춰 다시 계산한다",
    lead: "기온이 내려가면 난방과 배터리 예열에 전력을 더 씁니다. 얼마나 떨어지는지는 차와 기온, 이동 거리마다 달라서 하나의 값으로 정하지 않았습니다.",
    blocks: [
      {
        type: "table",
        headers: ["전비 변화", "넣을 전비", "충전량", "월 충전비"],
        rows: WINTER_ROWS,
        note: "월 1,250km, 완속 70%·급속 30% 기준입니다. 전비가 30% 떨어지면 충전비는 30%보다 더 오릅니다. 전비로 나누는 계산이라 그렇습니다.",
      },
    ],
  },
  {
    heading: "계산값과 실제 청구액이 어긋나는 이유",
    blocks: [
      {
        type: "list",
        items: [
          "차 화면의 Wh/km를 그대로 전비 칸에 넣는 경우. 테슬라 화면은 1km에 쓴 전력(Wh/km)을 보여 줍니다. 1,000을 그 숫자로 나눠야 km/kWh가 됩니다. 180Wh/km라면 5.6km/kWh입니다.",
          "충전 손실을 빼놓는 경우. 요금은 충전기가 내보낸 전력에 매겨지고, 그중 일부는 배터리에 담기기 전에 열로 사라집니다. 손실을 10%로 보면 계산 결과에 1.1을 곱합니다.",
          "급속 비율을 횟수로 잡는 경우. 비율은 충전량 기준입니다. 급속 한 번에 40kWh, 완속 네 번에 10kWh씩 채웠다면 횟수로는 급속이 20%지만 충전량으로는 50%입니다.",
          "다른 회사 카드로 결제하는 경우. 같은 충전기라도 로밍 결제는 단가가 달라집니다. 자주 쓰는 충전소는 그 운영사 앱의 회원 단가를 확인하세요.",
          "주차 요금과 충전 후 점거 수수료를 잊는 경우. 이 계산에는 전기 요금만 들어 있습니다.",
        ],
      },
    ],
  },
];

export default function ChargingPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <div className="mx-auto max-w-3xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            충전비 계산기
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            테슬라 충전비 계산기
          </h1>
          <p className="mt-3 text-sm md:text-base leading-7 text-slate-600">
            월 주행거리와 전비, 급속·완속 충전 비율을 입력하면 월·연 충전비를 바로 계산합니다.
            아래 해설에서 충전 방식별 단가와 계절에 따른 전비 변화도 함께 확인하세요.
          </p>
        </header>
        <ChargingCalculator />
      </div>

      <PurchaseCrossLinks
        items={[
          {
            href: "/subsidy",
            label: "테슬라 보조금 계산기",
            desc: "충전비만큼 구매가에 큰 영향을 주는 국고·지자체 보조금을 지역별로 확인하고 실구매가를 계산하세요.",
          },
          {
            href: "/calc/maintenance",
            label: "유지비 계산기",
            desc: "충전비에 보험료·자동차세까지 더한 전체 유지비를 월·연 단위로 확인합니다.",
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
          currentHref="/calc/charging"
          dataDate={CALC_DATA_DATE}
          dataNote="공공 충전요금과 휘발유 평균은 2026년 12월 20일에 확인했습니다. 민간 충전기와 아파트 충전기 요금은 운영사가 따로 정합니다."
          sources={[
            ASSUMPTION_SOURCES.publicCharge,
            ASSUMPTION_SOURCES.fuel,
            ASSUMPTION_SOURCES.opinet,
            { name: "모카 — 수퍼차저 요금 인하 보도(2024-10-22)", url: "https://www.mocar.kr/news/articleView.html?idxno=73", note: "1kWh당 339원 발표" },
          ]}
        />
      </div>
    </main>
  );
}
