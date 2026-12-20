import Link from "@/components/AppLink";
import { josa, man } from "@/components/data/DataPageParts";
import { displayRegionName } from "@/lib/regions";
import { localRangeByTrim, summarizeByMetro } from "@/lib/subsidyTable";
import { getCuts, SNAPSHOTS } from "@/lib/subsidyHistory";

const TRIM_ID = "my-rwd";

/**
 * 홈의 데이터 허브 요약 — 시·도별 지방비 범위 막대와 연중 내려간 지역.
 * @param {{ table: Array, dataDate: string }} props table은 buildMunicipalRows 결과
 */
export default function HomeDataHub({ table, dataDate }) {
  const range = localRangeByTrim(table).find((r) => r.trimId === TRIM_ID);
  const metros = summarizeByMetro(table, TRIM_ID);
  const cuts = getCuts(TRIM_ID).slice(0, 7);
  const top = range.maxRegions[0];
  const scale = (v) => `${(v / range.max) * 100}%`;

  // 금액이 같은 단일 지자체(특·광역시 등)는 한 줄로 묶는다
  const bars = [];
  for (const m of metros) {
    const same = m.count === 1 && bars.find((b) => b.single && b.min === m.min);
    if (same) same.names.push(m.metro.shortName);
    else bars.push({ names: [m.metro.shortName], single: m.count === 1, min: m.min, max: m.max, count: m.count });
  }
  bars.sort((a, b) => b.max - a.max);

  return (
    <section className="border-b border-tesla-line bg-tesla-mist/60 py-12 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="max-w-3xl break-keep">
          <h2 className="text-2xl font-black leading-tight tracking-tight text-tesla-ink md:text-4xl">
            전국 {table.length}개 지자체 보조금을 한 표에
          </h2>
          <p className="mt-4 text-base leading-8 text-tesla-ink70">
            {range.label} 지방비는 {man(range.min)}부터 {man(range.max)}까지 다릅니다. 가장 많은 곳은{" "}
            {displayRegionName(top.code, top.name)}입니다. 시·도 이름만으로는 알 수 없어서 시·군 단위로 모았습니다.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-tesla-line bg-white p-5 md:p-7">
            <h3 className="text-base font-bold text-tesla-ink">시·도별 {range.label} 지방비 범위</h3>
            <p className="mt-1 text-sm text-slate-600">단위 만원, {dataDate} 수집</p>
            <ul className="mt-5 space-y-3">
              {bars.map((b) => (
                <li key={b.names[0]} className="grid grid-cols-[5.5rem_1fr_4.5rem] items-center gap-3 text-sm">
                  <span className="font-semibold text-tesla-ink" title={b.names.join("·")}>
                    {b.names.length > 1 ? `${b.names[0]} 등 ${b.names.length}곳` : b.names[0]}
                  </span>
                  <span className="relative block h-2.5 rounded-full bg-slate-100" aria-hidden="true">
                    <span
                      className="absolute inset-y-0 min-w-[10px] rounded-full bg-tesla-blue"
                      style={{ left: b.min === b.max ? `calc(${scale(b.min)} - 5px)` : scale(b.min), width: b.min === b.max ? "10px" : scale(b.max - b.min) }}
                    />
                  </span>
                  <span className="text-right tabular-nums text-tesla-ink70">{b.min === b.max ? b.min : `${b.min}~${b.max}`}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              점 하나는 그 시·도의 금액이 모두 같다는 뜻입니다.
              {bars.filter((b) => b.names.length > 1).map((b) => ` 금액이 같은 곳: ${b.names.join("·")}.`)}
            </p>
            <Link
              href="/subsidy/data"
              className="mt-6 inline-flex min-h-[48px] items-center rounded-md bg-tesla-ink px-6 text-sm font-bold text-white transition hover:bg-tesla-blue"
            >
              시·군별 표 전체 보기
            </Link>
          </div>

          <div className="rounded-2xl border border-tesla-line bg-white p-5 md:p-7">
            <h3 className="text-base font-bold text-tesla-ink">연초 공고 뒤에 내려간 지역</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {SNAPSHOTS[0].date}부터 {SNAPSHOTS.length}번 수집해 비교한 {range.label} 지방비
            </p>
            <ul className="mt-4 divide-y divide-slate-100">
              {cuts.map((c) => (
                <li key={c.code} className="flex items-baseline justify-between gap-3 py-3 text-sm">
                  <span className="font-semibold text-tesla-ink">{c.name}</span>
                  <span className="tabular-nums text-tesla-ink70">
                    {c.before} → <strong className="text-red-700">{c.after}만원</strong>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {cuts[0] ? `${josa(cuts[0].name, "은/는")} 처음 수집한 금액보다 ${Math.round(cuts[0].dropRate * 100)}% 줄었습니다.` : ""}
            </p>
            <Link
              href="/subsidy/changes"
              className="mt-5 inline-flex min-h-[44px] items-center text-sm font-bold text-tesla-blue underline underline-offset-4 hover:text-tesla-blueDark"
            >
              보조금 변경 이력
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
