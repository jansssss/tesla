import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REGION, man, subsidyFor } from "../lib/calcExamples.js";
import { jejuVersusSeoul, seoulResaleRows } from "../lib/regionNotes.js";

const source = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const regionPage = source("app/subsidy/[region]/page.js");

describe("지역 구매 안내 회귀 검사", () => {
  it("모든 지역 프리셋을 조건을 읽는 보조금 계산기로 보낸다", () => {
    const presets = regionPage.slice(regionPage.indexOf("const presets = ["), regionPage.indexOf("// JSON-LD BreadcrumbList"));
    const urls = [...presets.matchAll(/url: `([^`]+)`/g)].map((match) =>
      new URL(match[1].replace("${repCode}", "1100"), "https://www.paytesla.kr")
    );
    expect(urls).toHaveLength(3);
    expect(urls.map((url) => url.searchParams.get("trim"))).toEqual(["m3-rwd", "m3-lr", "my-rwd"]);
    for (const url of urls) {
      expect(url.pathname).toBe("/subsidy");
      expect(url.searchParams.get("region")).toBe("1100");
      expect(url.searchParams.get("months")).toBe("60");
      expect(url.searchParams.get("rate")).toBe("${DEFAULT_LOAN_RATE}"); // 모든 계산기가 같은 금리에서 출발한다
    }
    expect(regionPage).not.toContain("`/?");
    expect(source("components/seo/RegionDistrictSelector.js")).toContain("router.push(`/subsidy?region=${code}&model=model3&trim=m3-rwd`)");
  });

  it("자료 날짜를 지역 표와 FAQ까지 전달하고 최신이라고 단정하지 않는다", () => {
    for (const component of ["RegionHero", "RegionSubsidyTable", "RegionFAQ", "RegionDecisionGuide"]) {
      expect(regionPage).toMatch(new RegExp(`<${component}[^>]+dataDate=\\{snapshot.dataDate\\}`));
    }
    expect(regionPage).not.toContain("최신 데이터");
    expect(source("components/seo/RegionHero.js")).not.toContain("5종");
    expect(source("components/seo/RegionHero.js")).toContain("stats.statsByModel.filter((s) => s.max > 0).length");
  });

  it("홈·도구·FAQ는 현재 예산을 조회한다고 주장하지 않는다", () => {
    for (const file of ["components/home/HomeHero.js", "app/subsidy/page.js", "components/seo/RegionFAQ.js"]) {
      expect(source(file)).toContain("실시간");
      expect(source(file)).toContain("잔여 예산");
    }
    expect(source("components/seo/RegionFAQ.js")).not.toContain("REGION_CONTEXT");
  });

  it("확인 가능한 공식 출처와 왕복 탐색 경로를 유지한다", () => {
    const guide = source("components/seo/RegionDecisionGuide.js");
    expect(guide).toContain("https://news.seoul.go.kr/env/archives/570727");
    expect(guide).toContain("https://www.tesla.com/ko_KR/support/faq");
    expect(guide).toContain('href="/answers"');
    for (const file of ["components/home/HomeHero.js", "app/guides/page.js", "app/subsidy/page.js"]) {
      expect(source(file)).toContain('href="/subsidy/seoul#decision-guide"');
    }
  });
});

describe("서울·제주 고유 계산", () => {
  it("서울 밖으로 팔 때는 시비만 요율대로 돌려주고 24개월부터는 없다", () => {
    const { cars, rows } = seoulResaleRows();
    expect(rows.map((r) => r[1])).toEqual(["70%", "60%", "50%", "30%", "0%"]);
    expect(rows[0][2]).toBe(man(cars[0].subsidy.local * 0.7));
    expect(rows.at(-1).slice(2)).toEqual(["없음", "없음"]);
  });

  it("제주와 서울의 차이는 두 지역 지방비 차이와 같다", () => {
    const gap = subsidyFor("my-rwd", REGION.jeju).local - subsidyFor("my-rwd", REGION.seoul).local;
    expect(jejuVersusSeoul().rows.find((r) => r[0] === "Model Y RWD")?.[2] ?? jejuVersusSeoul().rows[3][2]).toBe(`${man(gap)} 적음`);
  });

  it("색인하는 지역에는 다른 지역과 같은 요약·문답을 넣지 않는다", () => {
    expect(regionPage).toMatch(/isIndexedRegion\(metro\) \? null : \([\s\S]*<RegionFAQ/);
  });
});
