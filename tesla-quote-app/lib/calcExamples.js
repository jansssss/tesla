/**
 * 계산기 해설에 쓰는 예시 계산(서버 전용 — 보조금 CSV를 읽는다).
 *
 * 본문에 금액을 손으로 적지 않는다. 출고가·보조금·가정값이 바뀌면 해설의 숫자도 함께 바뀐다.
 */
import { loadSubsidySnapshot } from "./subsidy.js";
import { getTrimById } from "./vehicleData.js";
import { calcAcquisitionTax } from "./acquisitionTax.js";
import { monthlyPayment } from "./quoteCalculations.js";
import { CALC_DEFAULTS, calcCharging, calcTco } from "./calcExtra.js";

const WON = 10000;
const num = (n) => Number(n).toLocaleString("ko-KR");

/** 원 → '4,778만원' */
export const man = (won) => `${num(Math.round(won / WON))}만원`;
/** 원 → '72.3만원' */
export const man1 = (won) => `${num((Math.round(won / 1000) / 10).toFixed(1))}만원`;
/** 원 → '73,295원' */
export const won = (n) => `${num(Math.round(n))}원`;
export const km = (n) => `${num(n)}km`;

const snapshot = loadSubsidySnapshot();
const rowIndex = new Map(snapshot.rows.map((r) => [`${r.local_code}|${r.model}`, r]));

export const SUBSIDY_DATE = snapshot.dataDate;
export const REGION = { seoul: "1100", jeju: "5000", ulleung: "4794" };

/** 지역·트림 보조금. 금액 단위는 원이며 total은 지방비가 등록돼 있을 때만 쓴다 */
export function subsidyFor(trimId, code = REGION.seoul) {
  const trim = getTrimById(trimId);
  const row = rowIndex.get(`${code}|${trim.csvModel}`);
  if (!row || !(row.local_subsidy_manwon > 0)) throw new Error(`보조금 자료 없음: ${code} ${trimId}`);
  return {
    region: row.local_name,
    national: row.national_subsidy_manwon * WON,
    local: row.local_subsidy_manwon * WON,
    total: row.total_subsidy_manwon * WON,
    nationalManwon: row.national_subsidy_manwon,
  };
}

/** 할부: 원금·금리·개월 → 월납입금과 총이자 */
export function loan(principal, rate, months) {
  const monthly = monthlyPayment(principal, rate, months);
  return { principal, monthly, interest: monthly * months - principal };
}

/** 차 한 대의 계산 기준: 출고가, 보조금, 보조금 뺀 값, 취득세 */
export function carBasis(trimId, code) {
  const trim = getTrimById(trimId);
  const subsidy = subsidyFor(trimId, code);
  return {
    name: trim.trimFull,
    price: trim.priceKrw,
    subsidy,
    net: trim.priceKrw - subsidy.total,
    acqTax: calcAcquisitionTax(trim.priceKrw).net,
  };
}

export const charging = (p) =>
  calcCharging({
    efficiency: CALC_DEFAULTS.efficiency,
    fastPrice: CALC_DEFAULTS.fastPrice,
    slowPrice: CALC_DEFAULTS.slowPrice,
    fastRatio: 30,
    slowRatio: 70,
    ...p,
  });

/** 같은 거리를 동급 가솔린차로 달릴 때의 연료비(원) */
export const gasoline = (distanceKm) => (distanceKm / CALC_DEFAULTS.ice.fuelEfficiency) * CALC_DEFAULTS.ice.fuelPrice;

/** n년 뒤 매각가로 거꾸로 구한 연 감가율(%) */
export const impliedDepreciation = (price, salePrice, years) => (1 - Math.pow(salePrice / price, 1 / years)) * 100;

/** 연 주행거리에 맞춘 충전비를 넣은 TCO(총소유비용 계산기 첫 화면과 같은 가정) */
export function tcoFor({ price, subsidy, annualKm, years = 5, rate = CALC_DEFAULTS.depreciationRate, icePrice = null }) {
  const charge = (annualKm / CALC_DEFAULTS.efficiency) * CALC_DEFAULTS.slowPrice;
  return {
    charge,
    ...calcTco({
      price,
      subsidy,
      depreciationRate: rate,
      insurance: CALC_DEFAULTS.insurancePerYear,
      charging: charge,
      years,
      iceOptions: icePrice ? { ...CALC_DEFAULTS.ice, price: icePrice, annualKm } : null,
    }),
  };
}
