/**
 * 17개 광역시/도 정의 및 보조금 집계 헬퍼
 * - type 'si': 단일 코드로 직접 조회 (서울, 6대 광역시, 세종, 제주)
 * - type 'do': codePrefix로 기초자치단체 집계 (경기, 강원, 충북/충남, 전북/전남, 경북/경남)
 */

import { TRIM_PRICES } from "./vehicleData.js";

export const METRO_REGIONS = [
  { slug: 'seoul',     name: '서울특별시',       shortName: '서울', codePrefix: '11', representativeCode: '1100',  type: 'si' },
  { slug: 'busan',     name: '부산광역시',       shortName: '부산', codePrefix: '26', representativeCode: '2600',  type: 'si' },
  { slug: 'daegu',     name: '대구광역시',       shortName: '대구', codePrefix: '27', representativeCode: '2700',  type: 'si' },
  { slug: 'incheon',   name: '인천광역시',       shortName: '인천', codePrefix: '28', representativeCode: '2800',  type: 'si' },
  { slug: 'gwangju',   name: '광주광역시',       shortName: '광주', codePrefix: '29', representativeCode: '2900',  type: 'si' },
  { slug: 'daejeon',   name: '대전광역시',       shortName: '대전', codePrefix: '30', representativeCode: '3000',  type: 'si' },
  { slug: 'ulsan',     name: '울산광역시',       shortName: '울산', codePrefix: '31', representativeCode: '3100',  type: 'si' },
  { slug: 'sejong',    name: '세종특별자치시',   shortName: '세종', codePrefix: '36', representativeCode: '3611',  type: 'si' },
  { slug: 'gyeonggi',  name: '경기도',           shortName: '경기', codePrefix: '41', representativeCode: null,    type: 'do' },
  { slug: 'gangwon',   name: '강원특별자치도',   shortName: '강원', codePrefix: '42', representativeCode: null,    type: 'do' },
  { slug: 'chungbuk',  name: '충청북도',         shortName: '충북', codePrefix: '43', representativeCode: null,    type: 'do' },
  { slug: 'chungnam',  name: '충청남도',         shortName: '충남', codePrefix: '44', representativeCode: null,    type: 'do' },
  { slug: 'jeonbuk',   name: '전북특별자치도',   shortName: '전북', codePrefix: '45', representativeCode: null,    type: 'do' },
  { slug: 'jeonnam',   name: '전라남도',         shortName: '전남', codePrefix: '46', representativeCode: null,    type: 'do' },
  { slug: 'gyeongbuk', name: '경상북도',         shortName: '경북', codePrefix: '47', representativeCode: null,    type: 'do' },
  { slug: 'gyeongnam', name: '경상남도',         shortName: '경남', codePrefix: '48', representativeCode: null,    type: 'do' },
  { slug: 'jeju',      name: '제주특별자치도',   shortName: '제주', codePrefix: '50', representativeCode: '5000',  type: 'si' },
];

/** slug → 지역 객체 맵 */
export const METRO_BY_SLUG = Object.fromEntries(
  METRO_REGIONS.map((r) => [r.slug, r])
);

/**
 * 색인하는 지역 페이지. 본문에 그 지역만의 내용이 있는 곳만 넣는다.
 * 나머지 지역 페이지는 URL을 열어 두되 noindex이고 사이트맵·메뉴에서 뺀다.
 */
const INDEXED_REGION_SLUGS = new Set(['seoul', 'jeju']);

export function isIndexedRegion(metro) {
  return INDEXED_REGION_SLUGS.has(metro.slug);
}

/** 지역 링크 — 색인하는 지역은 지역 페이지로, 나머지는 그 지역을 고른 보조금 계산기로 보낸다 */
export function regionHref(metro) {
  return isIndexedRegion(metro) ? `/subsidy/${metro.slug}` : `/subsidy?region=${metro.representativeCode}`;
}

/** 메뉴·본문에서 쓰는 특·광역시 링크 목록 */
export const METRO_LINKS = METRO_REGIONS
  .filter((r) => r.type === 'si')
  .map((r) => ({ slug: r.slug, label: r.shortName, href: regionHref(r) }));

/** generateStaticParams용 슬러그 배열 */
export const ALL_SLUGS = METRO_REGIONS.map((r) => r.slug);

/**
 * 해당 광역시/도에 속하는 기초자치단체 목록 반환
 */
export function getDistrictsForMetro(rows, metro) {
  const filtered =
    metro.type === 'si'
      ? rows.filter((r) => r.local_code === metro.representativeCode)
      : rows.filter((r) => r.local_code.startsWith(metro.codePrefix));

  const districtMap = new Map();
  filtered.forEach((r) => {
    if (!districtMap.has(r.local_code)) {
      districtMap.set(r.local_code, { code: r.local_code, name: r.local_name });
    }
  });
  return [...districtMap.values()];
}

/** 트림 카탈로그 (보조금 계산 기준) */
export const TRIM_CATALOG = [
  { trimId: 'm3-rwd',  modelId: 'model3', label: 'Model 3 RWD',         price: TRIM_PRICES['m3-rwd'],   csvModel: 'Model 3 RWD' },
  { trimId: 'm3-lr',   modelId: 'model3', label: 'Model 3 Long Range',   price: TRIM_PRICES['m3-lr'],   csvModel: 'Model 3 Premium Long Range RWD(5999만원)' },
  { trimId: 'm3-perf', modelId: 'model3', label: 'Model 3 Performance',  price: TRIM_PRICES['m3-perf'], csvModel: 'Model 3 Performance' },
  { trimId: 'my-rwd',  modelId: 'modely', label: 'Model Y RWD',          price: TRIM_PRICES['my-rwd'],  csvModel: 'Model Y Premium RWD' },
  { trimId: 'my-lr',   modelId: 'modely', label: 'Model Y Long Range',   price: TRIM_PRICES['my-lr'],   csvModel: 'Model Y Premium Long Range' },
  { trimId: 'my-l-awd', modelId: 'modely', label: 'Model Y L AWD',      price: TRIM_PRICES['my-l-awd'], csvModel: 'Model Y L AWD' },
];

/** 지역 코드 앞 2자리로 시·도를 찾는다 */
export function getMetroByCode(code) {
  return METRO_REGIONS.find((m) => String(code || "").startsWith(m.codePrefix)) || null;
}

/** 홈 등 요약 화면용 지역명: 특별·광역시·세종·제주는 약칭, 시·군·구는 '시·도 약칭 + 이름' */
export function displayRegionName(code, name) {
  const metro = getMetroByCode(code);
  if (!metro) return name;
  if (metro.type === 'si') return metro.shortName;
  const base = String(name || "").replace(new RegExp(`^${metro.shortName}\\s+`), "");
  return `${metro.shortName} ${base}`;
}

/**
 * 전체 지역의 트림별 총 보조금 순위.
 * /subsidy 계산기와 같은 행(지역 코드 + CSV 모델명)을 쓰므로 계산기 결과와 값이 같다.
 * @param rows 보조금 CSV 행
 * @param regions 계산기 지역 목록(loadSubsidySnapshot().regions — 국비 전용 baseline 제외)
 * @param csvModel TRIM_CATALOG의 csvModel
 */
export function rankRegionsBySubsidy(rows, regions, csvModel) {
  const allowed = new Set(regions.map((r) => r.code));
  const seen = new Set();
  return rows
    .filter((r) => allowed.has(r.local_code) && r.model === csvModel && Number(r.total_subsidy_manwon) > 0)
    .filter((r) => (seen.has(r.local_code) ? false : seen.add(r.local_code)))
    .map((r) => ({
      code: r.local_code,
      name: displayRegionName(r.local_code, r.local_name),
      subsidyManwon: Number(r.total_subsidy_manwon),
    }))
    .sort((a, b) => b.subsidyManwon - a.subsidyManwon || a.name.localeCompare(b.name, "ko"));
}

/** 같은 금액인 지역끼리 묶는다(금액 내림차순). */
export function groupRegionsBySubsidy(ranked) {
  const groups = [];
  for (const r of ranked) {
    const last = groups[groups.length - 1];
    if (last && last.subsidyManwon === r.subsidyManwon) last.regions.push(r);
    else groups.push({ subsidyManwon: r.subsidyManwon, regions: [r] });
  }
  return groups;
}

/** 최대·최소 지역(동률 포함)과 차액 */
export function summarizeSubsidyRange(ranked) {
  if (!ranked.length) return null;
  const groups = groupRegionsBySubsidy(ranked);
  const max = groups[0];
  const min = groups[groups.length - 1];
  return {
    regionCount: ranked.length,
    max,
    min,
    spreadManwon: max.subsidyManwon - min.subsidyManwon,
  };
}

/**
 * 광역시/도 전체 보조금 통계 집계
 * - si: 단일 코드 실제값
 * - do: 기초자치단체 min/max/avg
 */
export function calcMetroSubsidyStats(rows, metro) {
  const districts = getDistrictsForMetro(rows, metro);

  const statsByModel = TRIM_CATALOG.map(({ trimId, label, price, csvModel, subsidyPending }) => {
    if (subsidyPending) {
      return { trimId, label, price, csvModel, min: 0, max: 0, avg: 0, repRow: null, repCode: null, subsidyPending: true };
    }
    const matchingRows = rows.filter(
      (r) =>
        r.local_code.startsWith(metro.codePrefix) &&
        r.model === csvModel
    );
    const totals = matchingRows.map((r) => Number(r.total_subsidy_manwon)).filter((v) => v > 0);
    const max = totals.length ? Math.max(...totals) : 0;
    const min = totals.length ? Math.min(...totals) : 0;
    const avg = totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length) : 0;

    // 대표값: si는 representativeCode, do는 최대 보조금 기초자치단체
    const repCode = metro.representativeCode ?? matchingRows.sort((a, b) => b.total_subsidy_manwon - a.total_subsidy_manwon)[0]?.local_code;
    const repRow = matchingRows.find((r) => r.local_code === repCode);

    return { trimId, label, price, csvModel, min, max, avg, repRow, repCode };
  });

  return { districts, statsByModel };
}
