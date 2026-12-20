import TcoCalculator from "@/components/calc/TcoCalculator";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { ASSUMPTION_SOURCES, CALC_DATA_DATE, CALC_DEFAULTS, FUEL_PRICE } from "@/lib/calcExtra";
import { REGION, carBasis, impliedDepreciation, km, man, man1, subsidyFor, tcoFor } from "@/lib/calcExamples";

export const metadata = {
  title: "테슬라 총소유비용(TCO) 계산기 — 내연기관 대비 차이",
  description:
    "차량 가격·보조금·감가상각·보험료·충전비·보유기간으로 테슬라 총소유비용(TCO)을 계산하고 동급 내연기관차와 비교합니다. 감가상각이 왜 가장 큰 비용인지, 보유 기간별 손익이 어떻게 달라지는지 정리했습니다.",
  openGraph: {
    title: "테슬라 총소유비용(TCO) 계산기",
    description: "감가상각·운영비를 합산한 총소유비용과 내연기관 대비 차이를 계산합니다.",
    url: "https://www.paytesla.kr/calc/tco",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  alternates: { canonical: "https://www.paytesla.kr/calc/tco" },
};

const RATE = CALC_DEFAULTS.depreciationRate;
const car = carBasis("my-rwd");
const jeju = carBasis("my-rwd", REGION.jeju);
const run = (over = {}) => tcoFor({ price: car.price, subsidy: car.subsidy.total, annualKm: 15000, ...over });
const y5 = run();
const y3 = run({ years: 3 });
const y7 = run({ years: 7 });
const jeju5 = run({ subsidy: jeju.subsidy.total });

const RATE_ROWS = [8, 10, 12, 15, 18].map((r) => {
  const x = run({ rate: r });
  return [`${r}%`, man(x.residual), man(x.depreciation), man(x.total), man1(x.monthly)];
});

const SALE_ROWS = [40000000, 35000000, 30000000, 25000000].map((sale) => {
  const rate = impliedDepreciation(car.price, sale, 3);
  const x = run({ rate, years: 3 });
  return [man(sale), `${rate.toFixed(1)}%`, man(car.net - sale), man(x.total), man1(x.monthly)];
});

// 가솔린차 두 대(4,000만원·3,000만원)와 같은 감가율로 5년 비교
const ICE_PRICES = [40000000, 30000000];
const iceRows = [5000, 10000, 15000, 20000, 25000].map((d) => {
  const runs = ICE_PRICES.map((icePrice) => run({ annualKm: d, icePrice }));
  return [km(d), man(runs[0].total), ...runs.map((x) => man(x.iceTotal))];
});
/** 5년 총비용이 같아지는 연 주행거리(백 km 단위). 차이는 주행거리에 비례하므로 두 점으로 구한다 */
const breakEvenKm = (icePrice) => {
  const at0 = run({ annualKm: 0, icePrice }).iceDiff;
  const at10k = run({ annualKm: 10000, icePrice }).iceDiff;
  return Math.round(((-at0 / (at10k - at0)) * 10000) / 100) * 100;
};
const [even40, even30] = ICE_PRICES.map(breakEvenKm);

const SECTIONS = [
  {
    heading: "사서 타다가 팔 때까지 얼마를 쓰는가",
    lead: "총소유비용(TCO)은 차값에서 되팔 때 받을 돈을 빼고, 타는 동안 낸 보험료와 충전비를 더한 금액입니다.",
    blocks: [
      {
        type: "formula",
        lines: [
          "팔 때 가치 = 출고가 × (1 − 연 감가율)^보유 연수",
          "차값 하락 = (출고가 − 보조금) − 팔 때 가치",
          "총소유비용 = 차값 하락 + (연 보험료 + 연 충전비) × 보유 연수",
        ],
        note: `팔 때 가치는 보조금을 빼기 전 출고가에서 계산합니다. 중고 시세는 전 주인이 보조금을 얼마나 받았는지 따지지 않기 때문입니다. 감가율 ${RATE}%는 이 사이트의 가정입니다.`,
      },
    ],
  },
  {
    heading: `${car.name}를 3년, 5년, 7년 탈 때`,
    blocks: [
      {
        type: "example",
        title: "예시 1. 서울에서 사서 5년, 1년에 15,000km",
        given: [["출고가", man(car.price)], ["서울 보조금", man(car.subsidy.total)], ["연 감가율", `${RATE}%`], ["보험료", `연 ${man(CALC_DEFAULTS.insurancePerYear)}`]],
        steps: [
          `5년 뒤 가치: ${man(y5.residual)}`,
          `차값 하락: ${man(car.net)} − ${man(y5.residual)} = ${man(y5.depreciation)}`,
          `보험료와 충전비: (${man(CALC_DEFAULTS.insurancePerYear)} + ${man(y5.charge)}) × 5년 = ${man(y5.operating)}`,
        ],
        result: `5년 동안 ${man(y5.total)}, 한 달 평균 ${man1(y5.monthly)}입니다. 이 가운데 ${Math.round((y5.depreciation / y5.total) * 100)}%가 차값 하락입니다.`,
      },
      {
        type: "example",
        title: "예시 2. 같은 차를 3년 또는 7년 타는 경우",
        given: [["3년 총비용", man(y3.total)], ["7년 총비용", man(y7.total)]],
        steps: [
          `3년: 한 달 평균 ${man1(y3.monthly)}`,
          `7년: 한 달 평균 ${man1(y7.monthly)}`,
        ],
        result: `오래 탈수록 한 달 평균은 ${man1(y3.monthly)}에서 ${man1(y7.monthly)}으로 ${y7.monthly < y3.monthly ? "내려갑니다" : "바뀝니다"}. 다만 7년에는 보증이 끝난 뒤의 수리비가 들어 있지 않습니다.`,
      },
    ],
  },
  {
    heading: "감가율을 모르면 중고 시세에서 거꾸로 구한다",
    lead: "감가율은 결과를 가장 크게 바꾸는 값인데 정답이 없습니다. 중고차 사이트에서 3년 된 같은 트림의 판매가를 찾아 아래 표에 대 보세요.",
    blocks: [
      {
        type: "table",
        title: `${car.name}를 3년 뒤 이 값에 판다면`,
        headers: ["3년 뒤 매각가", "넣을 감가율", "차값 하락", "3년 총비용", "한 달 평균"],
        rows: SALE_ROWS,
        note: "매각가는 시세 예측이 아니라 계산용 예시입니다. 감가율 = 1 − (매각가 ÷ 출고가)^(1/3)으로 구했습니다.",
      },
      {
        type: "table",
        title: "5년 보유일 때 감가율에 따른 차이",
        headers: ["연 감가율", "5년 뒤 가치", "차값 하락", "5년 총비용", "한 달 평균"],
        rows: RATE_ROWS,
      },
    ],
  },
  {
    heading: "가솔린차와 비교하면 몇 km부터 유리한가",
    lead: "비교할 가솔린차의 가격에 따라 답이 달라집니다. 5년 총비용을 두 가격으로 계산했습니다.",
    blocks: [
      {
        type: "table",
        headers: ["연 주행거리", car.name, ...ICE_PRICES.map((p) => `${man(p)} 가솔린차`)],
        rows: iceRows,
        note: `가솔린차는 연비 ${CALC_DEFAULTS.ice.fuelEfficiency}km/L, 휘발유 ${FUEL_PRICE.gasoline.toLocaleString()}원(${FUEL_PRICE.week} 전국 평균), 연 정비비 ${man(CALC_DEFAULTS.ice.maintenancePerYear)} 가정입니다. 보험료는 두 차에 같은 값을 넣었습니다.`,
      },
      {
        type: "text",
        paragraphs: [
          `${man(ICE_PRICES[1])}짜리 가솔린차라면 1년에 약 ${km(even30)}를 넘게 타야 테슬라 쪽 총비용이 적어집니다. ${man(ICE_PRICES[0])}짜리와 비교하면 ${even40 > 0 ? `기준 거리가 약 ${km(even40)}로 내려갑니다` : "적게 타도 테슬라 쪽이 적게 나옵니다"}. 계산기에는 실제로 저울질하는 차의 가격을 넣으세요.`,
          "두 차의 감가율이 같다고 본 결과입니다. 전기차 중고값이 더 빨리 떨어진다고 생각하면 감가율을 올려 다시 계산해 보세요.",
        ],
      },
    ],
  },
  {
    heading: "총비용을 잘못 읽는 경우",
    blocks: [
      {
        type: "list",
        items: [
          `지역 보조금을 바꾸지 않는 경우. 처음 값은 서울 금액입니다. 제주라면 보조금이 ${man(jeju.subsidy.total)}이라 5년 총비용이 ${man(y5.total - jeju5.total)} 줄어듭니다.`,
          `취득세를 빼놓는 경우. ${car.name}는 ${man(car.acqTax)}을 등록할 때 냅니다. 총비용에 그대로 더하면 됩니다.`,
          "할부 이자를 잊는 경우. 이 계산은 현금으로 산다고 봅니다. 할부라면 월 실제 부담금 계산기에서 총이자를 확인해 더하세요.",
          "2년 안에 정리하는 경우. 폐차 등으로 등록을 말소하면 운행 기간에 따라 보조금의 20~70%를 돌려줘야 합니다. 중고로 팔 때는 지자체에 따라 판매승인을 받아야 합니다. 구간별 요율은 보조금 신청 가이드에 정리했습니다.",
          "리스료와 바로 비교하는 경우. 리스료에는 차값 하락과 금융 비용이 들어 있지만 보험과 정비는 상품마다 다릅니다. 같은 항목만 남기고 비교해야 합니다.",
        ],
      },
    ],
  },
];

export default function TcoPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <div className="mx-auto max-w-3xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            총소유비용 계산기
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            테슬라 총소유비용(TCO) 계산기
          </h1>
          <p className="mt-3 text-sm md:text-base leading-7 text-slate-600">
            구매가뿐 아니라 감가상각과 운영비까지 합산한 실제 소유 비용을 계산하고, 동급
            내연기관차와 비교합니다. 아래 해설에서 감가상각률을 어떻게 잡아야 하는지 확인하세요.
          </p>
        </header>
        <TcoCalculator defaultSubsidy={subsidyFor("my-rwd").total} defaultCharging={Math.round(y5.charge)} />
      </div>

      <PurchaseCrossLinks
        items={[
          {
            href: "/subsidy",
            label: "테슬라 실구매가 계산기",
            desc: "TCO 계산의 출발점인 보조금 적용 실구매가를 지역별로 정확히 계산합니다.",
          },
          {
            href: "/calc/maintenance",
            label: "유지비 계산기",
            desc: "감가상각을 제외한 연간 운영비(충전비·보험료·자동차세)만 따로 확인합니다.",
          },
          {
            href: "/calc/compare",
            label: "모델 비교 계산기",
            desc: "Model 3와 Model Y의 실구매가·월납입금·5년 총비용을 나란히 비교합니다.",
          },
        ]}
      />

      <div className="mt-10">
        <CalcContent
          sections={SECTIONS}
          currentHref="/calc/tco"
          dataDate={CALC_DATA_DATE}
          dataNote="감가율, 보험료, 가솔린차 연비와 정비비는 이 사이트의 가정값입니다. 중고 시세 자료로 검증한 값이 아닙니다."
          sources={[
            ASSUMPTION_SOURCES.subsidy,
            ASSUMPTION_SOURCES.price,
            ASSUMPTION_SOURCES.fuel,
            ASSUMPTION_SOURCES.publicCharge,
          ]}
        />
      </div>
    </main>
  );
}
