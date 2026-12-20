/**
 * 답변 페이지 slug → 브레드크럼용 짧은 라벨.
 *
 * Breadcrumb는 클라이언트 컴포넌트라서 lib/answers(본문 전체)를 가져오면
 * 본문 텍스트가 통째로 클라이언트 번들에 실린다. 그래서 라벨만 따로 둔다.
 *
 * 누락 방지: __tests__/answers.test.js 가 모든 slug에 라벨이 있는지 검증한다.
 */
export const ANSWER_BREADCRUMB_LABELS = {
  "model-y-worth-buying": "모델 Y 사도 될까",
  "model-y-vs-ioniq5": "모델Y vs 아이오닉5",
  "model-y-vs-ev6": "모델Y vs EV6",
  "tesla-insurance-cost": "보험료",
  "tesla-car-tax": "자동차세·취득세",
  "tesla-without-home-charger": "집에서 충전할 수 없다면",
  "tesla-fast-charging-ccs": "급속충전·어댑터",
  "ev-charging-card": "충전카드",
  "model-y-real-range": "실제 주행거리",
  "tesla-winter-range": "겨울 주행거리",
  "tesla-seoul-to-busan": "서울–부산 장거리",
  "tesla-lfp-vs-ncm": "LFP·NCM 배터리 비교",
  "tesla-charge-80-or-100": "80% vs 100% 충전",
  "tesla-battery-degradation": "배터리 수명·열화",
  "tesla-battery-warranty": "배터리 보증",
  "tesla-phantom-drain": "주차 중 배터리 소모",
  "tesla-maintenance-items": "정비·소모품",
  "tesla-tire-replacement": "타이어 교체",
  "tesla-repair-cost": "수리비",
  "ev-fire-underground-parking": "화재·지하주차장",
  "used-model-y-checklist": "중고 모델Y 체크",
  "tesla-fsd-korea": "국내 FSD 이용",
};

/** 기존 주소로 읽을 수 있는 글을 포함한 가이드 slug → 브레드크럼용 짧은 라벨 */
export const GUIDE_BREADCRUMB_LABELS = {
  "tesla-purchase-process-for-beginners": "구매 순서",
  "tesla-affordability-salary-guide": "연봉과 구매 예산",
  "fsd-korea-status-2026": "FSD 국내 상황",
  "new-vs-used-tesla-2026": "신차와 중고",
  "tesla-subsidy-apply-guide": "보조금 신청 순서",
  "subsidy-vs-tax-deduction": "보조금과 세금 감면",
  "fsd-subscription-vs-purchase": "FSD 구독과 구매",
  "tesla-hw3-vs-hw4-buying-guide": "HW3와 HW4 비교",
  "apartment-charging-checklist": "아파트 충전 환경",
  "home-charger-guide": "집에서 충전하기",
  "subsidy-budget-timing-strategy": "보조금 신청 시기",
  "how-to-read-local-subsidy-notice": "지자체 보조금 공고 읽기",
  "subsidy-remaining-check": "남은 보조금 확인",
  "subsidy-refund-ownership-period-guide": "보조금 반환과 의무 보유 기간",
  "tesla-subsidy-required-docs": "보조금 신청 서류",
  "tesla-buying-mistakes-checklist": "구매 전 확인할 점",
  "tesla-contract-cancel": "계약 취소",
  "ev-battery-warranty-insurance-guide": "배터리 보증과 보험",
  "tesla-insurance-guide": "자동차 보험",
  "used-tesla-price-2026": "중고 테슬라 시세",
  "tesla-supercharger-charging-guide": "슈퍼차저 이용 방법",
  "ev-public-charger-network": "공용 충전소",
  "ev-lease-installment-cash": "리스·할부·현금 비교",
  "ev-auto-loan-guide-2026": "자동차 대출",
  "tesla-monthly-payment-guide": "월 납입금",
  "tesla-3year-cost": "3년 보유 비용",
  "tesla-ev-maintenance-cost": "유지비",
  "model-y-trim-2026": "모델 Y 트림 비교",
  "tesla-vs-ioniq5-ev6-2026": "테슬라·아이오닉 5·EV6 비교",
  "model3-trim-comparison": "모델 3 트림 비교",
};
