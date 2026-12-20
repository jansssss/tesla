import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isMissingColumnError, publicationFields, todayInSeoul } from "../lib/guidePublishing.js";

describe("검수 표시와 공개 상태", () => {
  it("검수했다고 표시한 글만 공개 상태로 저장한다", () => {
    expect(publicationFields(true, "2027-01-05")).toEqual({ status: "published", reviewed: true, reviewed_at: "2027-01-05" });
    for (const value of [false, undefined, null, "true", 1]) {
      expect(publicationFields(value, "2027-01-05")).toEqual({ status: "draft", reviewed: false, reviewed_at: null });
    }
  });

  it("날짜는 한국 시각으로 적는다", () => {
    expect(todayInSeoul(new Date("2026-12-31T15:30:00Z"))).toBe("2027-01-01");
  });

  it("컬럼이 없는 오류를 구분한다", () => {
    expect(isMissingColumnError({ code: "PGRST204" })).toBe(true);
    expect(isMissingColumnError({ message: "Could not find the 'reviewed' column of 'guides'" })).toBe(true);
    expect(isMissingColumnError({ code: "23505" })).toBe(false);
    expect(isMissingColumnError(null)).toBe(false);
  });
});

describe("공개 조회", () => {
  let api;
  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv("SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("SUPABASE_ANON_KEY", "anon");
    api = await import("../lib/supabase-server.js");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("모든 조회에 공개·검수 조건을 붙인다", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => [] }));
    vi.stubGlobal("fetch", fetchMock);
    await api.fetchAllGuidesMeta();
    await api.fetchAllGuidesForList();
    await api.fetchRecentGuides();
    expect(await api.fetchGuideBySlug("draft")).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(4);
    for (const [url] of fetchMock.mock.calls) {
      expect(url).toContain("status=eq.published");
      expect(url).toContain("reviewed=is.true");
    }
  });

  it("조회가 실패하면 다른 조건으로 다시 찾지 않고 비운다", async () => {
    const fetchMock = vi.fn(async () => ({ ok: false, json: async () => ({}) }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await api.fetchAllGuidesForList()).toEqual([]);
    expect(await api.fetchGuideBySlug("any")).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
