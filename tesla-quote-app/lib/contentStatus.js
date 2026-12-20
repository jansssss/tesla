/**
 * 가이드·답변의 공개 상태를 한 곳에서 관리한다.
 *
 *   HUMAN_REVIEWED   운영자가 직접 읽고 출처·수치를 대조한 글. 이 글에만 검수일을 표시한다.
 *   AWAITING_REVIEW  이 기준을 도입하기 전부터 공개 중이던 글. 색인은 유지하되 검수일은 표시하지 않는다.
 *                    검수를 마치면 HUMAN_REVIEWED로 옮긴다. 새 글을 여기에 추가하지 않는다.
 *   RETIRED_CONTENT  내린 글. URL은 열리지만 noindex이고 사이트맵·목록·내부 링크에서 빠진다.
 *
 * 어느 목록에도 없는 글은 초안으로 보고 공개하지 않는다(404).
 */

/**
 * 경로 → 운영자가 직접 검수한 날짜(YYYY-MM-DD).
 * 자동화 스크립트나 일괄 수정으로 채우지 않는다.
 * 예) "/answers/tesla-car-tax": "2027-01-05"
 * @type {Record<string, string>}
 */
export const HUMAN_REVIEWED = {};

export const AWAITING_REVIEW = [
  "/guides/tesla-purchase-process-for-beginners",
  "/guides/tesla-affordability-salary-guide",
  "/guides/fsd-korea-status-2026",
  "/guides/new-vs-used-tesla-2026",
  "/guides/tesla-subsidy-apply-guide",
  "/guides/subsidy-vs-tax-deduction",
  "/answers/tesla-car-tax",
  "/answers/tesla-without-home-charger",
  "/answers/tesla-seoul-to-busan",
  "/answers/tesla-insurance-cost",
  "/answers/model-y-worth-buying",
  "/answers/tesla-tire-replacement",
  "/answers/tesla-battery-degradation",
  "/answers/tesla-lfp-vs-ncm",
  "/answers/tesla-battery-warranty",
  "/answers/tesla-repair-cost",
  "/answers/tesla-maintenance-items",
  "/answers/used-model-y-checklist",
];

/**
 * 내린 글. to는 같은 질문에 답하는 페이지로, 글 상단 안내에서 연결한다.
 * 글을 실제로 지울 때 이 주소로 301 리다이렉트한다. to가 null이면 대신할 페이지가 없다.
 */
export const RETIRED_CONTENT = [
  { path: "/guides/fsd-subscription-vs-purchase", to: "/guides/fsd-korea-status-2026" },
  { path: "/guides/tesla-hw3-vs-hw4-buying-guide", to: "/guides/fsd-korea-status-2026" },
  { path: "/answers/tesla-fsd-korea", to: "/guides/fsd-korea-status-2026" },

  { path: "/guides/apartment-charging-checklist", to: "/answers/tesla-without-home-charger" },
  { path: "/guides/home-charger-guide", to: "/answers/tesla-without-home-charger" },

  { path: "/guides/subsidy-budget-timing-strategy", to: "/guides/tesla-subsidy-apply-guide" },
  { path: "/guides/how-to-read-local-subsidy-notice", to: "/guides/tesla-subsidy-apply-guide" },
  { path: "/guides/subsidy-remaining-check", to: "/guides/tesla-subsidy-apply-guide" },
  { path: "/guides/subsidy-refund-ownership-period-guide", to: "/guides/tesla-subsidy-apply-guide" },
  { path: "/guides/tesla-subsidy-required-docs", to: "/guides/tesla-subsidy-apply-guide" },

  { path: "/guides/tesla-buying-mistakes-checklist", to: "/guides/tesla-purchase-process-for-beginners" },
  { path: "/guides/tesla-contract-cancel", to: "/guides/tesla-purchase-process-for-beginners" },

  { path: "/guides/ev-battery-warranty-insurance-guide", to: "/answers/tesla-battery-warranty" },
  { path: "/guides/tesla-insurance-guide", to: "/answers/tesla-insurance-cost" },
  { path: "/guides/used-tesla-price-2026", to: "/guides/new-vs-used-tesla-2026" },

  { path: "/guides/tesla-supercharger-charging-guide", to: "/calc/charging-time" },
  { path: "/answers/tesla-fast-charging-ccs", to: "/calc/charging-time" },
  { path: "/guides/ev-public-charger-network", to: "/calc/charging" },
  { path: "/answers/ev-charging-card", to: "/calc/charging" },
  { path: "/answers/tesla-phantom-drain", to: "/calc/charging" },

  { path: "/guides/ev-lease-installment-cash", to: "/calc/monthly-real-cost" },
  { path: "/guides/ev-auto-loan-guide-2026", to: "/calc/monthly-real-cost" },
  { path: "/guides/tesla-monthly-payment-guide", to: "/calc/monthly-real-cost" },
  { path: "/guides/tesla-3year-cost", to: "/calc/tco" },
  { path: "/guides/tesla-ev-maintenance-cost", to: "/calc/maintenance" },

  { path: "/guides/model-y-trim-2026", to: "/models/model-y" },
  { path: "/guides/tesla-vs-ioniq5-ev6-2026", to: "/models/model-y" },
  { path: "/guides/model3-trim-comparison", to: "/models/model-3" },

  { path: "/answers/model-y-vs-ioniq5", to: "/answers/model-y-worth-buying" },
  { path: "/answers/model-y-vs-ev6", to: "/answers/model-y-worth-buying" },
  { path: "/answers/tesla-winter-range", to: "/answers/tesla-seoul-to-busan" },
  { path: "/answers/model-y-real-range", to: "/answers/tesla-seoul-to-busan" },
  { path: "/answers/tesla-charge-80-or-100", to: "/answers/tesla-lfp-vs-ncm" },

  { path: "/answers/ev-fire-underground-parking", to: null },
];

const RETIRED_BY_PATH = new Map(RETIRED_CONTENT.map((item) => [item.path, item]));
const AWAITING_SET = new Set(AWAITING_REVIEW);

/** 운영자가 직접 검수한 날짜. 검수하지 않은 글이면 null. */
export function getHumanReviewedAt(path) {
  return HUMAN_REVIEWED[path] ?? null;
}

/** 내린 글인지 */
export function isRetired(path) {
  return RETIRED_BY_PATH.has(path);
}

/** 내린 글을 대신하는 페이지 경로. 없으면 null. */
export function getRetiredTarget(path) {
  return RETIRED_BY_PATH.get(path)?.to ?? null;
}

/** 색인·목록·사이트맵·내부 링크에 노출하는 글인지 */
export function isListed(path) {
  if (isRetired(path)) return false;
  return getHumanReviewedAt(path) !== null || AWAITING_SET.has(path);
}

/** 페이지를 생성하는 글인지. 내린 글은 noindex로 열리고, 초안은 열리지 않는다. */
export function isServed(path) {
  return isListed(path) || isRetired(path);
}
