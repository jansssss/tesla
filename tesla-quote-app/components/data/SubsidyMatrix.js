"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "@/components/AppLink";

/** 지자체가 하나뿐인 특·광역시는 한 묶음으로 보여 준다(제주는 표 끝에 따로) */
const groupOf = (m) => (m.single && m.slug !== "jeju" ? { key: "metro", name: "특별시·광역시·세종" } : { key: m.slug, name: m.name });

/** 'Model 3 Long Range' → ['Model 3', 'Long Range'] */
const splitLabel = (label) => [label.slice(0, 7), label.slice(8)];

/**
 * 지자체 × 트림 보조금 표. 모든 행을 서버에서 그려 보내고, 검색·정렬만 브라우저에서 한다.
 *
 * rows:   [{ code, name, metro, ratio, cells: [[지방비, 합계] | null, ...] }]  트림 순서는 trims와 같다
 * trims:  [{ trimId, label, national }]
 * metros: [{ slug, shortName, name, single }]
 */
export default function SubsidyMatrix({ rows, trims, metros }) {
  const [query, setQuery] = useState("");
  const [metro, setMetro] = useState("");
  const [sort, setSort] = useState(null); // { index, dir: "desc" | "asc" }

  const metroBySlug = useMemo(() => Object.fromEntries(metros.map((m) => [m.slug, m])), [metros]);

  const visible = useMemo(() => {
    const q = query.replace(/\s/g, "");
    const list = rows.filter((r) => {
      if (metro && r.metro !== metro) return false;
      const m = metroBySlug[r.metro];
      return !q || `${m.shortName}${r.name}`.includes(q) || `${m.name}${r.name}`.includes(q);
    });
    if (!sort) return list;
    const value = (r) => r.cells[sort.index]?.[1];
    return [...list].sort((a, b) => {
      const x = value(a);
      const y = value(b);
      if (x === undefined || y === undefined) return (x === undefined) - (y === undefined);
      return sort.dir === "desc" ? y - x : x - y;
    });
  }, [rows, query, metro, sort, metroBySlug]);

  // 많은 순 → 적은 순 → 지역 순으로 돌아간다
  const toggleSort = (index) =>
    setSort((s) => (s?.index !== index ? { index, dir: "desc" } : s.dir === "desc" ? { index, dir: "asc" } : null));

  let lastGroup = null;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1 text-sm font-semibold text-tesla-ink">
          지역 이름
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="예: 용인, 창원, 제주"
            className="mt-1.5 block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base font-normal text-tesla-ink placeholder:text-slate-500"
          />
        </label>
        <label className="text-sm font-semibold text-tesla-ink">
          시·도
          <select
            value={metro}
            onChange={(e) => setMetro(e.target.value)}
            className="mt-1.5 block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base font-normal text-tesla-ink sm:w-40"
          >
            <option value="">전체</option>
            {metros.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.shortName}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-3 text-sm text-slate-600" role="status">
        {visible.length}곳 · 단위 만원 · 트림 이름을 누르면 금액순으로 정렬됩니다.
      </p>

      <div className="relative mt-3 max-h-[75vh] overflow-auto rounded-xl border border-tesla-line bg-white" tabIndex={0} role="region" aria-label="지자체별 보조금 표">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">
            지자체별 테슬라 트림 6종의 국비와 지방비 합계, 지방비, 지방비 비율
          </caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 top-0 z-20 border-b border-tesla-line bg-slate-50 px-3 py-2.5 text-left font-semibold text-tesla-ink">
                지역
              </th>
              <th scope="col" className="sticky top-0 z-10 whitespace-nowrap border-b border-tesla-line bg-slate-50 px-3 py-2.5 text-right font-semibold text-tesla-ink">
                지방비
                <span className="block text-xs font-normal text-slate-600">국비 대비</span>
              </th>
              {trims.map((t, i) => (
                <th
                  key={t.trimId}
                  scope="col"
                  aria-sort={sort?.index === i ? (sort.dir === "desc" ? "descending" : "ascending") : "none"}
                  className="sticky top-0 z-10 border-b border-tesla-line bg-slate-50 p-0 text-right"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(i)}
                    className={`h-full w-full px-3 py-2.5 text-right font-semibold hover:text-tesla-blue ${sort?.index === i ? "text-tesla-blue" : "text-tesla-ink"}`}
                  >
                    <span className="block whitespace-nowrap">
                      {splitLabel(t.label)[0]}{" "}
                      <span className="block">
                        {splitLabel(t.label)[1]}
                        <span aria-hidden="true">{sort?.index === i ? (sort.dir === "desc" ? " ↓" : " ↑") : ""}</span>
                      </span>
                    </span>
                    <span className="block whitespace-nowrap text-xs font-normal text-slate-600">국비 {t.national}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const group = groupOf(metroBySlug[r.metro]);
              const showGroup = !sort && group.key !== lastGroup;
              lastGroup = group.key;
              return (
                <Fragment key={r.code}>
                  {showGroup ? (
                    <tr>
                      <th
                        scope="colgroup"
                        colSpan={trims.length + 2}
                        className="border-b border-tesla-line bg-tesla-blueSoft px-3 py-1.5 text-left text-xs font-bold text-tesla-blueDark"
                      >
                        <span className="sticky left-3">{group.name}</span>
                      </th>
                    </tr>
                  ) : null}
                  <tr className="group">
                    <th scope="row" className="sticky left-0 whitespace-nowrap border-b border-slate-100 bg-white px-3 py-2 text-left font-semibold text-tesla-ink group-hover:bg-slate-50">
                      <Link
                        href={`/subsidy?region=${r.code}`}
                        rel="nofollow"
                        className="underline decoration-slate-300 underline-offset-4 hover:text-tesla-blue hover:decoration-tesla-blue"
                      >
                        {sort && metroBySlug[r.metro].name !== r.name ? `${metroBySlug[r.metro].shortName} ` : ""}
                        {r.name}
                      </Link>
                    </th>
                    <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2 text-right tabular-nums text-slate-700 group-hover:bg-slate-50">
                      {r.ratio}
                    </td>
                    {r.cells.map((c, i) => (
                      <td key={trims[i].trimId} className="whitespace-nowrap border-b border-slate-100 px-3 py-2 text-right tabular-nums group-hover:bg-slate-50">
                        {c ? (
                          <>
                            <span className="block font-semibold text-tesla-ink">{c[1]}</span>
                            <span className="block text-xs text-slate-600">지방 {c[0]}</span>
                          </>
                        ) : (
                          <span className="text-slate-500" title="지방비가 등록되지 않았습니다">
                            <span aria-hidden="true">–</span>
                            <span className="sr-only">지방비 미등록</span>
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-600">
            일치하는 지역이 없습니다. 시·군 이름만 입력하거나 시·도를 전체로 바꿔 보세요. 서울과 광역시는 구 단위로 나뉘지 않습니다.
          </p>
        ) : null}
      </div>
    </div>
  );
}
