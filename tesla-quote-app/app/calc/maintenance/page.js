import MaintenanceCalculator from "@/components/calc/MaintenanceCalculator";
import { pageIndexing } from "@/lib/indexing";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { ASSUMPTION_SOURCES, calcMaintenance, CALC_DATA_DATE, CALC_DEFAULTS } from "@/lib/calcExtra";
import { km, man, man1, won } from "@/lib/calcExamples";

export const metadata = {
  title: "테슬라 유지비 계산기 — 월·연·5년 유지비",
  description:
    "테슬라 연간 주행거리·충전 단가·전비·보험료·자동차세를 입력해 월·연·5년 유지비를 계산합니다. 내연기관차와 달라지는 정비 항목, 타이어 교체 주기, 예상치 못한 목돈 지출까지 정리했습니다.",
  openGraph: {
    title: "테슬라 유지비 계산기 — 월·연·5년 유지비",
    description: "충전비·보험료·자동차세로 테슬라 유지비를 월·연·5년 단위로 계산합니다.",
    url: "https://www.paytesla.kr/calc/maintenance",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  ...pageIndexing("/calc/maintenance"),
};

const FIXED = CALC_DEFAULTS.insurancePerYear + CALC_DEFAULTS.taxPerYear;
const upkeep = (annualKm, over = {}) =>
  calcMaintenance({
    annualKm,
    chargePrice: CALC_DEFAULTS.slowPrice,
    efficiency: CALC_DEFAULTS.efficiency,
    insurance: CALC_DEFAULTS.insurancePerYear,
    tax: CALC_DEFAULTS.taxPerYear,
    ...over,
  });
const basic = upkeep(15000);
const light = upkeep(7500);
const quote = upkeep(15000, { insurance: 1800000 });
const pct = (a, b) => `${Math.round((a / b) * 100)}%`;

const KM_ROWS = [5000, 10000, 15000, 20000, 30000].map((d) => {
  const m = upkeep(d);
  return [km(d), man1(m.annualCharge), man1(m.annual), man1(m.monthly), pct(FIXED, m.annual)];
});

const SECTIONS = [
  {
    heading: "차를 사고 나서 1년에 얼마가 드나",
    lead: "이 계산기는 할부와 차값 하락을 빼고, 차를 굴리는 데 해마다 드는 돈만 더합니다.",
    blocks: [
      {
        type: "formula",
        lines: [
          "연 충전비 = 연간 주행거리 ÷ 전비 × 충전 단가",
          "연 유지비 = 연 충전비 + 연 보험료 + 연 자동차세",
          "월 유지비 = 연 유지비 ÷ 12",
        ],
      },
      {
        type: "table",
        title: "처음 들어 있는 값의 근거",
        headers: ["항목", "기본값", "근거"],
        rows: [
          ["충전 단가", `${CALC_DEFAULTS.slowPrice}원/kWh`, "2026년 8월 1일부터 적용된 공공 완속 요금"],
          ["전비", `${CALC_DEFAULTS.efficiency}km/kWh`, "사이트 가정. 차 화면의 평균으로 교체"],
          ["보험료", `연 ${man(CALC_DEFAULTS.insurancePerYear)}`, "사이트 가정. 본인 견적으로 교체"],
          ["자동차세", `연 ${man(CALC_DEFAULTS.taxPerYear)}`, "배기량이 없는 비영업용 승용차 10만원에 지방교육세 30%"],
        ],
      },
    ],
  },
  {
    heading: "주행거리를 반으로 줄여도 유지비는 반이 되지 않는다",
    lead: "보험료와 자동차세는 차를 세워 둬도 나갑니다.",
    blocks: [
      {
        type: "example",
        title: "예시 1. 1년에 15,000km를 타는 경우",
        given: [["연 주행거리", km(15000)], ["충전 단가", `${CALC_DEFAULTS.slowPrice}원`], ["보험료", man(CALC_DEFAULTS.insurancePerYear)], ["자동차세", man(CALC_DEFAULTS.taxPerYear)]],
        steps: [
          `연 충전비: 15,000 ÷ ${CALC_DEFAULTS.efficiency} × ${CALC_DEFAULTS.slowPrice} = ${won(basic.annualCharge)}`,
          `연 유지비: ${man1(basic.annualCharge)} + ${man(CALC_DEFAULTS.insurancePerYear)} + ${man(CALC_DEFAULTS.taxPerYear)} = ${man1(basic.annual)}`,
        ],
        result: `한 달 ${man1(basic.monthly)}입니다. 이 가운데 ${pct(FIXED, basic.annual)}가 보험료와 자동차세입니다.`,
      },
      {
        type: "example",
        title: "예시 2. 절반인 7,500km만 타는 경우",
        given: [["연 주행거리", km(7500)], ["나머지 조건", "예시 1과 같음"]],
        steps: [
          `연 충전비: ${won(light.annualCharge)}`,
          `연 유지비: ${man1(light.annual)}`,
        ],
        result: `한 달 ${man1(light.monthly)}으로, 거리는 50% 줄었는데 유지비는 ${pct(basic.annual - light.annual, basic.annual)}만 줄었습니다. 적게 타는 사람에게는 충전 단가보다 보험 견적이 더 중요합니다.`,
      },
      {
        type: "table",
        title: "연 주행거리별 유지비",
        headers: ["연 주행거리", "충전비", "연 유지비", "월 유지비", "고정비 비중"],
        rows: KM_ROWS,
        note: `보험료 ${man(CALC_DEFAULTS.insurancePerYear)}, 자동차세 ${man(CALC_DEFAULTS.taxPerYear)}, 완속 충전만 쓰는 조건입니다. 보험 견적이 180만원이면 15,000km 기준 월 유지비는 ${man1(quote.monthly)}으로 올라갑니다.`,
      },
    ],
  },
  {
    heading: "가솔린차에서 넘어올 때 없어지는 항목과 남는 항목",
    blocks: [
      {
        type: "table",
        headers: ["항목", "테슬라에서", "메모"],
        rows: [
          ["엔진오일, 점화플러그, 타이밍벨트", "없음", "엔진이 없음"],
          ["브레이크 패드", "덜 닳음", "감속할 때 회생 제동을 먼저 씀"],
          ["타이어", "그대로 듦", "무거운 차체와 강한 출발 힘 때문에 더 빨리 닳을 수 있음"],
          ["에어컨 필터, 와이퍼, 워셔액", "그대로 듦", "가솔린차와 같음"],
          ["브레이크액 점검", "그대로 듦", "차량 설명서의 주기를 따름"],
        ],
      },
      {
        type: "text",
        paragraphs: [
          "타이어와 사고 수리는 몇 년에 한 번 큰돈으로 나가서 이 계산에 없습니다. 예를 들어 4년에 한 번 100만원이 든다고 보면 1년에 25만원입니다. 그 금액을 보험료 칸에 더해 넣으면 월 유지비에 반영됩니다.",
        ],
      },
    ],
  },
  {
    heading: "유지비를 낮게 잡게 되는 실수",
    blocks: [
      {
        type: "list",
        items: [
          "보험료 기본값을 그대로 쓰는 경우. 나이, 사고 이력, 특약에 따라 가장 크게 달라지는 항목입니다. 보험사에서 같은 트림으로 견적을 받아 바꾸세요.",
          "보조금 뺀 값으로 보험료를 짐작하는 경우. 자차 보험료는 차량가액을 따라가므로 보조금을 받아도 그만큼 내려가지 않습니다.",
          `급속을 자주 쓰면서 완속 단가로 계산하는 경우. 충전비 계산기에서 평균 단가를 구해 이 칸에 넣으세요. 전부 공공 급속(${CALC_DEFAULTS.fastPrice}원)이면 15,000km 충전비가 ${man1(upkeep(15000, { chargePrice: CALC_DEFAULTS.fastPrice }).annualCharge)}이 됩니다.`,
          "자동차세를 한 번에 내는 돈으로 생각하는 경우. 보통 6월과 12월에 반씩 고지됩니다. 월 예산에는 12로 나눈 값을 넣습니다.",
          "유지비가 싸다고 총비용도 싸다고 보는 경우. 할부와 차값 하락은 여기에 없습니다. 두 가지는 월 실제 부담금 계산기와 총소유비용 계산기에 나눠 담았습니다.",
        ],
      },
    ],
  },
];

export default function MaintenancePage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <div className="mx-auto max-w-3xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            유지비 계산기
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            테슬라 유지비 계산기
          </h1>
          <p className="mt-3 text-sm md:text-base leading-7 text-slate-600">
            연간 주행거리와 충전 단가, 보험료·자동차세를 입력하면 월·연·5년 유지비를 바로
            계산합니다. 아래 해설에서 내연기관차와 달라지는 정비 항목도 함께 확인하세요.
          </p>
        </header>
        <MaintenanceCalculator />
      </div>

      <PurchaseCrossLinks
        items={[
          {
            href: "/subsidy",
            label: "테슬라 보조금 계산기",
            desc: "유지비 이전에 구매가를 결정하는 국고·지자체 보조금을 지역별로 확인하고 실구매가를 계산하세요.",
          },
          {
            href: "/calc/charging",
            label: "충전비 계산기",
            desc: "급속·완속 비율에 따른 월·연 충전비만 따로 정밀하게 계산합니다.",
          },
          {
            href: "/calc/tco",
            label: "총소유비용(TCO) 계산기",
            desc: "유지비에 감가상각까지 더한 5년 총비용을 내연기관차와 비교합니다.",
          },
        ]}
      />

      <div className="mt-10">
        <CalcContent
          sections={SECTIONS}
          currentHref="/calc/maintenance"
          dataDate={CALC_DATA_DATE}
          dataNote="보험료와 전비는 이 사이트의 가정값입니다. 보험료는 사람마다 가장 크게 달라지므로 본인 견적으로 바꿔 계산하세요."
          sources={[
            ASSUMPTION_SOURCES.publicCharge,
            ASSUMPTION_SOURCES.carTax,
          ]}
        />
      </div>
    </main>
  );
}
