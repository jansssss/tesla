import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  APPLICATION_STATUS as S,
  applyEndInstant,
  formatApplyEnd,
  getStatusEntry,
  resolveApplicationStatus,
  resolveGroupStatus,
} from "../lib/subsidyStatus.js";
import {
  TRIM_CATALOG,
  displayRegionName,
  groupRegionsBySubsidy,
  rankRegionsBySubsidy,
  summarizeSubsidyRange,
} from "../lib/regions.js";

const kst = (s) => new Date(`${s}+09:00`);

describe("신청 상태 판정(한국 시간)", () => {
  const openWithTime = { status: "open", applyEndAt: "2026-11-30T18:00:00+09:00" };
  const openDateOnly = { status: "open", applyEndAt: "2026-11-30" };

  it("종료 시각이 있는 경우: 당일 마감 전은 접수 중, 마감 시각 이후·다음 날은 마감", () => {
    expect(resolveApplicationStatus(openWithTime, kst("2026-11-30T17:59:59"))).toBe(S.OPEN);
    expect(resolveApplicationStatus(openWithTime, kst("2026-11-30T18:00:00"))).toBe(S.CLOSED);
    expect(resolveApplicationStatus(openWithTime, kst("2026-12-01T09:00:00"))).toBe(S.CLOSED);
  });

  it("날짜만 있는 경우: 종료일 당일은 접수 중, 다음 날 0시(KST)부터 마감", () => {
    expect(resolveApplicationStatus(openDateOnly, kst("2026-11-30T23:59:59"))).toBe(S.OPEN);
    expect(resolveApplicationStatus(openDateOnly, kst("2026-12-01T00:00:00"))).toBe(S.CLOSED);
    // UTC로는 아직 11월 30일이지만 한국은 12월 1일
    expect(resolveApplicationStatus(openDateOnly, new Date("2026-11-30T15:00:00Z"))).toBe(S.CLOSED);
    expect(applyEndInstant("2026-11-30")).toBe(Date.parse("2026-11-30T15:00:00Z"));
  });

  it("현재 시각을 모르면 저장된 상태를 그대로 쓴다(정적 렌더 첫 화면)", () => {
    expect(resolveApplicationStatus(openWithTime, null)).toBe(S.OPEN);
  });

  it("데이터에 없는 지역은 추측하지 않고 확인 필요", () => {
    expect(resolveApplicationStatus(null, new Date())).toBe(S.UNKNOWN);
    expect(resolveApplicationStatus(getStatusEntry("4794"), new Date())).toBe(S.UNKNOWN);
  });

  it("서울은 공고 확인 결과 2026년 신청 마감", () => {
    const seoul = getStatusEntry("1100");
    expect(seoul.noticeUrl).toBe("https://news.seoul.go.kr/env/archives/570727");
    expect(resolveApplicationStatus(seoul, kst("2026-12-17T12:00:00"))).toBe(S.CLOSED);
    expect(formatApplyEnd(seoul.applyEndAt)).toBe("11월 30일 18:00");
  });

  it("여러 지역 상태 요약", () => {
    const data = { regions: { a: { status: "closed" }, b: { status: "closed" } } };
    expect(resolveGroupStatus(["a", "b"], null, data)).toBe(S.CLOSED);
    expect(resolveGroupStatus(["a", "x"], null, data)).toBe(S.MIXED);
    expect(resolveGroupStatus(["x", "y"], null, data)).toBe(S.UNKNOWN);
    expect(resolveGroupStatus([], null, data)).toBe(S.UNKNOWN);
  });
});

describe("전국 최대·최소 지역 자동 계산", () => {
  const row = (code, name, model, total) => ({ local_code: code, local_name: name, model, total_subsidy_manwon: total });
  const M = "Model Y Premium RWD";
  const rows = [
    row("1100", "서울특별시", M, 221),
    row("5000", "제주특별자치도", M, 287),
    row("4794", "울릉군", M, 491),
    row("4617", "나주시", M, 289),
    row("2600", "부산광역시", M, 221),
    row("9999", "한국환경공단", M, 600), // 계산기 지역 목록에 없음 → 제외
    row("4687", "영광군", M, 0), // 0원(미공고) 제외
    row("4794", "울릉군", "Model 3 RWD", 999), // 다른 트림 제외
  ];
  const regions = ["1100", "5000", "4794", "4617", "2600", "4687"].map((code) => ({ code }));

  it("최대·최소·차액을 데이터에서 계산하고 동률을 묶는다", () => {
    const ranked = rankRegionsBySubsidy(rows, regions, M);
    const s = summarizeSubsidyRange(ranked);
    expect(s.regionCount).toBe(5);
    expect(s.max.subsidyManwon).toBe(491);
    expect(s.max.regions.map((r) => r.name)).toEqual(["경북 울릉군"]);
    expect(s.min.subsidyManwon).toBe(221);
    expect(s.min.regions.map((r) => r.code).sort()).toEqual(["1100", "2600"]);
    expect(s.spreadManwon).toBe(270);
    expect(groupRegionsBySubsidy(ranked).map((g) => g.subsidyManwon)).toEqual([491, 289, 287, 221]);
  });

  it("빈 데이터는 null", () => {
    expect(summarizeSubsidyRange([])).toBeNull();
  });

  it("지역명 표시", () => {
    expect(displayRegionName("1100", "서울특별시")).toBe("서울");
    expect(displayRegionName("4882", "고성군")).toBe("경남 고성군");
    expect(displayRegionName("4882", "경남 고성군")).toBe("경남 고성군");
  });

  it("실데이터: 홈 최대 지역이 계산기 지역 목록 기준 전국 최대와 같다", async () => {
    // lib/subsidy.js는 fs로 CSV를 읽으므로 테스트에서도 같은 함수를 쓴다.
    const { loadSubsidySnapshot } = await import("../lib/subsidy.js");
    const snapshot = loadSubsidySnapshot();
    const trim = TRIM_CATALOG.find((t) => t.trimId === "my-rwd");
    const ranked = rankRegionsBySubsidy(snapshot.rows, snapshot.regions, trim.csvModel);
    const s = summarizeSubsidyRange(ranked);
    const calcMax = Math.max(
      ...snapshot.rows
        .filter((r) => r.model === trim.csvModel && snapshot.regions.some((g) => g.code === r.local_code))
        .map((r) => r.total_subsidy_manwon)
    );
    expect(s.max.subsidyManwon).toBe(calcMax);
    expect(ranked.some((r) => r.code === "9999")).toBe(false);
  });
});

describe("상태 표시가 금액 화면에 연결되어 있다", () => {
  const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
  it.each([
    "components/home/HomeHero.js",
    "components/seo/RegionHero.js",
    "components/QuoteWizard.js",
    "app/subsidy/[region]/page.js",
  ])("%s", (file) => {
    expect(src(file)).toContain("<SubsidyStatusNotice");
  });
  it("홈 문구에 특정 지역명·금액을 직접 쓰지 않는다", () => {
    const hero = src("components/home/HomeHero.js");
    // '특별·광역시·세종·제주'는 비교 범위 이름이므로 허용
    expect(hero).not.toMatch(/울릉|영광|나주|\d+만원|보조금 최대/);
  });
});
