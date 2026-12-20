/**
 * 무공해차 통합누리집(ev.or.kr)에서 지자체별 테슬라 보조금을 수집한다.
 *
 *   node extract_tesla_subsidy.js            전국 수집 → CSV 저장 + 앱 data/latest.csv 동기화
 *   ONLY=1100 node extract_tesla_subsidy.js  서울만 조회해 출력(저장 안 함)
 *
 * 지자체 목록은 가장 최근 CSV의 지역 코드를 쓴다. 새 지자체가 생기면 CODES_EXTRA에 추가한다.
 * 원격 스크립트를 실행하지 않고, 인증서 검증도 끄지 않는다.
 */
const fs = require('fs');
const path = require('path');

const BASE = 'https://ev.or.kr';
const SOURCE_PAGE = `${BASE}/nportal/buySupprt/initPsLocalCarPirceAction.do`;
const AJAX_URL = `${BASE}/nportal/buySupprt/getLocalCarModelPrice.ajax`;
const CODES_EXTRA = {}; // 예: { 1234: '새로생긴시' }
const DELAY_MS = 250;
const HEADERS = [
  'year', 'local_code', 'local_name', 'vehicle_type', 'maker', 'model',
  'national_subsidy_manwon', 'local_subsidy_manwon', 'total_subsidy_manwon', 'source',
];

const CSV_NAME = /^tesla_subsidy_by_local_\d{8}\.csv$/;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const numText = (v) => String(v ?? '').replace(/[^0-9.-]/g, '');

function loadTargets() {
  const file = fs.readdirSync(__dirname).filter((n) => CSV_NAME.test(n)).sort().pop();
  if (!file) throw new Error('지역 코드를 읽을 이전 CSV가 없습니다.');
  const map = new Map();
  for (const line of fs.readFileSync(path.join(__dirname, file), 'utf8').split(/\r?\n/).slice(1)) {
    if (!line) continue;
    const c = line.slice(1, -1).split('","');
    map.set(c[1], c[2]);
  }
  for (const [code, name] of Object.entries(CODES_EXTRA)) map.set(code, name);
  return [...map].map(([code, name]) => ({ code, name }));
}

async function fetchRows(year, target) {
  const res = await fetch(AJAX_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0' },
    body: new URLSearchParams({ year, local_cd: target.code }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data.list11)) throw new Error('list11(전기승용)이 없습니다. 누리집 응답 형식을 확인하세요.');
  return data.list11
    .filter((r) => /테슬라|tesla/i.test(r.MAKER_NM || '') || /model\s*[3ysx]/i.test(r.MODEL_NM || ''))
    .map((r) => ({
      year,
      local_code: target.code,
      local_name: target.name,
      vehicle_type: r.TYPE_NM || '',
      maker: r.MAKER_NM || '',
      model: r.MODEL_NM || '',
      national_subsidy_manwon: numText(r.SUM_GAMT || r.GAMT),
      local_subsidy_manwon: numText(r.LAMT),
      total_subsidy_manwon: numText(r.TOTAL_AMT),
      source: SOURCE_PAGE,
    }));
}

async function fetchWithRetry(year, target) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fetchRows(year, target);
    } catch (err) {
      if (attempt === 3) throw new Error(`${target.name}(${target.code}) 조회 실패: ${err.message}`);
      await sleep(2000 * attempt);
    }
  }
}

function toCsv(rows) {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [HEADERS.map(escape).join(','), ...rows.map((r) => HEADERS.map((h) => escape(r[h])).join(','))];
  return '\uFEFF' + lines.join('\n');
}

async function main() {
  const now = new Date();
  const year = process.env.YEAR || String(now.getFullYear());
  const only = (process.env.ONLY || '').split(',').filter(Boolean);
  const targets = loadTargets().filter((t) => !only.length || only.includes(t.code));

  const rows = [];
  const empty = [];
  for (let i = 0; i < targets.length; i += 1) {
    const found = await fetchWithRetry(year, targets[i]);
    if (!found.length) empty.push(targets[i].name);
    rows.push(...found);
    if ((i + 1) % 20 === 0 || i + 1 === targets.length) console.log(`[${i + 1}/${targets.length}] ${targets[i].name}`);
    await sleep(DELAY_MS);
  }
  if (empty.length) console.log(`테슬라 행이 없는 지역 ${empty.length}곳: ${empty.join(', ')}`);

  if (only.length) {
    console.log(JSON.stringify(rows, null, 1));
    console.log(`시험 수집: ${rows.length}행, 저장하지 않음`);
    return;
  }
  // 연초에는 새해 금액이 아직 등록되지 않아 0행일 수 있다. 이때 기존 자료를 덮어쓰지 않는다.
  if (!rows.length) throw new Error(`${year}년 자료가 아직 없습니다. 기존 CSV를 그대로 둡니다.`);

  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const csv = toCsv(rows);
  fs.writeFileSync(path.join(__dirname, `tesla_subsidy_by_local_${ymd}.csv`), csv, 'utf8');
  fs.writeFileSync(path.join(__dirname, '..', 'tesla-quote-app', 'data', 'latest.csv'), csv, 'utf8');
  console.log(`저장: tesla_subsidy_by_local_${ymd}.csv (${rows.length}행, ${targets.length}개 지역)`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
