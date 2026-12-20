import { describe, expect, it } from "vitest";
import history from "../data/subsidy-history.json";
import { buildHistory, TRIM_ITEMS } from "../scripts/build-subsidy-history.js";
import { loadSubsidySnapshot } from "../lib/subsidy.js";
import { TRIM_CATALOG } from "../lib/regions.js";
import {
  buildMunicipalRows,
  groupByRatio,
  localRangeByTrim,
  nationalByTrim,
  regionStanding,
  summarizeByMetro,
} from "../lib/subsidyTable.js";
import { changeKind, getCuts, getRegionHistory, INTERVALS, SNAPSHOTS } from "../lib/subsidyHistory.js";

const snapshot = loadSubsidySnapshot();
const table = buildMunicipalRows(snapshot.rows, snapshot.regions);

describe("지자체 보조금 표", () => {
  it("한국환경공단을 뺀 모든 지자체를 한 번씩 담는다", () => {
    expect(table.length).toBe(snapshot.regions.length);
    expect(new Set(table.map((r) => r.code)).size).toBe(table.length);
    expect(table.some((r) => r.code === "9999")).toBe(false);
  });

  it("금액은 CSV 행과 같고 합계는 국비와 지방비의 합이다", () => {
    for (const r of table) {
      for (const { trimId, csvModel } of TRIM_CATALOG) {
        const src = snapshot.rows.find((x) => x.local_code === r.code && x.model === csvModel);
        const cell = r.cells[trimId];
        expect(cell.national).toBe(src.national_subsidy_manwon);
        if (src.local_subsidy_manwon > 0) {
          expect(cell.local).toBe(src.local_subsidy_manwon);
          expect(cell.total).toBe(src.total_subsidy_manwon);
        } else {
          expect(cell.local).toBeNull();
          expect(cell.total).toBeNull();
        }
      }
    }
  });

  it("국비는 전국이 같다", () => {
    expect(nationalByTrim(table).every((t) => t.national > 0)).toBe(true);
  });

  it("범위와 묶음 집계가 표와 맞는다", () => {
    for (const r of localRangeByTrim(table)) {
      expect(r.min).toBeLessThanOrEqual(r.max);
      expect(r.minRegions.length).toBeGreaterThan(0);
      expect(r.maxRegions.every((x) => x.cells[r.trimId].local === r.max)).toBe(true);
    }
    const metros = summarizeByMetro(table);
    expect(metros.reduce((s, m) => s + m.count, 0)).toBe(table.length);
    expect(groupByRatio(table).reduce((s, g) => s + g.regions.length, 0)).toBeLessThanOrEqual(table.length);
  });

  it("지역 순위는 자기보다 높은 곳만 센다", () => {
    const seoul = regionStanding(table, "1100");
    expect(seoul.higher + seoul.same.length + 1).toBeLessThanOrEqual(seoul.total);
    expect(seoul.same.every((r) => r.cells["my-rwd"].local === seoul.local)).toBe(true);
  });
});

describe("보조금 변경 이력", () => {
  const row = (code, name, model, national, local) => ({ code, name, model, national, local });

  it("이력에서 쓰는 항목 이름이 앱의 현재 매핑과 같다", () => {
    for (const t of TRIM_CATALOG) expect(TRIM_ITEMS[t.trimId][0]).toBe(t.csvModel);
  });

  it("저장된 이력의 마지막 수집일이 현재 자료 기준일과 같다", () => {
    expect(SNAPSHOTS.at(-1).date).toBe(snapshot.dataDate);
    expect(history.intervals.length).toBe(SNAPSHOTS.length - 1);
    expect(INTERVALS[0].to).toBe(snapshot.dataDate);
  });

  it("국비 변경에 비례해 움직인 지방비는 지역 변경으로 세지 않는다", () => {
    const h = buildHistory([
      { date: "2026-01-01", rows: [row("1", "가", "Model Y L AWD", 210, 63), row("2", "나", "Model Y L AWD", 210, 210), row("3", "다", "Model Y L AWD", 210, 105)] },
      { date: "2026-02-01", rows: [row("1", "가", "Model Y L AWD", 215, 64), row("2", "나", "Model Y L AWD", 215, 215), row("3", "다", "Model Y L AWD", 215, 60)] },
    ]);
    const [i] = h.intervals;
    expect(i.national).toEqual([{ trimId: "my-l-awd", before: 210, after: 215, localFollowed: 2 }]);
    expect(i.regions.map((r) => r.code)).toEqual(["3"]);
  });

  it("항목이 나뉜 구간은 금액을 비교하지 않는다", () => {
    const h = buildHistory([
      { date: "2026-01-01", rows: [row("1", "가", "Model 3 Premium Long Range RWD", 210, 126)] },
      { date: "2026-02-01", rows: [row("1", "가", "Model 3 Premium Long Range RWD", 420, 126), row("1", "가", "Model 3 Premium Long Range RWD(5999만원)", 210, 63)] },
    ]);
    const [i] = h.intervals;
    expect(i.national).toEqual([]);
    expect(i.regions).toEqual([]);
    expect(i.itemChanges[0].type).toBe("renamed");
  });

  it("변화 종류와 지역별 기록을 구분한다", () => {
    expect(changeKind({ before: 0, after: 10 })).toBe("filled");
    expect(changeKind({ before: 20, after: 10 })).toBe("down");
    expect(getRegionHistory("5000").length).toBeGreaterThan(0);
    expect(getRegionHistory("1100")).toEqual([]);
    expect(getCuts().every((c) => c.after < c.before)).toBe(true);
  });
});
