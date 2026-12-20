import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { MERGED_REDIRECTS } from "../lib/mergedGuides.js";
import { CALCULATORS } from "../lib/calculators.js";
import { AWAITING_REVIEW, HUMAN_REVIEWED, RETIRED_CONTENT } from "../lib/contentStatus.js";
import { NOINDEX_PAGES, SITE_URL, pageIndexing } from "../lib/indexing.js";

vi.mock("@/lib/supabase-server", () => ({ fetchAllGuidesMeta: async () => [] }));

const { default: sitemap } = await import("../app/sitemap.js");

describe("색인 페이지", () => {
  it("사이트맵은 40개 이하이고 중복과 noindex 페이지가 없다", async () => {
    const paths = (await sitemap()).map((e) => e.url.replace(SITE_URL, "") || "/");
    expect(paths.length).toBeLessThanOrEqual(40);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.filter((p) => NOINDEX_PAGES.has(p))).toEqual([]);
  });

  it("noindex 목록의 페이지는 모두 pageIndexing으로 robots를 넣는다", () => {
    for (const path of NOINDEX_PAGES) {
      expect(pageIndexing(path).robots).toEqual({ index: false, follow: true });
      const source = readFileSync(`app${path}/page.js`, "utf8");
      expect(source, path).toMatch(new RegExp(`pageIndexing\\(["']${path}["']\\)`));
    }
  });

  it("공개 글과 색인 대상 계산기를 빠짐없이 싣고 내린 글을 제외한다", async () => {
    const paths = (await sitemap()).map(({ url }) => new URL(url).pathname);
    const articles = paths.filter((p) => /^\/(answers|guides)\//.test(p));
    expect(articles.sort()).toEqual([...AWAITING_REVIEW, ...Object.keys(HUMAN_REVIEWED)].sort());
    for (const { path } of RETIRED_CONTENT) expect(paths).not.toContain(path);
    for (const { href } of CALCULATORS) expect(paths.includes(href), href).toBe(!NOINDEX_PAGES.has(href));
    for (const path of ["/answers/tesla-fast-charging-ccs", "/answers/tesla-fsd-korea", "/calc/compare"]) {
      expect(paths).toContain(path);
    }
  });

  it("통합한 글은 사이트맵에 있는 페이지로 바로 연결한다", async () => {
    const paths = (await sitemap()).map(({ url }) => new URL(url).pathname);
    for (const { from, to } of MERGED_REDIRECTS) {
      expect(paths, from).toContain(to);
      expect(paths).not.toContain("/guides/" + from);
    }
  });

  it("계산기 링크는 홈이 아니라 /subsidy로 간다", () => {
    for (const p of ["models/model-3", "models/model-y", "models/model-y-l", "compare/model-3-vs-model-y", "compare/rwd-vs-awd"]) {
      expect(readFileSync(`app/${p}/page.js`, "utf8"), p).not.toContain("/?model=");
    }
  });
});

describe("계산기 아이콘", () => {
  it("모든 계산기에 아이콘이 있다", () => {
    const source = readFileSync("components/calc/CalcIcon.js", "utf8");
    for (const c of CALCULATORS) expect(source, c.href).toContain(`"${c.href}": (`);
  });
});

describe("글꼴", () => {
  it("구글 글꼴 서버를 직접 부르지 않고, 모바일 글꼴 목록에 웹 글꼴 이름을 넣지 않는다", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).not.toContain("fonts.googleapis.com");
    const mobile = css.match(/--font-body:([^;]+);/)[1];
    expect(mobile).not.toMatch(/Noto Sans KR|font-noto/);
  });
});
