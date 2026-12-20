/**
 * 중복/통합 대상 가이드의 301 리다이렉트 정의.
 *
 * 설계 원칙(되돌리기 쉬움):
 * - 원본 글 콘텐츠는 guides.js에 그대로 둔다(삭제하지 않음).
 * - URL만 canonical 글로 301 리다이렉트하고, 목록/사이트맵에서만 숨긴다.
 * - 통합을 취소하려면 아래 배열에서 해당 항목만 지우면 원상복구된다.
 *
 * from은 가이드 slug, to는 도착 페이지의 전체 경로다.
 * to에는 색인되는 페이지만 적는다. 내린 글(contentStatus.js)이나 다른 리다이렉트를 거치지 않게 한다.
 */
export const MERGED_REDIRECTS = [
  // FSD·하드웨어
  { from: "fsd-real-world-korea-roads", to: "/guides/fsd-korea-status-2026" },
  { from: "autopilot-fsd-option-guide", to: "/guides/fsd-korea-status-2026" },
  { from: "fsd-transfer-cancel-guide", to: "/guides/fsd-korea-status-2026" },

  // 보조금·세금 — 특정 지역·시점·자격별 얇은 글을 절차형 대표 글로 통합
  { from: "seoul-vs-naju-ev-subsidy-2026", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "model3-vs-modely-subsidy-threshold-2026", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "ev-tax-benefits-running-cost-guide", to: "/guides/subsidy-vs-tax-deduction" },
  { from: "youth-low-income-extra-benefit-guide", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "individual-vs-corporate-ev-purchase-guide", to: "/guides/subsidy-vs-tax-deduction" },
  { from: "moving-region-subsidy-strategy", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "family-name-vs-own-name-subsidy", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "july-subsidy-change-2026", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "regional-subsidy-top5-2026", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "ev-subsidy-apply-guide", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "ev-scrap-support-2026", to: "/guides/tesla-subsidy-apply-guide" },
  { from: "tesla-corporate-purchase-guide", to: "/guides/tesla-subsidy-apply-guide" },

  // 모델·구매·금융
  { from: "down-payment-loan-scenario-guide", to: "/calc/monthly-real-cost" },
  { from: "used-tesla-vs-new-tesla-guide", to: "/guides/new-vs-used-tesla-2026" },
  { from: "model-y-rwd-vs-lr-real-comparison", to: "/models/model-y" },
  { from: "tesla-price-history-buying-timing", to: "/guides/tesla-purchase-process-for-beginners" },
  { from: "new-model3-2026", to: "/models/model-3" },
  { from: "model-y-facelift-2026", to: "/models/model-y" },
  { from: "tesla-buy-now-or-wait-2026", to: "/guides/tesla-purchase-process-for-beginners" },
  { from: "tesla-regret-prevention-guide", to: "/guides/tesla-purchase-process-for-beginners" },
  { from: "tesla-calculator-how-to-use", to: "/calc/monthly-real-cost" },

  // 충전·보유 — 경험담형 글은 검증 가능한 조건형 대표 글로 통합
  { from: "apartment-tesla-charging-reality", to: "/answers/tesla-without-home-charger" },
  { from: "tesla-long-distance-driving-experience", to: "/calc/charging-time" },
  { from: "tesla-daily-life-changes", to: "/calc/monthly-real-cost" },
];

/** 리다이렉트로 숨겨질 원본 slug 집합 */
export const MERGED_SLUGS = new Set(MERGED_REDIRECTS.map((r) => r.from));

/** 통합된(리다이렉트) 글인지 여부 */
export function isMergedSlug(slug) {
  return MERGED_SLUGS.has(slug);
}
