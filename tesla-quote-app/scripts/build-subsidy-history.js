/**
 * 보조금 CSV 스냅샷을 차례로 비교해 data/subsidy-history.json을 만든다.
 * `npm run prepare:data`(dev·build 앞단)에서 sync-subsidy.js 다음에 실행된다.
 * ../보조금 폴더가 없는 환경(배포 서버)에서는 저장소에 있는 JSON을 그대로 쓴다.
 *
 * 날짜는 모두 수집일이다. 실제 변경일은 두 수집일 사이의 어느 날이다.
 */
const fs = require("fs");
const path = require("path");

const SOURCE_DIR = path.join(__dirname, "..", "..", "보조금");
const OUT_FILE = path.join(__dirname, "..", "data", "subsidy-history.json");
const CSV_NAME = /^tesla_subsidy_by_local_(\d{4})(\d{2})(\d{2})\.csv$/;
const NATIONAL_ONLY_CODE = "9999"; // 한국환경공단(국비 전용 행)

/**
 * 트림별로 누리집에서 찾을 항목 이름. 앞에 있는 이름을 먼저 쓴다.
 * 2026-11 누리집이 Model 3 Long Range를 가격별 두 항목으로 나눴으므로, 나뉜 뒤에는
 * 현재 판매가가 적힌 항목만 쓴다. 이름이 바뀐 구간은 금액을 비교하지 않는다.
 */
const TRIM_ITEMS = {
  "m3-rwd": ["Model 3 RWD"],
  "m3-lr": ["Model 3 Premium Long Range RWD(5999만원)", "Model 3 Premium Long Range RWD"],
  "m3-perf": ["Model 3 Performance"],
  "my-rwd": ["Model Y Premium RWD"],
  "my-lr": ["Model Y Premium Long Range"],
  "my-l-awd": ["Model Y L AWD"],
};

function parseCsv(text) {
  return text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .slice(1)
    .filter(Boolean)
    .map((line) => line.slice(1, -1).split('","'))
    .map((c) => ({ code: c[1], name: c[2], model: c[5], national: Number(c[6]) || 0, local: Number(c[7]) || 0 }));
}

/** CSV 행 → { date, regions: Map(code→name), models: Map(이름→국비), trims: { id: { item, national, local: Map } } } */
function summarize(date, rows) {
  const regions = new Map();
  const models = new Map();
  for (const r of rows) {
    if (r.code === NATIONAL_ONLY_CODE) continue;
    regions.set(r.code, r.name);
    models.set(r.model, r.national);
  }
  const trims = {};
  for (const [id, names] of Object.entries(TRIM_ITEMS)) {
    const item = names.find((n) => models.has(n));
    if (!item) continue;
    const local = new Map(
      rows.filter((r) => r.model === item && r.code !== NATIONAL_ONLY_CODE).map((r) => [r.code, r.local])
    );
    trims[id] = { item, national: models.get(item), local };
  }
  return { date, regions, models, trims };
}

/** 국비가 바뀐 만큼 지방비가 같은 비율로 따라 움직였는지(반올림 1만원 허용) */
function followsNational(before, after, nationalBefore, nationalAfter) {
  return nationalBefore !== nationalAfter && Math.abs(before * (nationalAfter / nationalBefore) - after) <= 1;
}

function compare(prev, next) {
  const national = [];
  const itemChanges = [];
  const byRegion = new Map();

  for (const id of Object.keys(TRIM_ITEMS)) {
    const a = prev.trims[id];
    const b = next.trims[id];
    if (!b) continue;
    if (!a) {
      itemChanges.push({ trimId: id, type: "added", item: b.item, national: b.national });
      continue;
    }
    if (a.item !== b.item) {
      itemChanges.push({ trimId: id, type: "renamed", from: a.item, item: b.item, national: b.national });
      continue;
    }
    const compared = [...b.local]
      .map(([code, after]) => ({ code, before: a.local.get(code), after }))
      .filter((r) => r.before !== undefined);
    const followers = new Set(
      compared.filter((r) => r.before !== r.after && followsNational(r.before, r.after, a.national, b.national)).map((r) => r.code)
    );
    // 절반 이상이 같은 비율로 움직였을 때만 국비 변경에 따른 자동 조정으로 본다
    if (followers.size * 2 < compared.length) followers.clear();
    for (const { code, before, after } of compared) {
      if (before === after || followers.has(code)) continue;
      if (!byRegion.has(code)) byRegion.set(code, { code, name: next.regions.get(code), changes: [] });
      byRegion.get(code).changes.push({ trimId: id, before, after });
    }
    if (a.national !== b.national) {
      national.push({ trimId: id, before: a.national, after: b.national, localFollowed: followers.size });
    }
  }

  return {
    from: prev.date,
    to: next.date,
    national,
    itemChanges,
    regions: [...byRegion.values()].sort((x, y) => x.code.localeCompare(y.code)),
    addedRegions: [...next.regions].filter(([c]) => !prev.regions.has(c)).map(([code, name]) => ({ code, name })),
  };
}

function buildHistory(snapshots) {
  const list = snapshots.map(({ date, rows }) => summarize(date, rows));
  return {
    snapshots: list.map((s) => ({ date: s.date, regionCount: s.regions.size })),
    intervals: list.slice(1).map((s, i) => compare(list[i], s)),
  };
}

function main() {
  const files = fs.existsSync(SOURCE_DIR) ? fs.readdirSync(SOURCE_DIR).filter((n) => CSV_NAME.test(n)).sort() : [];
  if (files.length < 2) {
    if (!fs.existsSync(OUT_FILE)) throw new Error("변경 이력을 만들 스냅샷이 2개 이상 필요합니다.");
    console.log("no snapshots found, keep existing subsidy history");
    return;
  }
  const snapshots = files.map((name) => {
    const [, y, m, d] = name.match(CSV_NAME);
    return { date: `${y}-${m}-${d}`, rows: parseCsv(fs.readFileSync(path.join(SOURCE_DIR, name), "utf8")) };
  });
  fs.writeFileSync(OUT_FILE, JSON.stringify(buildHistory(snapshots), null, 1) + "\n", "utf8");
  console.log(`wrote subsidy history: ${snapshots.length} snapshots`);
}

module.exports = { buildHistory, parseCsv, TRIM_ITEMS };

if (require.main === module) main();
