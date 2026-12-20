import { describe, expect, it } from "vitest";
import { getBreadcrumbs } from "../lib/breadcrumbs.js";
import { CALCULATORS } from "../lib/calculators.js";
import { AWAITING_REVIEW, HUMAN_REVIEWED, RETIRED_CONTENT } from "../lib/contentStatus.js";
import { METRO_REGIONS } from "../lib/regions.js";

function labels(path) {
  return getBreadcrumbs(path).map((crumb) => crumb.label);
}

describe("현재 위치 표시", () => {
  it("홈과 내부 주소에 경로를 표시하지 않는다", () => {
    for (const path of [null, "/", "/index", "/index/", "/index.html", "/_not-found", "/admin"]) {
      expect(getBreadcrumbs(path), path).toEqual([]);
    }
  });

  it("홈에서 보조금 계산기로 이동한 뒤 돌아와도 경로가 남지 않는다", () => {
    expect(["/index", "/", "/subsidy", "/"].map(labels)).toEqual([[], [], ["홈", "보조금 계산기"], []]);
    expect(labels("/subsidy/")).toEqual(["홈", "보조금 계산기"]);
  });

  it("이름이 없는 페이지는 주소를 메뉴 이름으로 쓰지 않는다", () => {
    for (const path of ["/missing", "/guides/unknown-article", "/subsidy/index", "/calc/seoul"]) {
      expect(labels(path), path).toEqual([]);
    }
    expect(labels("/auth/reset-password")).toEqual(["홈", "비밀번호 재설정"]);
  });

  it("모든 지역에 한글 이름을 쓴다", () => {
    for (const { slug, shortName } of METRO_REGIONS) {
      expect(labels(`/subsidy/${slug}`)).toEqual(["홈", "보조금 계산기", shortName]);
    }
  });

  it("계산기 이름과 비교 메뉴를 구분하고 없는 목록으로 연결하지 않는다", () => {
    for (const { href, shortLabel } of CALCULATORS) {
      if (href.startsWith("/calc/")) expect(labels(href)).toEqual(["홈", "계산기", shortLabel]);
    }
    expect(getBreadcrumbs("/compare/rwd-vs-awd")[1]).toMatchObject({ label: "비교", noLink: true });
    expect(getBreadcrumbs("/models/model-y")[1]).toMatchObject({ label: "모델", noLink: true });
  });

  it("기존 글까지 모두 짧은 제목을 쓰고 구매 가이드 목록으로 연결한다", () => {
    const paths = [...Object.keys(HUMAN_REVIEWED), ...AWAITING_REVIEW, ...RETIRED_CONTENT.map(({ path }) => path)];
    for (const path of paths) {
      const crumbs = getBreadcrumbs(path);
      expect(crumbs, path).toHaveLength(3);
      expect(crumbs[0]).toEqual({ label: "홈", href: "/" });
      expect(crumbs[1]).toMatchObject({ label: "구매 가이드", href: "/answers" });
      expect(crumbs[2].label, path).toMatch(/[가-힣]/);
    }
  });
});
