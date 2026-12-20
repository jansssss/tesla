import { ANSWER_BREADCRUMB_LABELS, GUIDE_BREADCRUMB_LABELS } from "./answerLabels";
import { CALCULATORS } from "./calculators";
import { METRO_REGIONS } from "./regions";

// 마지막 단어가 같아도 /compare와 /calc/compare처럼 메뉴가 다를 수 있다.
const LABELS = {
  "/answers": "구매 가이드",
  "/guides": "구매 가이드",
  ...Object.fromEntries(Object.entries(ANSWER_BREADCRUMB_LABELS).map(([slug, label]) => [`/answers/${slug}`, label])),
  ...Object.fromEntries(Object.entries(GUIDE_BREADCRUMB_LABELS).map(([slug, label]) => [`/guides/${slug}`, label])),
  "/calc": "계산기",
  ...Object.fromEntries(CALCULATORS.map(({ href, shortLabel }) => [href, shortLabel])),
  "/subsidy": "보조금 계산기",
  "/subsidy/data": "전국 보조금 표",
  "/subsidy/changes": "보조금 변경 이력",
  ...Object.fromEntries(METRO_REGIONS.map(({ slug, shortName }) => [`/subsidy/${slug}`, shortName])),
  "/models": "모델",
  "/models/model-3": "Model 3",
  "/models/model-y": "Model Y",
  "/models/model-y-l": "Model Y L",
  "/compare": "비교",
  "/compare/model-3-vs-model-y": "Model 3와 Model Y 비교",
  "/compare/rwd-vs-awd": "후륜구동과 사륜구동 비교",
  "/data-sources": "데이터 출처",
  "/editorial-policy": "콘텐츠 정책",
  "/about": "사이트 소개",
  "/contact": "문의",
  "/privacy": "개인정보처리방침",
  "/terms": "이용약관",
  "/disclaimer": "면책고지",
  "/auth/reset-password": "비밀번호 재설정",
};

// 목록이 없는 분류는 글자로만 표시하고 가이드 목록은 통합된 구매 가이드로 연결한다.
const NON_LINK_PATHS = new Set(["/models", "/compare"]);

export function getBreadcrumbs(pathname) {
  const path = pathname?.replace(/\/+$/, "");
  // 홈은 정적 페이지 생성 시 /index로도 들어온다. 이름이 없는 주소는 화면에 노출하지 않는다.
  if (!path || !LABELS[path] || NON_LINK_PATHS.has(path)) return [];

  const crumbs = [{ label: "홈", href: "/" }];
  const parent = path.slice(0, path.lastIndexOf("/"));
  if (LABELS[parent]) {
    crumbs.push({
      label: LABELS[parent],
      href: parent === "/guides" ? "/answers" : parent,
      noLink: NON_LINK_PATHS.has(parent),
    });
  }
  crumbs.push({ label: LABELS[path], href: path, isLast: true });
  return crumbs;
}
