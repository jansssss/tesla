/**
 * 차값·보조금·월 비용이 들어가는 가이드 본문.
 *
 * 금액을 글에 직접 적지 않는다. 출고가는 vehicleData.js, 보조금은 data/latest.csv,
 * 계산 가정은 calcExtra.js에서 읽어 만들기 때문에 데이터를 갱신하면 글도 함께 바뀐다.
 * (fs를 쓰는 lib/subsidy.js를 불러오므로 서버에서만 import한다)
 */
import { loadSubsidySnapshot } from "./subsidy.js";
import { VEHICLE_TRIMS, VEHICLE_DATA_VERIFIED_AT } from "./vehicleData.js";
import { CALC_DEFAULTS, calcCharging } from "./calcExtra.js";
import { monthlyPayment } from "./quoteCalculations.js";
import { calcAcquisitionTax } from "./acquisitionTax.js";

const SEOUL_CODE = "1100";
const WON = 10000; // 1만원

const snapshot = loadSubsidySnapshot();
const DATA_DATE = snapshot.dataDate;

/** 만원 단위 숫자 → "4,699만원" */
const man = (n) => `${Math.round(n).toLocaleString("ko-KR")}만원`;

/** 월 비용용 — 소수 한 자리. 항목의 합과 합계가 표에서 어긋나지 않게 한다. */
const man1 = (n) => `${(Math.round(n * 10) / 10).toFixed(1)}만원`;

/** 서울 기준 트림별 출고가·보조금·차감 예상가(만원) */
export function seoulTrimPrice(trimId) {
  const trim = VEHICLE_TRIMS.find((t) => t.id === trimId);
  const row = snapshot.rows.find((r) => r.local_code === SEOUL_CODE && r.model === trim.csvModel);
  if (!row) throw new Error(`서울 보조금 자료에 ${trim.csvModel} 행이 없습니다.`);
  const price = trim.priceKrw / WON;
  const subsidy = row.total_subsidy_manwon;
  return {
    name: trim.trimFull,
    rangeKm: trim.rangeKm,
    driveType: trim.driveType,
    seats: trim.seats,
    price,
    national: row.national_subsidy_manwon,
    local: row.local_subsidy_manwon,
    subsidy,
    net: price - subsidy,
  };
}

const m3 = seoulTrimPrice("m3-rwd");
const m3Lr = seoulTrimPrice("m3-lr");
const my = seoulTrimPrice("my-rwd");
const myLr = seoulTrimPrice("my-lr");
const myL = seoulTrimPrice("my-l-awd");

const PRICE_BASIS = `출고가는 테슬라 공식 홈페이지 ${VEHICLE_DATA_VERIFIED_AT} 확인값, 보조금은 ${DATA_DATE} 자료의 서울 금액`;

const priceRow = (t) => [
  t.name,
  man(t.price),
  `${man(t.subsidy)} (국고 ${t.national} + 서울 ${t.local})`,
  man(t.net),
];
const PRICE_HEADERS = ["트림", "출고가", "보조금(서울)", "차감 예상가"];

// ─────────────────────────────────────────────
// 월 비용 가정 — /calc/monthly-real-cost 계산기의 첫 화면 값과 같게 둔다
// ─────────────────────────────────────────────
export const LOAN = { down: 1000, rate: 4.9, months: 60, monthlyKm: 1250, fastRatio: 20, slowRatio: 80 };

const chargingMan =
  calcCharging({
    monthlyKm: LOAN.monthlyKm,
    efficiency: CALC_DEFAULTS.efficiency,
    fastRatio: LOAN.fastRatio,
    slowRatio: LOAN.slowRatio,
    fastPrice: CALC_DEFAULTS.fastPrice,
    slowPrice: CALC_DEFAULTS.slowPrice,
  }).monthly / WON;
const insuranceMan = CALC_DEFAULTS.insurancePerYear / 12 / WON;
const taxMan = CALC_DEFAULTS.taxPerYear / 12 / WON;

/** 차값(만원) → 월 비용(만원, 반올림 전) */
export function monthlyCost(carPrice, rate = LOAN.rate) {
  const loan = monthlyPayment(carPrice - LOAN.down, rate, LOAN.months);
  return { loan, total: loan + chargingMan + insuranceMan + taxMan };
}

const costRow = (t) => {
  const c = monthlyCost(t.net);
  return [t.name, man1(c.loan), man1(chargingMan), man1(insuranceMan + taxMan), man1(c.total)];
};

const pct = (cost, income) => `${Math.round((cost / income) * 100)}%`;
const incomeRow = (income) => [
  man(income),
  pct(monthlyCost(m3.net).total, income),
  pct(monthlyCost(my.net).total, income),
  pct(monthlyCost(myLr.net).total, income),
];

export const affordabilitySections = [
  {
    title: "예산의 출발점: 서울 기준 차감 예상가",
    paragraphs: [
      `${PRICE_BASIS}입니다. 세 트림의 출고가는 ${man(m3.price)}에서 ${man(myLr.price)}까지 벌어지지만, 보조금은 ${man(m3.subsidy)}에서 ${man(myLr.subsidy)} 사이라 가격 차이를 거의 줄여 주지 못합니다.`,
      "지방비는 시·군마다 달라 같은 차라도 사는 곳에 따라 차감 예상가가 달라집니다. 표의 금액은 서울 예시로만 보고, 보조금 계산기에서 거주지를 골라 다시 확인하세요.",
    ],
    table: { headers: PRICE_HEADERS, rows: [priceRow(m3), priceRow(my), priceRow(myLr)] },
  },
  {
    title: "할부금에 충전비·보험료·자동차세를 더한 월 비용",
    paragraphs: [
      `선수금 ${man(LOAN.down)}, 연 ${LOAN.rate}%, ${LOAN.months}개월로 나누고 한 달에 ${LOAN.monthlyKm.toLocaleString("ko-KR")}km를 탄다고 가정했습니다. 충전은 완속 ${LOAN.slowRatio}%·급속 ${LOAN.fastRatio}%, 전비 ${CALC_DEFAULTS.efficiency}km/kWh, 보험료는 연 ${man(CALC_DEFAULTS.insurancePerYear / WON)}, 자동차세는 연 ${man(CALC_DEFAULTS.taxPerYear / WON)}입니다. 모두 이 사이트의 계산 가정이며 실제 견적이 아닙니다.`,
      `이 조건에서 Model 3 RWD의 할부금은 월 ${man1(monthlyCost(m3.net).loan)}이지만 매달 나가는 돈은 ${man1(monthlyCost(m3.net).total)}입니다. 보험료는 나이와 사고 이력에 따라 크게 달라지므로 가장 먼저 실제 견적으로 바꿔 넣어야 할 항목입니다.`,
    ],
    table: {
      headers: ["트림", "할부금", "충전비", "보험·자동차세", "월 합계"],
      rows: [costRow(m3), costRow(my), costRow(myLr)],
    },
    callout: "취득세, 타이어 교체비, 주차비는 표에 없습니다. 보험료는 보통 1년 치를 한 번에 내므로, 취득세와 함께 계약 전에 준비할 현금으로 잡아 두세요.",
  },
  {
    title: "월 실수령액에서 차지하는 비중",
    paragraphs: [
      "위 표의 월 합계를 세후 월 실수령액으로 나눈 값입니다. 몇 퍼센트까지 괜찮다는 공식 기준은 없습니다. 같은 비중이라도 주거비와 대출 상환액이 다르면 남는 돈이 달라지기 때문입니다.",
      "실수령액에서 주거비·생활비·기존 대출 상환액·저축을 먼저 빼고, 남은 금액이 월 합계보다 큰지 비교하세요. 남는 돈이 더 적다면 트림을 낮추거나 선수금을 늘리는 쪽이 할부 기간을 늘리는 것보다 총이자가 적습니다.",
    ],
    table: {
      headers: ["월 실수령액", "Model 3 RWD", "Model Y RWD", "Model Y Long Range"],
      rows: [300, 400, 500].map(incomeRow),
    },
  },
  {
    title: "조건이 나빠졌을 때도 낼 수 있는지 시험하기",
    paragraphs: [
      `보조금은 신청하면 반드시 받는 돈이 아닙니다. 서울에서 Model Y RWD를 사면서 보조금을 받지 못하면 같은 조건의 할부금이 월 ${man1(monthlyCost(my.net).loan)}에서 ${man1(monthlyCost(my.price).loan)}으로 오릅니다.`,
      `금리가 연 ${LOAN.rate}%에서 ${(LOAN.rate + 1).toFixed(1)}%로 오르면 할부금은 월 ${man1(monthlyCost(my.net, LOAN.rate + 1).loan)}이 됩니다. 두 가지가 겹친 경우(월 ${man1(monthlyCost(my.price, LOAN.rate + 1).loan)})까지 낼 수 있으면 예산에 여유가 있는 편입니다.`,
    ],
    bullets: [
      "보조금 없이도 계약을 유지할지 주문 전에 정한다.",
      "금융사에서 받은 실제 금리로 할부금을 다시 계산한다.",
      "소득이 줄어드는 기간에 몇 달을 버틸 수 있는지 비상자금으로 확인한다.",
    ],
  },
];

// ─────────────────────────────────────────────
// 신차 vs 중고
// ─────────────────────────────────────────────
const taxMan2 = (price) => calcAcquisitionTax(price * WON).net / WON;
const newCarTotal = (t) => t.net + taxMan2(t.price);

export const newVsUsedSections = [
  {
    title: "비교 기준은 출고가가 아니라 보조금을 뺀 신차 값",
    paragraphs: [
      `구매보조금은 신차를 살 때 받는 돈이라 중고차에는 적용되지 않습니다. 그래서 중고 매물은 출고가가 아니라 보조금을 뺀 신차 값과 비교해야 합니다. ${PRICE_BASIS}으로 계산했습니다.`,
      `Model Y RWD를 예로 들면 출고가 ${man(my.price)}에서 서울 보조금 ${man(my.subsidy)}을 뺀 ${man(my.net)}이 기준선입니다. 매물 가격이 이 금액에 가까우면 남은 보증과 배터리 상태를 생각할 때 중고를 고를 가격 이유가 약합니다.`,
    ],
    table: { headers: PRICE_HEADERS, rows: [priceRow(m3), priceRow(m3Lr), priceRow(my), priceRow(myLr)] },
  },
  {
    title: "신차의 등록 비용까지 더한 기준선",
    paragraphs: [
      `신차에는 취득세가 붙습니다. 부가세를 뺀 차값의 7%에서 전기차 감면 140만원을 빼면 Model Y RWD는 약 ${man(taxMan2(my.price))}입니다. 차감 예상가와 더하면 약 ${man(newCarTotal(my))}이 등록까지 마친 신차의 기준선입니다.`,
      "중고차는 매물 가격에 이전 등록 비용과 구입 직후 정비비를 더해 이 기준선과 비교합니다. 타이어를 갈아야 하거나 휠·하부 수리가 필요하면 그 견적도 매물 가격에 더하세요.",
    ],
    table: {
      headers: ["신차 트림", "차감 예상가(서울)", "취득세(감면 후)", "비교 기준선"],
      rows: [m3, m3Lr, my, myLr].map((t) => [t.name, man(t.net), man(taxMan2(t.price)), man(newCarTotal(t))]),
    },
    callout: "감면 한도 140만원은 2026년 12월 31일 취득분까지입니다. 이후 등록이라면 올해·내년 등록 비교 계산기에서 바뀐 조건을 확인하세요.",
  },
  {
    title: "보조금을 못 받으면 기준선이 올라간다",
    paragraphs: [
      `예산이 끝나 신차 보조금을 받을 수 없다면 Model Y RWD의 비교 기준은 ${man(my.net)}이 아니라 ${man(my.price)}입니다. 같은 중고 매물이라도 상대적으로 ${man(my.subsidy)}만큼 유리해집니다.`,
      "반대로 지방비가 큰 지역에 살면 신차 쪽 기준선이 더 내려갑니다. 거주지 보조금을 먼저 확인하고 매물을 보는 순서가 맞습니다.",
    ],
    bullets: [
      "거주지 공고에서 접수 기간과 남은 물량을 확인한다.",
      "보조금을 받는 경우와 못 받는 경우의 기준선을 각각 적어 둔다.",
      "매물 가격이 두 기준선 중 어디에 걸리는지 본다.",
    ],
  },
  {
    title: "연식이 같아도 남은 보증은 주행거리에 따라 다르다",
    paragraphs: [
      "테슬라 기본 보증은 4년 또는 8만km, 배터리와 구동장치 보증은 RWD가 8년 또는 16만km, Long Range가 8년 또는 19.2만km입니다. 기간과 거리 중 먼저 닿는 쪽에서 끝납니다. 테슬라는 이 기간에 배터리 용량이 70% 아래로 떨어지지 않도록 보증합니다.",
      "표는 인도 후 2년 된 차를 주행거리만 다르게 놓고 계산한 결과입니다. 8만km를 달린 차는 2년밖에 안 됐어도 기본 보증이 이미 끝났습니다.",
    ],
    table: {
      headers: ["인도 2년 된 차", "기본 보증 잔여", "배터리·구동장치(RWD)", "배터리·구동장치(Long Range)"],
      rows: [
        ["주행 3만km", "2년 또는 5만km", "6년 또는 13만km", "6년 또는 16.2만km"],
        ["주행 6만km", "2년 또는 2만km", "6년 또는 10만km", "6년 또는 13.2만km"],
        ["주행 8만km", "종료", "6년 또는 8만km", "6년 또는 11.2만km"],
      ],
    },
    callout: "보증 시작일은 연식이 아니라 최초 인도일입니다. Tesla 앱이나 서비스센터에서 그 차의 실제 보증 만료일과 주행거리를 확인하세요.",
  },
];

// ─────────────────────────────────────────────
// 내린 글이 아직 열려 있는 동안 쓰는 표
// ─────────────────────────────────────────────
export const modelYTrimTable = {
  headers: ["트림", "출고가", "보조금(서울)", "차감 예상가", "주행거리(환경부 복합)"],
  rows: [my, myLr, myL].map((t) => [...priceRow(t), `${t.rangeKm}km`]),
};
export const modelYTrimGap = {
  lrOverRwd: man(myLr.price - my.price),
  lOverLr: man(myL.price - myLr.price),
  lSeats: myL.seats,
  basis: PRICE_BASIS,
};
