/**
 * 연도별 전기차 구매 제도 설정 — "올해 등록 vs 내년 등록" 비교 계산기의 단일 원본.
 *
 * 제도가 확정·변경되면 이 파일의 값과 status만 바꾼다. 화면 문구(배지·출처 줄)는
 * status·note·checkedAt에서 자동으로 만들어진다.
 *
 * status
 *  - confirmed   확정: 현행 법령·지침으로 확인
 *  - current_law 현행법 기준: 개정이 없을 때 현행법대로 적용되는 값(예: 감면 일몰)
 *  - announced   예고: 정부안·국회 통과 보도 등, 공포·지침 확정 전
 *  - unannounced 미발표: 공식 자료 없음 — 금액을 만들어 쓰지 않는다
 *
 * 해가 바뀌면 COMPARE_YEARS를 한 해씩 올리고 다음 해 항목을 추가한다.
 */

export const POLICY_STATUS = {
  CONFIRMED: "confirmed",
  CURRENT_LAW: "current_law",
  ANNOUNCED: "announced",
  UNANNOUNCED: "unannounced",
  ASSUMED: "assumed", // 사용자가 '올해와 같다고 가정'을 켰을 때만 쓰는 화면 상태
};

export const STATUS_LABEL = {
  confirmed: "확정",
  current_law: "현행법 기준",
  announced: "예고",
  unannounced: "미발표",
  assumed: "가정",
};

/** 비교 대상 연도 — 해가 바뀌면 함께 올린다 */
export const COMPARE_YEARS = { thisYear: 2026, nextYear: 2027 };

const CHECKED = "2026-12-17";

const SRC = {
  lawAcq: "https://www.law.go.kr/법령/지방세특례제한법/제66조",
  billAcq:
    "https://pal.assembly.go.kr/napal/search/lgsltpaSearch/view.do?lgsltPaId=ARC_Z2M4X1J0Z3W1L1G7G1T3I0R6S5P1F9",
  lawExcise: "https://www.law.go.kr/법령/조세특례제한법/제109조",
  ev: "https://ev.or.kr",
};

export const POLICY_YEARS = {
  2026: {
    year: 2026,
    acqTax: [
      {
        id: "law",
        label: "현행법",
        cap: 1400000,
        status: POLICY_STATUS.CONFIRMED,
        note: "지방세특례제한법 제66조 제4항 · 2026년 12월 31일 취득분까지 감면 한도 140만원",
        checkedAt: CHECKED,
        sourceUrl: SRC.lawAcq,
      },
    ],
    nationalPriceRule: {
      fullBelow: 53000000,
      halfBelow: 85000000,
      status: POLICY_STATUS.CONFIRMED,
      note: "2026년 전기자동차 보조금 업무처리지침 · 기본가격 5,300만원 미만 100%, 8,500만원 미만 50%",
      checkedAt: CHECKED,
      sourceUrl: SRC.ev,
    },
    exciseCap: {
      value: 3000000,
      status: POLICY_STATUS.CONFIRMED,
      note: "조세특례제한법 제109조 제5항 · 2026년 12월 31일 반출분까지 감면 한도 300만원",
      checkedAt: CHECKED,
      sourceUrl: SRC.lawExcise,
    },
    subsidyAmounts: {
      status: POLICY_STATUS.CONFIRMED,
      note: "무공해차 통합누리집 지자체별 차종 보조금(저장 자료)",
      sourceUrl: SRC.ev,
    },
    extraBenefits: {
      status: POLICY_STATUS.CONFIRMED,
      note: "2026년 지침 기준 추가 지원(청년·차상위·다자녀·전환지원금)",
      sourceUrl: SRC.ev,
    },
  },
  2027: {
    year: 2027,
    acqTax: [
      {
        id: "gov",
        label: "정부 개정안",
        cap: 700000,
        status: POLICY_STATUS.ANNOUNCED,
        note: "정부 예고안 기준 · 국회 심의 중 · 감면 한도 70만원",
        checkedAt: CHECKED,
        sourceUrl: SRC.billAcq,
      },
      {
        id: "lapse",
        label: "개정안 미통과 시",
        cap: 0,
        status: POLICY_STATUS.CURRENT_LAW,
        note: "현행 감면은 2026년 12월 31일 취득분까지 · 연장되지 않으면 감면 없음",
        checkedAt: CHECKED,
        sourceUrl: SRC.lawAcq,
      },
    ],
    nationalPriceRule: {
      fullBelow: 50000000,
      halfBelow: 80000000,
      status: POLICY_STATUS.ANNOUNCED,
      note: "정부 예고 · 기본가격 5,000만원 미만 100%, 8,000만원 미만 50%, 8,000만원 이상 미지원 · 2027년 지침 미발표",
      checkedAt: CHECKED,
      sourceUrl: SRC.ev,
    },
    exciseCap: {
      value: 2000000,
      status: POLICY_STATUS.ANNOUNCED,
      note: "조세특례제한법 개정안 국회 통과 보도(2026.12.2) · 공포 전, 조문 미확인 · 감면 한도 200만원",
      checkedAt: CHECKED,
      sourceUrl: SRC.lawExcise,
    },
    subsidyAmounts: {
      status: POLICY_STATUS.UNANNOUNCED,
      note: "2027년 차종별 국비·지자체 보조금 미발표",
      sourceUrl: SRC.ev,
    },
    extraBenefits: {
      status: POLICY_STATUS.UNANNOUNCED,
      note: "2027년 추가 지원 기준 미발표",
      sourceUrl: SRC.ev,
    },
  },
};

export function getPolicyYear(year) {
  const p = POLICY_YEARS[year];
  if (!p) throw new Error(`정책 설정이 없는 연도: ${year}`);
  return p;
}

/** 출처 줄: '정부 예고안 기준 · 국회 심의 중 · 2026.12.17 확인' */
export function sourceLine(item) {
  if (!item) return "";
  const date = item.checkedAt ? `${item.checkedAt.replaceAll("-", ".")} 확인` : "";
  return [item.note, date].filter(Boolean).join(" · ");
}
