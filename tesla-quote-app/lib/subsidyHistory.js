/**
 * 보조금 변경 이력 — data/subsidy-history.json(스냅샷 비교 결과)을 화면에 쓰기 좋은 모양으로 바꾼다.
 * 날짜는 수집일이며, 실제 변경일은 두 수집일 사이다.
 */
import history from "../data/subsidy-history.json";
import { TRIM_CATALOG, displayRegionName } from "./regions.js";

const LABEL = Object.fromEntries(TRIM_CATALOG.map((t) => [t.trimId, t.label]));

export const SNAPSHOTS = history.snapshots;

/** 최신 구간이 먼저 */
export const INTERVALS = [...history.intervals].reverse().map((i) => ({
  ...i,
  national: i.national.map((n) => ({ ...n, label: LABEL[n.trimId] })),
  itemChanges: i.itemChanges.map((c) => ({ ...c, label: LABEL[c.trimId] })),
  regions: i.regions.map((r) => ({
    ...r,
    displayName: displayRegionName(r.code, r.name),
    changes: r.changes.map((c) => ({ ...c, label: LABEL[c.trimId] })),
  })),
}));

/** 변화 종류: 0원에서 금액이 생기면 'filled', 그 밖은 오름·내림 */
export function changeKind({ before, after }) {
  if (before === 0) return "filled";
  if (after === 0) return "cleared";
  return after > before ? "up" : "down";
}

/** 한 지자체의 지방비 변경 기록(최신 먼저) */
export function getRegionHistory(code) {
  return INTERVALS.flatMap((i) =>
    i.regions.filter((r) => r.code === code).map((r) => ({ from: i.from, to: i.to, changes: r.changes }))
  );
}

/**
 * 연중 지방비가 크게 내려간 지자체(기준 트림, 10% 이상).
 * 같은 지역이 여러 번 바뀌었으면 처음 금액과 마지막 금액을 비교한다.
 */
export function getCuts(trimId = "my-rwd", minDropRate = 0.1) {
  const seen = new Map();
  for (const i of history.intervals) {
    for (const r of i.regions) {
      const c = r.changes.find((x) => x.trimId === trimId);
      if (!c || c.before === 0) continue;
      const prev = seen.get(r.code);
      seen.set(r.code, {
        code: r.code,
        name: displayRegionName(r.code, r.name),
        before: prev ? prev.before : c.before,
        after: c.after,
        seenBy: i.to,
      });
    }
  }
  return [...seen.values()]
    .map((r) => ({ ...r, dropRate: 1 - r.after / r.before }))
    .filter((r) => r.dropRate >= minDropRate)
    .sort((a, b) => b.dropRate - a.dropRate || a.code.localeCompare(b.code));
}
