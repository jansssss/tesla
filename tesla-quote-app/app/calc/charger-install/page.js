import { pageIndexing } from "@/lib/indexing";
import ChargerInstallCalculator from "@/components/calc/ChargerInstallCalculator";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { calcChargerInstall, CALC_DATA_DATE, CALC_DEFAULTS } from "@/lib/calcExtra";
import { km, man, won } from "@/lib/calcExamples";

export const metadata = {
  title: "전기차 충전기 설치 비용 계산기 — 절감액·회수 기간",
  description:
    "홈 충전기를 설치하면 월 충전비가 얼마나 줄고 설치비를 언제 회수하는지 계산합니다. 아파트 공용·개인 전용·단독주택 설치 유형별 비용과 절차, 공동주택 동의 절차까지 정리했습니다.",
  openGraph: {
    title: "전기차 충전기 설치 비용 계산기",
    description: "설치비 회수 기간과 월 충전비 절감액을 계산합니다.",
    url: "https://www.paytesla.kr/calc/charger-install",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  ...pageIndexing("/calc/charger-install"),
};

function installExample(title, over) {
  const p = {
    installCost: 1500000,
    efficiency: CALC_DEFAULTS.efficiency,
    afterSlowRatio: 90,
    homePrice: 180,
    publicSlowPrice: CALC_DEFAULTS.slowPrice,
    fastPrice: CALC_DEFAULTS.fastPrice,
    ...over,
  };
  const r = calcChargerInstall(p);
  return {
    type: "example",
    title,
    given: [["월 주행거리", km(p.monthlyKm)], ["설치 전 완속 비율", `${p.beforeSlowRatio}%`], ["설치 후 집 충전 비율", `${p.afterSlowRatio}%`], ["설치비", man(p.installCost)]],
    steps: [
      `설치 전 평균 단가 ${r.beforePrice}원 → 설치 후 ${r.afterPrice}원`,
      `월 충전비 ${won(r.beforeMonthly)} → ${won(r.afterMonthly)}`,
    ],
    result: `매달 ${won(r.monthlySaving)}을 아껴 설치비를 되찾는 데 ${r.paybackMonths}개월(약 ${(r.paybackMonths / 12).toFixed(1)}년)이 걸립니다.`,
  };
}

const SECTIONS = [
  {
    heading: "충전기 설치가 아끼는 돈은 전기 요금이 아니라 단가 차이다",
    lead: "충전기를 놓는다고 전기를 덜 쓰는 것은 아닙니다. 같은 양의 전기를 더 싸게 사게 되는 것이고, 절감액은 전적으로 그 단가 차이에서 나옵니다.",
    blocks: [
      {
        type: "text",
        paragraphs: [
          "한 달에 쓰는 전력량은 주행거리와 전비로 정해집니다. 충전기를 설치해도 이 값은 바뀌지 않습니다. 바뀌는 것은 1kWh를 얼마에 사느냐입니다.",
          "급속 충전에 의존하다가 집에서 완속으로 충전하게 되면 kWh당 단가가 절반 이하로 떨어질 수 있습니다. 월 200kWh를 쓰는 사람이라면 이 차이가 매달 반복되면서 설치비를 갚아나가는 구조가 됩니다.",
          "이 계산기는 설치 전후의 가중 평균 단가를 각각 구해 그 차이에 월 충전량을 곱합니다. 그렇게 나온 월 절감액으로 설치비를 나누면 회수 기간이 나옵니다.",
        ],
      },
      {
        type: "formula",
        lines: [
          "월 충전량 = 월 주행거리 ÷ 전비",
          "설치 전 단가 = 공용완속% × 공용완속단가 + 급속% × 급속단가",
          "설치 후 단가 = 가정용%  × 가정용단가  + 급속% × 급속단가",
          "월 절감액 = 월 충전량 × (설치 전 단가 − 설치 후 단가)",
          "회수 기간(개월) = 설치비 ÷ 월 절감액",
        ],
        note: "설치 후 완속 비율을 100%로 잡지 마세요. 장거리 이동에서는 여전히 급속을 쓰게 되므로, 85~95% 정도가 현실적입니다.",
      },
      {
        type: "callout",
        title: "설치가 특히 유리한 조건",
        text: "주행거리가 많고, 지금 급속 의존도가 높은 사람일수록 회수가 빠릅니다. 반대로 이미 저렴한 공용 완속을 편하게 쓰고 있고 주행거리도 적다면, 설치비를 회수하는 데 오래 걸립니다.",
      },
    ],
  },
  {
    heading: "설치 유형별 비용과 성격",
    lead: "'충전기 설치'라는 한 단어 안에 성격이 다른 세 가지가 들어 있습니다. 비용도 절차도 다릅니다.",
    blocks: [
      {
        type: "table",
        headers: ["유형", "개인 부담 비용", "필요한 절차"],
        rows: [
          ["아파트 공용 완속 이용", "없음 (충전 요금만)", "별도 절차 없음 — 자리 경쟁이 변수"],
          ["아파트 개인 전용 설치", "설치비 발생", "입주자대표회의·관리주체 동의 필요"],
          ["단독주택 월커넥터", "설치비 + 전기 공사비", "전기 인입 용량 확인, 시공 업체 견적"],
        ],
        note: "위 비용은 유형별 성격을 보여주기 위한 구분이며 실제 금액은 건물 구조, 배선 거리, 전기 용량 증설 필요 여부에 따라 크게 달라집니다. 반드시 현장 견적을 받아 그 금액을 계산기에 넣으세요.",
      },
      {
        type: "text",
        paragraphs: [
          "가장 저렴한 선택지는 이미 설치된 공용 완속을 쓰는 것입니다. 개인 부담이 없으니 회수 기간을 따질 필요도 없습니다. 문제는 자리입니다. 충전기 대비 전기차 대수가 많은 단지라면 '있어도 못 쓰는' 상황이 반복됩니다.",
          "개인 전용 설치는 그 문제를 해결하지만 비용과 절차가 따릅니다. 특히 공동주택에서는 개인이 단독으로 결정할 수 없어 시간이 걸립니다.",
          "단독주택은 절차가 가장 단순하지만, 기존 전기 인입 용량이 부족하면 증설 공사가 필요해 비용이 올라갈 수 있습니다. 견적 단계에서 이 부분을 반드시 확인하세요.",
        ],
      },
    ],
  },
  {
    heading: "아파트에 개인 충전기를 놓으려면",
    lead: "공동주택의 주차장은 개인 소유가 아니라 공용부입니다. 그래서 순서가 정해져 있습니다.",
    blocks: [
      {
        type: "steps",
        items: [
          "관리사무소에 현재 충전기 현황과 추가 설치 가능 여부를 문의합니다. 이미 신청이 밀려 있는 경우가 많습니다.",
          "전기 용량에 여유가 있는지 확인합니다. 단지 수전 용량이 부족하면 개별 설치 자체가 불가능할 수 있습니다.",
          "입주자대표회의 또는 관리주체의 동의 절차를 확인합니다. 안건 상정과 의결에 시간이 걸립니다.",
          "설치 위치와 개별 계량 방식을 협의합니다. 전기 요금을 누가 어떻게 부담하는지가 핵심 쟁점입니다.",
          "시공 업체 견적을 받고, 지원 사업 대상인지 함께 확인한 뒤 신청합니다.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "차를 계약하기 전에 시작하세요",
        text: "동의 절차와 시공에는 시간이 걸립니다. 차량 인도 후에 알아보기 시작하면 그 사이 기간을 급속 충전으로 버텨야 합니다. 구매를 마음먹은 시점에 관리사무소 문의부터 해두는 편이 좋습니다.",
      },
      {
        type: "list",
        title: "협의가 어려울 때 확인해볼 대안",
        items: [
          "단지 공용 충전기 추가 설치를 여러 입주민과 함께 건의하는 방법 — 개인 전용보다 동의를 얻기 쉬운 경우가 있습니다.",
          "직장 주차장의 충전 환경 — 집에서 안 되면 직장이 대안이 됩니다.",
          "생활 반경 내 붐비지 않는 공용 완속 충전기 확보 — 마트·공공시설 주차장 등을 확인해보세요.",
          "이동형 충전기(콘센트형) — 사용 조건과 설치 가능 여부는 단지 규정과 안전 기준을 함께 확인해야 합니다.",
        ],
      },
    ],
  },
  {
    heading: "설치 지원 제도는 이렇게 확인한다",
    blocks: [
      {
        type: "text",
        paragraphs: [
          "충전 인프라에 대한 지원 사업은 시기와 지역에 따라 대상·금액·신청 방법이 달라집니다. 그래서 특정 금액을 여기에 적어두는 것은 오히려 오해를 만듭니다.",
          "확인해야 할 곳은 두 군데입니다. 무공해차 통합누리집(ev.or.kr)의 충전 인프라 안내와, 거주지 지자체의 전기차 보급·충전기 지원 공고입니다. 두 곳의 내용이 다를 수 있으므로 모두 보는 편이 안전합니다.",
        ],
      },
      {
        type: "steps",
        items: [
          "무공해차 통합누리집에서 해당 연도의 충전 인프라 지원 사업 공고를 확인합니다.",
          "거주지 시·군·구청 홈페이지에서 자체 지원 사업이 별도로 있는지 확인합니다.",
          "지원 대상 요건(주택 유형, 차량 등록 여부, 설치 시점)을 자신의 상황과 대조합니다.",
          "예산 소진 여부와 접수 기간을 확인합니다. 연중 상시가 아닌 경우가 많습니다.",
          "지원을 받는다면 그만큼 낮아진 실제 부담 금액을 계산기의 설치비 자리에 넣어 회수 기간을 다시 계산합니다.",
        ],
      },
    ],
  },
  {
    heading: "설치비를 되찾는 기간, 두 가지 경우",
    lead: `설치비 150만원과 집 단가 180원은 예시로 넣은 가정입니다. 공용 완속 ${CALC_DEFAULTS.slowPrice}원, 급속 ${CALC_DEFAULTS.fastPrice}원은 2026년 8월부터 적용된 공공요금입니다.`,
    blocks: [
      installExample("예시 1. 급속을 자주 쓰고 한 달 2,000km를 타는 경우", { monthlyKm: 2000, beforeSlowRatio: 20 }),
      installExample("예시 2. 이미 공용 완속을 쓰고 한 달 800km를 타는 경우", { monthlyKm: 800, beforeSlowRatio: 90 }),
    ],
  },
  {
    heading: "회수 기간을 짧게 잡게 되는 실수",
    blocks: [
      {
        type: "list",
        items: [
          "주택용 최저 단가를 넣는 경우. 주택용 전기요금은 많이 쓸수록 단가가 오릅니다. 충전으로 사용량이 늘면 윗구간 단가가 붙으니 최근 고지서의 실제 단가로 바꾸세요.",
          "설치 후 완속 비율을 100%로 잡는 경우. 장거리를 갈 때는 여전히 급속을 씁니다.",
          "전기 인입 공사비를 빼놓는 경우. 단독주택은 계약전력이 모자라면 증설 비용이 붙습니다. 현장을 본 견적으로 넣으세요.",
          "지원금을 미리 빼는 경우. 공고가 열려 있고 본인이 대상인지 확인한 뒤에 설치비에서 빼야 합니다.",
        ],
      },
    ],
  },
];

export default function ChargerInstallPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <div className="mx-auto max-w-4xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            충전기 설치 계산기
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            전기차 충전기 설치 비용 계산기
          </h1>
          <p className="mt-3 text-sm md:text-base leading-7 text-slate-600">
            홈 충전기를 설치하면 월 충전비가 얼마나 줄고, 설치비를 언제 회수하는지 계산합니다.
            아래 해설에서 아파트 동의 절차와 지원 제도 확인 순서도 함께 정리했습니다.
          </p>
        </header>
        <ChargerInstallCalculator />
      </div>

      <PurchaseCrossLinks
        items={[
          {
            href: "/calc/charging",
            label: "충전비 계산기",
            desc: "설치 여부와 무관하게 현재 충전 패턴의 월·연 충전비를 먼저 정확히 구합니다.",
          },
          {
            href: "/calc/ev-purchase-readiness",
            label: "구매 준비도 체크",
            desc: "충전 환경이 전기차 구매에 적합한지 5문항으로 점검합니다.",
          },
          {
            href: "/subsidy",
            label: "테슬라 실구매가·월납입금 계산기",
            desc: "지역별 보조금을 적용한 실구매가와 할부 월납입금을 계산합니다.",
          },
        ]}
      />

      <div className="mt-10">
        <CalcContent
          sections={SECTIONS}
          currentHref="/calc/charger-install"
          dataDate={CALC_DATA_DATE}
          dataNote="설치비 프리셋은 유형별 성격을 보여주기 위한 가정값입니다. 실제 금액은 건물 구조·배선 거리·전기 용량 증설 필요 여부에 따라 크게 달라지므로, 현장 견적 금액으로 바꿔 계산하세요. 지원 제도는 시기·지역에 따라 달라집니다."
          sources={[
            {
              name: "무공해차 통합누리집 — 충전 인프라",
              url: "https://www.ev.or.kr",
              note: "설치 지원 사업·충전기 현황 공식 정보",
            },
            {
              name: "테슬라 공식 — 홈 충전",
              url: "https://www.tesla.com/ko_kr/support/home-charging-installation",
              note: "월커넥터·홈 충전 안내",
            },
          ]}
        />
      </div>
    </main>
  );
}
