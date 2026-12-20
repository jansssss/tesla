/**
 * 고정 페이지의 색인 여부를 한 곳에서 정한다.
 * 페이지의 robots 메타와 사이트맵이 모두 이 목록을 읽으므로 둘이 어긋나지 않는다.
 *
 * 글(가이드·답변)은 contentStatus.js, 지역 페이지는 regions.js의 INDEXED_REGION_SLUGS가 맡는다.
 */
export const SITE_URL = "https://www.paytesla.kr";

/** 메뉴·푸터에서는 계속 쓰지만 검색에는 내보내지 않는 페이지 */
export const NOINDEX_PAGES = new Set([
  // 비용·구매 판단은 월 실제 부담, 총소유비용, 모델 비교 계산기를 우선한다
  "/calc/charger-install",
  "/calc/maintenance",
  "/calc/ev-purchase-readiness",
  "/compare/rwd-vs-awd",
  // 글 목록은 /answers 하나로 합쳤다
  "/guides",
  // 안내·약관
  "/contact",
  "/data-sources",
  "/editorial-policy",
  "/disclaimer",
  "/privacy",
  "/terms",
]);

export const isIndexablePage = (path) => !NOINDEX_PAGES.has(path);

/** 페이지 metadata에 펼쳐 넣는다: export const metadata = { title, ...pageIndexing("/terms") } */
export function pageIndexing(path) {
  return {
    alternates: { canonical: `${SITE_URL}${path}` },
    ...(isIndexablePage(path) ? {} : { robots: { index: false, follow: true } }),
  };
}
