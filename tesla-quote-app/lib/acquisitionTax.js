/**
 * 전기차 취득세 계산 — 사이트 전체에서 이 함수 하나만 사용한다.
 *
 * 근거(국가법령정보센터 원문 확인 2026-12-17):
 * - 지방세법 제12조 제1항 제2호 가목: 비영업용 승용자동차 세율 1천분의 70
 * - 지방세법 시행령 제18조 제2항 제4호: 부가가치세는 사실상취득가격에 포함하지 않음
 *   → 과세표준 = 부가세 포함 차값 ÷ 1.1
 * - 지방세특례제한법 제66조 제4항: 전기자동차는 2026년 12월 31일까지
 *   취득세액 140만원 이하면 면제, 초과하면 140만원 공제
 *
 * 금액은 원 미만 버림. 정수 연산(price × 7 ÷ 110)으로 부동소수점 오차를 피한다.
 */

/** 2026년 전기차 취득세 감면 한도(원) */
export const EV_ACQ_TAX_CAP_2026 = 1400000;

/** 현행 감면 적용 종료일(지방세특례제한법 제66조 제4항) */
export const EV_ACQ_TAX_RELIEF_UNTIL = "2026-12-31";

export const ACQ_TAX_SOURCES = [
  {
    name: "국가법령정보센터 — 지방세법 시행령 제18조",
    url: "https://www.law.go.kr/법령/지방세법시행령/제18조",
    note: "부가가치세는 취득가격에 포함하지 않음(제2항 제4호)",
  },
  {
    name: "국가법령정보센터 — 지방세법 제12조",
    url: "https://www.law.go.kr/법령/지방세법/제12조",
    note: "비영업용 승용자동차 취득세율 1천분의 70",
  },
  {
    name: "국가법령정보센터 — 지방세특례제한법 제66조",
    url: "https://www.law.go.kr/법령/지방세특례제한법/제66조",
    note: "전기자동차 취득세 감면 한도 140만원(2026년 12월 31일까지)",
  },
];

/**
 * @param {number} priceInclVat 부가세 포함 차값(원)
 * @param {{ cap?: number }} [opts] 감면 한도(원). 기본값은 2026년 한도.
 * @returns {{ taxBase: number, gross: number, reduction: number, net: number }}
 *   taxBase 부가세 제외 과세표준, gross 감면 전 세액, reduction 감면액, net 실제 납부액
 */
export function calcAcquisitionTax(priceInclVat, { cap = EV_ACQ_TAX_CAP_2026 } = {}) {
  const price = Math.max(0, Math.round(Number(priceInclVat) || 0));
  const taxBase = Math.floor((price * 10) / 11);
  const gross = Math.floor((price * 7) / 110);
  const reduction = Math.min(gross, Math.max(0, cap));
  return { taxBase, gross, reduction, net: gross - reduction };
}
