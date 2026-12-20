import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  AWAITING_REVIEW,
  HUMAN_REVIEWED,
  RETIRED_CONTENT,
  getHumanReviewedAt,
  isListed,
  isRetired,
  isServed,
} from "../lib/contentStatus.js";
import { ANSWERS, getAnswer, getAnswerSlugs, getNextStop, getServedAnswerSlugs } from "../lib/answers/index.js";
import { getAllGuides, getAllStaticGuides, getGuideBySlug } from "../lib/guides.js";
import { MERGED_REDIRECTS, MERGED_SLUGS } from "../lib/mergedGuides.js";
import { METRO_LINKS, METRO_REGIONS, isIndexedRegion, regionHref } from "../lib/regions.js";

const ROOT = process.cwd();
const retiredPaths = RETIRED_CONTENT.map((item) => item.path);
const servedPaths = new Set([
  ...getAllStaticGuides().map((g) => `/guides/${g.slug}`),
  ...getServedAnswerSlugs().map((slug) => `/answers/${slug}`),
]);

function sourceFiles(dir) {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) return sourceFiles(rel);
    return rel.endsWith(".js") ? [rel] : [];
  });
}

describe("글 공개 상태", () => {
  it("한 글은 한 상태에만 있고 실제 글을 가리킨다", () => {
    const all = [...AWAITING_REVIEW, ...Object.keys(HUMAN_REVIEWED), ...retiredPaths];
    expect(new Set(all).size).toBe(all.length);
    expect([...servedPaths].sort()).toEqual([...all].sort());
  });

  it("목록에 없는 글은 공개하지 않는다", () => {
    expect(isListed("/guides/20270101-auto-generated")).toBe(false);
    expect(isServed("/guides/20270101-auto-generated")).toBe(false);
    expect(getGuideBySlug("20270101-auto-generated")).toBeUndefined();
    // 통합된 글은 원문이 남아 있어도 페이지를 만들지 않는다
    for (const slug of MERGED_SLUGS) expect(getGuideBySlug(slug), slug).toBeUndefined();
  });

  it("검수 대기 목록은 늘어나지 않는다 — 새 글은 검수한 뒤 HUMAN_REVIEWED로만 공개한다", () => {
    // 정리 전에 이미 발행한 글 20편만 예외로 둔다.
    expect(AWAITING_REVIEW.length).toBeLessThanOrEqual(20);
    for (const path of AWAITING_REVIEW) {
      expect(isListed(path), path).toBe(true);
    }
  });

  it("검수일은 사람이 적은 날짜만 쓴다", () => {
    for (const path of AWAITING_REVIEW) expect(getHumanReviewedAt(path), path).toBeNull();
    for (const [path, date] of Object.entries(HUMAN_REVIEWED)) {
      expect(date, path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(date).getTime(), path).toBeLessThanOrEqual(Date.now());
    }
  });

  it("발행일이 수정일보다 늦지 않다", () => {
    for (const g of getAllStaticGuides()) expect(g.publishedAt <= g.updatedAt, g.slug).toBe(true);
  });
});

describe("내린 글", () => {
  it("목록·허브·여정에서 빠지고 URL은 열린다", () => {
    expect(getAllGuides().some((g) => isRetired(`/guides/${g.slug}`))).toBe(false);
    expect(ANSWERS.some((a) => isRetired(`/answers/${a.slug}`))).toBe(false);
    for (const path of retiredPaths) {
      const [, type, slug] = path.split("/");
      expect(type === "guides" ? getGuideBySlug(slug) : getAnswer(slug), path).toBeTruthy();
      if (type === "answers") expect(getNextStop(slug), path).toBeNull();
    }
  });

  it("안내하는 대상 페이지는 내린 글이 아니다", () => {
    for (const { path, to } of RETIRED_CONTENT) {
      if (!to) continue;
      const ok = /^\/(guides|answers)\//.test(to) ? isListed(to) : /^\/(calc|models)\//.test(to);
      expect(ok, `${path} → ${to}`).toBe(true);
    }
  });

  it("리다이렉트는 내린 글이나 다른 리다이렉트를 거치지 않는다", () => {
    for (const { from, to } of MERGED_REDIRECTS) {
      expect(isRetired(to), `${from} → ${to}`).toBe(false);
      expect(MERGED_SLUGS.has(to.replace("/guides/", "")), `${from} → ${to}`).toBe(false);
    }
  });

  it("코드에 내린 글이나 통합된 글로 가는 링크가 없다", () => {
    const blocked = [...retiredPaths, ...[...MERGED_SLUGS].map((slug) => `/guides/${slug}`)];
    for (const file of [...sourceFiles("app"), ...sourceFiles("components"), ...sourceFiles("lib")]) {
      if (file === "lib/contentStatus.js") continue;
      const text = readFileSync(join(ROOT, file), "utf8");
      for (const path of blocked) {
        expect(new RegExp(`${path}(?![\\w-])`).test(text), `${file} → ${path}`).toBe(false);
      }
    }
  });

  it("공개 가이드의 관련 글은 공개 중인 글만 가리킨다", () => {
    const listed = new Set([...getAllGuides().map((g) => g.slug), ...getAnswerSlugs()]);
    for (const g of getAllGuides()) {
      for (const slug of [...g.relatedSlugs, ...g.answerSlugs]) expect(listed.has(slug), `${g.slug} → ${slug}`).toBe(true);
    }
  });
});

describe("지역 페이지 색인", () => {
  it("고유한 내용이 있는 서울·제주만 색인한다", () => {
    expect(METRO_REGIONS.filter(isIndexedRegion).map((r) => r.slug)).toEqual(["seoul", "jeju"]);
  });

  it("색인하지 않는 광역시는 그 지역을 고른 계산기로 연결한다", () => {
    const busan = METRO_REGIONS.find((r) => r.slug === "busan");
    expect(regionHref(busan)).toBe("/subsidy?region=2600");
    expect(METRO_LINKS.filter((r) => r.href.startsWith("/subsidy/")).map((r) => r.slug)).toEqual(["seoul", "jeju"]);
    expect(METRO_LINKS.every((r) => !r.href.includes("null"))).toBe(true);
  });
});
