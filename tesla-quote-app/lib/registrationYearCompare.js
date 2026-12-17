/**
 * "올해 등록 vs 내년 등록" 비교 계산 — 순수 함수.
 *
 * 원칙
 * - 금액은 lib/policyYears.js의 값과 상태에서만 나온다. 미발표 항목은 null로 두고 화면이 '미발표'를 표시한다.
 * - 내년 보조금은 기본적으로 미발표(null). assumeSameSubsidy가 true일 때만 올해 금액에
 *   내년 국비 지급 비율(예고안)을 반영한 '가정' 값을 만든다.
 * - 개별소비세 감면 한도 변화는 금액으로 계산하지 않는다(차값 변동 가능성 안내만).
 * - 취득세는 lib/acquisitionTax.js 공통 함수를 쓴다.
 */
import { calcAcquisitionTax } from "./acquisitionTax.js";
import { calcConversionSubsidyWon, MULTI_CHILD_BENEFIT_MAP } from "./quoteCalculations.js";
import { POLICY_STATUS, getPolicyYear } from "./policyYears.js";

/** 기본가격으로 국비 지급 비율(1, 0.5, 0)을 구한다 */
export function nationalSubsidyRatio(basePrice, rule) {
  if (basePrice < rule.fullBelow) return 1;
  if (basePrice < rule.halfBelow) return 0.5;
  return 0;
}

/** 추가 혜택(원) — /subsidy 계산기와 같은 규칙 */
export function calcExtraBenefitWon(nationalManwon, extras = {}) {
  const nationalWon = (Number(nationalManwon) || 0) * 10000;
  const youth = extras.youth ? Math.round(nationalWon * 0.2) : 0;
  const lowIncome = extras.lowIncome ? Math.round(nationalWon * 0.2) : 0;
  const conversion = extras.conversion ? calcConversionSubsidyWon(nationalManwon) : 0;
  const multiChild = MULTI_CHILD_BENEFIT_MAP[extras.multiChild] || 0;
  return youth + lowIncome + conversion + multiChild;
}

function hasExtras(extras = {}) {
  return Boolean(extras.youth || extras.lowIncome || extras.conversion || MULTI_CHILD_BENEFIT_MAP[extras.multiChild]);
}

/**
 * @param {object} p
 * @param {number} p.basePrice 기본 차값(원, 부가세 포함)
 * @param {{national_subsidy_manwon:number, local_subsidy_manwon:number, total_subsidy_manwon:number}} p.subsidy 올해 지역·트림 보조금(만원)
 * @param {object} [p.extras] { youth, lowIncome, conversion, multiChild }
 * @param {boolean} [p.assumeSameSubsidy=false] 내년 보조금을 올해와 같다고 가정
 * @param {number} p.thisYear
 * @param {number} p.nextYear
 */
export function compareRegistrationYears({
  basePrice,
  subsidy,
  extras = {},
  assumeSameSubsidy = false,
  thisYear,
  nextYear,
}) {
  const pThis = getPolicyYear(thisYear);
  const pNext = getPolicyYear(nextYear);
  const extrasOn = hasExtras(extras);

  const ratioThis = nationalSubsidyRatio(basePrice, pThis.nationalPriceRule);
  const ratioNext = nationalSubsidyRatio(basePrice, pNext.nationalPriceRule);

  // ── 올해 ─────────────────────────────────────────────
  const nationalThis = Number(subsidy?.national_subsidy_manwon) || 0;
  const subsidyThisWon = (Number(subsidy?.total_subsidy_manwon) || 0) * 10000;
  const extraThisWon = extrasOn ? calcExtraBenefitWon(nationalThis, extras) : 0;
  const netThis = Math.max(basePrice - subsidyThisWon - extraThisWon, 0);
  const acqThis = pThis.acqTax.map((s) => ({ ...s, tax: calcAcquisitionTax(basePrice, { cap: s.cap }).net }));

  // ── 내년 ─────────────────────────────────────────────
  // 국비 지급 비율 변화만 반영(지방비도 같은 비율로 움직인다고 본다). 올해 비율이 0이면 0.
  const factor = ratioThis > 0 ? ratioNext / ratioThis : 0;
  const subsidyNextWon = assumeSameSubsidy ? Math.round(subsidyThisWon * factor) : null;
  const extraNextWon = !extrasOn
    ? 0
    : assumeSameSubsidy
      ? calcExtraBenefitWon(nationalThis * factor, extras)
      : null;
  const netNext =
    subsidyNextWon === null || extraNextWon === null
      ? null
      : Math.max(basePrice - subsidyNextWon - extraNextWon, 0);
  const acqNext = pNext.acqTax.map((s) => ({ ...s, tax: calcAcquisitionTax(basePrice, { cap: s.cap }).net }));

  const subsidyNextStatus = assumeSameSubsidy ? POLICY_STATUS.ASSUMED : pNext.subsidyAmounts.status;
  const extraNextStatus = !extrasOn ? null : assumeSameSubsidy ? POLICY_STATUS.ASSUMED : pNext.extraBenefits.status;

  // 올해 취득세는 시나리오가 하나라고 가정(현행법). 내년 시나리오마다 차이를 낸다.
  const acqThisTax = acqThis[0].tax;
  const totalThis = netThis + acqThisTax;

  const scenarios = acqNext.map((s) => ({
    id: s.id,
    label: s.label,
    status: s.status,
    acqTaxDiff: s.tax - acqThisTax,
    total: netNext === null ? null : netNext + s.tax,
    totalDiff: netNext === null ? null : netNext + s.tax - totalThis,
  }));

  return {
    basePrice,
    priceNearThreshold: priceThresholdWarning(basePrice, pNext.nationalPriceRule),
    thisYear: {
      year: thisYear,
      policy: pThis,
      nationalRatio: ratioThis,
      subsidyWon: subsidyThisWon,
      subsidyStatus: pThis.subsidyAmounts.status,
      extraWon: extrasOn ? extraThisWon : 0,
      extraStatus: extrasOn ? pThis.extraBenefits.status : null,
      netPrice: netThis,
      acqTax: acqThis,
      total: totalThis,
    },
    nextYear: {
      year: nextYear,
      policy: pNext,
      nationalRatio: ratioNext,
      subsidyWon: subsidyNextWon,
      subsidyStatus: subsidyNextStatus,
      extraWon: extraNextWon,
      extraStatus: extraNextStatus,
      netPrice: netNext,
      acqTax: acqNext,
    },
    scenarios,
  };
}

/** 내년 국비 기준선 바로 아래(100만원 이내)면 가격 인상에 민감하다는 경고 */
export function priceThresholdWarning(basePrice, rule, marginWon = 1000000) {
  for (const limit of [rule.fullBelow, rule.halfBelow]) {
    if (basePrice < limit && limit - basePrice <= marginWon) {
      return { limit, gap: limit - basePrice };
    }
  }
  return null;
}
