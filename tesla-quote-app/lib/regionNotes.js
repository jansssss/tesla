/**
 * 서울·제주 페이지에만 쓰는 지역 고유 계산(서버 전용 — 보조금 CSV를 읽는다).
 *
 * 공고 내용은 원문이나 보도에서 확인한 것만 적고, 금액은 자료에서 계산한다.
 */
import { REGION, carBasis, loan, man, won } from "./calcExamples.js";
import { DEFAULT_LOAN_RATE } from "./quoteCalculations.js";
import { recoveryRate } from "./subsidyGuides.js";
import { VEHICLE_TRIMS } from "./vehicleData.js";

const MONTHS = 60;

/** 서울시 하반기 추가 공고(2026-09-14)의 승용차 물량 */
export const SEOUL_CAR_QUOTA = { added: 3768, general: 3015, priority: 753, yearTotal: 17998 };

/** 서울에서 보조금을 받은 차를 2년 안에 다른 지자체로 팔 때 돌려주는 시비 */
export function seoulResaleRows() {
  const cars = ["my-rwd", "my-l-awd"].map((id) => carBasis(id, REGION.seoul));
  return {
    cars,
    rows: [2, 8, 14, 20, 24].map((m) => [
      m === 24 ? "24개월부터" : `${m}개월`,
      `${recoveryRate(m)}%`,
      ...cars.map((c) => (recoveryRate(m) ? man((c.subsidy.local * recoveryRate(m)) / 100) : "없음")),
    ]),
  };
}

/** 같은 차를 제주와 서울에서 살 때의 차이 */
export function jejuVersusSeoul() {
  const items = VEHICLE_TRIMS.map(({ id }) => {
    const jeju = carBasis(id, REGION.jeju);
    const seoul = carBasis(id, REGION.seoul);
    const gap = seoul.net - jeju.net;
    return { name: jeju.name, net: jeju.net, gap, monthly: loan(gap, DEFAULT_LOAN_RATE, MONTHS).monthly, total: jeju.subsidy.total };
  });
  const gaps = items.map((i) => i.gap);
  const y = items.find((i) => i.name === carBasis("my-rwd", REGION.jeju).name);
  return {
    minGap: man(Math.min(...gaps)),
    maxGap: man(Math.max(...gaps)),
    baseName: y.name,
    baseSubsidy: man(y.total),
    baseMonthly: won(loan(y.total, DEFAULT_LOAN_RATE, MONTHS).monthly),
    months: MONTHS,
    rate: DEFAULT_LOAN_RATE,
    rows: items.map((i) => [i.name, man(i.net), `${man(i.gap)} 적음`, won(i.monthly)]),
  };
}
