import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { AWAITING_REVIEW, HUMAN_REVIEWED } from "../lib/contentStatus.js";

const root = process.cwd();
const failures = [];

function read(relativePath) {
  return readFileSync(resolve(root, relativePath), "utf8");
}

function requireFile(relativePath) {
  if (!existsSync(resolve(root, relativePath))) {
    failures.push(`필수 페이지 또는 파일이 없습니다: ${relativePath}`);
  }
}

function requireText(relativePath, pattern, message) {
  const content = read(relativePath);
  if (!pattern.test(content)) failures.push(`${relativePath}: ${message}`);
}

const trustPages = [
  "app/about/page.js",
  "app/contact/page.js",
  "app/privacy/page.js",
  "app/terms/page.js",
  "app/disclaimer/page.js",
  "app/editorial-policy/page.js",
  "app/data-sources/page.js",
];

trustPages.forEach(requireFile);
requireFile("public/ads.txt");

requireText(
  "public/ads.txt",
  /^google\.com,\s*pub-\d+,\s*DIRECT,\s*f08c47fec0942fa0\s*$/m,
  "Google 판매자 선언이 올바르지 않습니다.",
);
requireText(
  "app/layout.js",
  /google-adsense-account["']?\s*:\s*ADSENSE_ACCOUNT/,
  "사이트 전체 AdSense 계정 메타 태그가 없습니다.",
);
requireText(
  "lib/guides.js",
  /export const GUIDES_SECTION_PUBLIC\s*=\s*true/,
  "가이드 섹션이 공개 상태가 아닙니다.",
);
requireText(
  "app/about/page.js",
  /AI 도구를 함께 씁니다[\s\S]*검수일을 적습니다/,
  "AI 사용 사실과 검수일 표시 기준이 명시되지 않았습니다.",
);
requireText(
  "app/editorial-policy/page.js",
  /검수일이 없는 글은 아직 직접 검수를 마치지 않은 글/,
  "검수일 표시 기준이 명시되지 않았습니다.",
);
requireText(
  "app/editorial-policy/page.js",
  /틀린 내용을 고치는 절차/,
  "정정 절차가 명시되지 않았습니다.",
);

// 검수일을 수정일이나 상수로 자동 채우는 코드가 다시 들어오지 않게 한다.
for (const file of ["app/guides/[slug]/page.js", "app/answers/[slug]/page.js"]) {
  requireText(file, /reviewedAt=\{getHumanReviewedAt\(path\)/, "검수일이 사람 검수 기록(HUMAN_REVIEWED)에서 오지 않습니다.");
}

const reviewedCount = Object.keys(HUMAN_REVIEWED).length;

if (failures.length) {
  console.error("AdSense 재심사 준비 점검 실패");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("AdSense 재심사 준비 점검 통과");
console.log(`- 신뢰 페이지 ${trustPages.length}개 확인`);
console.log(`- 운영자 직접 검수 ${reviewedCount}편, 검수 대기 ${AWAITING_REVIEW.length}편`);
console.log("- ads.txt 및 사이트 계정 메타 확인");
