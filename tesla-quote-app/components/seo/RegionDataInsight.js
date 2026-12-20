import { PlainTable, TextLink, josa, man } from "@/components/data/DataPageParts";
import { displayRegionName } from "@/lib/regions";
import { getRegionHistory, SNAPSHOTS } from "@/lib/subsidyHistory";
import { localRangeByTrim, nationalByTrim, regionStanding } from "@/lib/subsidyTable";

const BASE_TRIM = "my-rwd";

/**
 * 이 지역의 지방비가 전국에서 어디쯤인지, 연중 바뀐 적이 있는지 자료로 설명한다.
 * 문장 속 지역명·금액은 모두 table과 변경 이력에서 계산한다.
 */
export default function RegionDataInsight({ metro, table, dataDate }) {
  const trims = nationalByTrim(table);
  const base = trims.find((t) => t.trimId === BASE_TRIM);
  const own = table.filter((r) => r.metro === metro.slug);

  return (
    <section id="local-data" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 md:p-8">
      {own.length === 1 ? (
        <SingleRegion metro={metro} row={own[0]} table={table} trims={trims} base={base} dataDate={dataDate} />
      ) : (
        <ManyRegions metro={metro} rows={own} base={base} />
      )}
      <p className="mt-5 text-sm leading-7 text-slate-700">
        다른 지역과 나란히 보려면 <TextLink href="/subsidy/data">전국 보조금 표</TextLink>를, 올해 금액이 바뀐 곳은{" "}
        <TextLink href="/subsidy/changes">변경 이력</TextLink>을 보세요.
      </p>
    </section>
  );
}

function SingleRegion({ metro, row, table, trims, base, dataDate }) {
  const standing = regionStanding(table, row.code, BASE_TRIM);
  if (!standing) return null;
  const ratio = row.ratioText;
  const range = localRangeByTrim(table).find((r) => r.trimId === BASE_TRIM);
  const top = range.maxRegions[0];
  const priceMan = Math.round(base.price / 10000);
  const net = priceMan - base.national - standing.local;
  const history = getRegionHistory(row.code);
  // 지방비가 국비의 같은 비율이면 국비가 가장 크고 작은 트림의 차이가 곧 지방비 차이다
  const locals = trims.map((t) => ({ ...t, local: row.cells[t.trimId].local })).filter((t) => t.local !== null);
  const high = locals.reduce((a, b) => (b.local > a.local ? b : a));
  const low = locals.reduce((a, b) => (b.local < a.local ? b : a));

  return (
    <>
      <h2 className="text-xl font-black text-slate-900">{metro.shortName} 지방비는 국비의 {ratio}</h2>
      <div className="mt-4 space-y-3 text-sm leading-7 text-slate-700 md:text-base md:leading-8">
        <p>
          {josa(metro.name, "은/는")} 자치구나 행정시로 나뉘지 않고 한 금액을 씁니다.{" "}
          {row.uniform
            ? `트림 ${locals.length}종 모두 지방비가 국비의 약 ${ratio}라서, 국비가 큰 ${high.label}에는 ${high.local}만원, 국비가 작은 ${low.label}에는 ${low.local}만원이 붙습니다.`
            : `트림에 따라 비율이 달라 ${high.label}에는 ${high.local}만원, ${low.label}에는 ${low.local}만원이 붙습니다.`}
        </p>
        <p>
          {base.label} 지방비 {standing.local}만원은 금액이 등록된 {standing.total}개 지자체 가운데{" "}
          {standing.higher === 0 ? "가장 많습니다." : `${standing.higher + 1}번째입니다. 더 많이 주는 곳이 ${standing.higher}곳 있습니다.`}{" "}
          {standing.same.length > 0
            ? `금액이 같은 곳은 ${standing.same.slice(0, 5).map((r) => displayRegionName(r.code, r.name)).join(", ")}${standing.same.length > 5 ? ` 등 ${standing.same.length}곳` : ""}입니다. `
            : ""}
          {top.code !== row.code
            ? `가장 많은 ${displayRegionName(top.code, top.name)}(${range.max}만원)과는 ${range.max - standing.local}만원 차이입니다.`
            : ""}
        </p>
        <p>
          계산하면 {base.label} {man(priceMan)}에서 국비 {base.national}만원과 지방비 {standing.local}만원을 빼 {man(net)}이 됩니다. 취득세와 등록비, 보험료는 여기에 더해야 합니다.
        </p>
        {history.length === 0 ? (
          <p>
            {SNAPSHOTS[0].date}부터 {dataDate}까지 {SNAPSHOTS.length}번 수집하는 동안 {metro.shortName}의 지방비는 트림 전체의 국비 조정에 따른 변화 말고는 바뀌지 않았습니다.
          </p>
        ) : (
          <div>
            <p>{SNAPSHOTS[0].date}부터 {SNAPSHOTS.length}번 수집하는 동안 {metro.shortName} 지방비가 바뀐 기록입니다.</p>
            <ul className="mt-1 list-disc pl-5">
              {history.map((h) =>
                h.changes.map((c) => (
                  <li key={`${h.to}-${c.trimId}`}>
                    {h.from}과 {h.to} 수집 사이: {c.label} {c.before} → {c.after}만원
                  </li>
                ))
              )}
            </ul>
            {history.every((h) => h.changes.every((c) => Math.abs(c.after - c.before) <= 1)) ? (
              <p className="mt-1">1만원 단위의 움직임이라 지원 기준이 바뀌었다고 보기는 어렵습니다. 나머지 트림은 그대로였습니다.</p>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}

function ManyRegions({ metro, rows, base }) {
  const filled = rows.filter((r) => r.cells[BASE_TRIM].local !== null).sort((a, b) => b.cells[BASE_TRIM].local - a.cells[BASE_TRIM].local);
  if (!filled.length) return null;
  const max = filled[0];
  const min = filled.at(-1);
  const same = max.cells[BASE_TRIM].local === min.cells[BASE_TRIM].local;
  return (
    <>
      <h2 className="text-xl font-black text-slate-900">
        {same ? `${metro.shortName} ${rows.length}곳의 ${base.label} 지방비는 같습니다` : `${metro.shortName} 안에서도 지방비가 ${max.cells[BASE_TRIM].local - min.cells[BASE_TRIM].local}만원 벌어집니다`}
      </h2>
      <div className="mt-4">
        <PlainTable
          caption={`${metro.name} 시·군별 ${base.label} 보조금`}
          head={["시·군", "지방비", "국비 + 지방비"]}
          rows={filled.map((r) => [r.name, man(r.cells[BASE_TRIM].local), man(r.cells[BASE_TRIM].total)])}
        />
      </div>
    </>
  );
}
