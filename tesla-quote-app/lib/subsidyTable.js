/**
 * 지자체 단위 보조금 표(/subsidy/data)와 지역별 요약의 계산 로직.
 * 금액은 모두 CSV 행에서 읽는다. 지방비가 0원으로 올라온 칸은 금액 미등록으로 보고 비워 둔다.
 */
import { METRO_REGIONS, TRIM_CATALOG, getMetroByCode } from "./regions.js";

/** 트림마다 지방비 비율이 이만큼(%p) 넘게 벌어지면 '트림별로 다름'으로 본다. 1만원 반올림 오차는 0.6%p 이하다. */
const UNIFORM_TOLERANCE = 1.2;

const pct = (local, national) => (local / national) * 100;

/**
 * @param {Array} rows loadSubsidySnapshot().rows
 * @param {Array<{code:string,name:string}>} regions loadSubsidySnapshot().regions (국비 전용 행 제외)
 * @returns {Array<{code,name,metro:string,cells:Object,ratio:number|null,ratioText:string,uniform:boolean}>}
 *   ratio: 트림 전체의 지방비 합 ÷ 국비 합(%). uniform이 아니면 ratioText는 '115~145%'처럼 범위로 적는다.
 *   cells[trimId] = { national, local, total } — 지방비가 미등록이면 local·total은 null
 */
export function buildMunicipalRows(rows, regions) {
  const index = new Map(rows.map((r) => [`${r.local_code}|${r.model}`, r]));
  const order = new Map(METRO_REGIONS.map((m, i) => [m.slug, i]));

  return regions
    .map(({ code }) => {
      const metro = getMetroByCode(code);
      const cells = {};
      const ratios = [];
      let nationalSum = 0;
      let localSum = 0;
      let name = "";
      for (const { trimId, csvModel } of TRIM_CATALOG) {
        const row = index.get(`${code}|${csvModel}`);
        if (!row) {
          cells[trimId] = { national: null, local: null, total: null };
          continue;
        }
        name = row.local_name;
        const national = row.national_subsidy_manwon;
        const local = row.local_subsidy_manwon > 0 ? row.local_subsidy_manwon : null;
        cells[trimId] = { national, local, total: local === null ? null : national + local };
        if (local !== null) {
          ratios.push(pct(local, national));
          nationalSum += national;
          localSum += local;
        }
      }
      const min = ratios.length ? Math.min(...ratios) : null;
      const max = ratios.length ? Math.max(...ratios) : null;
      const uniform = min !== null && max - min <= UNIFORM_TOLERANCE;
      const ratio = nationalSum ? Math.round(pct(localSum, nationalSum)) : null;
      return {
        code,
        name,
        metro: metro.slug,
        cells,
        ratio,
        ratioText: ratio === null ? "–" : uniform ? `${ratio}%` : `${Math.round(min)}~${Math.round(max)}%`,
        uniform,
      };
    })
    .sort((a, b) => order.get(a.metro) - order.get(b.metro) || a.code.localeCompare(b.code));
}

/** 전국 공통 국비(만원). 지역마다 다르면 데이터 오류이므로 예외를 낸다. */
export function nationalByTrim(table) {
  return TRIM_CATALOG.map(({ trimId, label, price }) => {
    const values = new Set(table.map((r) => r.cells[trimId].national).filter((v) => v !== null));
    if (values.size !== 1) throw new Error(`${label} 국비가 지역마다 다릅니다: ${[...values].join(", ")}`);
    return { trimId, label, price, national: [...values][0] };
  });
}

/** 트림별 지방비 최소·최대와 해당 지역, 미등록 지역 */
export function localRangeByTrim(table) {
  return TRIM_CATALOG.map(({ trimId, label }) => {
    const filled = table.filter((r) => r.cells[trimId].local !== null);
    const values = filled.map((r) => r.cells[trimId].local);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return {
      trimId,
      label,
      min,
      max,
      minRegions: filled.filter((r) => r.cells[trimId].local === min),
      maxRegions: filled.filter((r) => r.cells[trimId].local === max),
      missing: table.filter((r) => r.cells[trimId].local === null),
    };
  });
}

/** 시·도별 요약: 지자체 수, 기준 트림의 지방비 범위, 가장 많은 지방비 비율 */
export function summarizeByMetro(table, trimId = "my-rwd") {
  return METRO_REGIONS.map((metro) => {
    const list = table.filter((r) => r.metro === metro.slug);
    const filled = list.filter((r) => r.cells[trimId].local !== null);
    const locals = filled.map((r) => r.cells[trimId].local);
    const counts = new Map();
    for (const r of filled) counts.set(r.ratio, (counts.get(r.ratio) || 0) + 1);
    const [mode, modeCount] = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0] ?? [null, 0];
    return {
      metro,
      count: list.length,
      min: locals.length ? Math.min(...locals) : null,
      max: locals.length ? Math.max(...locals) : null,
      modeRatio: mode,
      modeCount,
    };
  });
}

/** 같은 비율을 쓰는 지자체 묶음(많은 순). 트림마다 비율이 같은 곳만 센다. */
export function groupByRatio(table) {
  const groups = new Map();
  for (const r of table) {
    if (!r.uniform) continue;
    if (!groups.has(r.ratio)) groups.set(r.ratio, []);
    groups.get(r.ratio).push(r);
  }
  return [...groups]
    .map(([ratio, list]) => ({ ratio, regions: list }))
    .sort((a, b) => b.regions.length - a.regions.length || a.ratio - b.ratio);
}

/** 한 지자체를 전국 안에서 본 위치(기준 트림 지방비) */
export function regionStanding(table, code, trimId = "my-rwd") {
  const row = table.find((r) => r.code === code);
  const local = row?.cells[trimId].local ?? null;
  if (local === null) return null;
  const filled = table.filter((r) => r.cells[trimId].local !== null);
  return {
    row,
    local,
    higher: filled.filter((r) => r.cells[trimId].local > local).length,
    same: filled.filter((r) => r.cells[trimId].local === local && r.code !== code),
    total: filled.length,
  };
}
