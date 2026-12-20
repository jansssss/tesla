"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import SubsidyStatusNotice from "@/components/SubsidyStatusNotice";
import { TRIM_CATALOG } from "@/lib/regions";
import { compareRegistrationYears } from "@/lib/registrationYearCompare";
import { COMPARE_YEARS, STATUS_LABEL, sourceLine } from "@/lib/policyYears";
import { APPLICATION_STATUS, resolveGroupStatus } from "@/lib/subsidyStatus";

/**
 * 올해 등록 vs 내년 등록 비교 계산기.
 * - 모든 금액 옆에 확정/예고/미발표/가정 배지를 단다.
 * - 내년 보조금은 기본 '미발표'. 가정 스위치(기본 꺼짐)를 켜야 숫자가 생긴다.
 * - 구매 시점 권유 문구를 쓰지 않는다. 차이만 보여준다.
 */

const MODELS = [
  { id: "model3", name: "Model 3" },
  { id: "modely", name: "Model Y" },
];

const won = (v) => `${Math.round(v).toLocaleString()}원`;
const approxMan = (v) => `약 ${Math.round(v / 10000).toLocaleString()}만원`;
const signedMan = (v) => {
  const m = Math.round(v / 10000);
  return `${m > 0 ? "+" : m < 0 ? "−" : "±"}${Math.abs(m).toLocaleString()}만원`;
};
const ratioLabel = (r) => (r === 1 ? "100%" : r === 0.5 ? "50%" : "지원 제외");

const BADGE_TONE = {
  confirmed: "bg-slate-900 text-white",
  current_law: "bg-slate-200 text-slate-800",
  announced: "bg-amber-100 text-amber-800 ring-1 ring-amber-300",
  unannounced: "bg-slate-100 text-slate-500 ring-1 ring-slate-300",
  assumed: "bg-violet-100 text-violet-800 ring-1 ring-violet-300",
};

function StatusBadge({ status }) {
  if (!status) return null;
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${BADGE_TONE[status] || BADGE_TONE.unannounced}`}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}

function SourceLine({ item, children }) {
  const text = children ?? sourceLine(item);
  if (!text) return null;
  return (
    <p className="mt-1 text-[11px] leading-4 text-slate-500">
      {text}
      {item?.sourceUrl ? (
        <>
          {" "}
          <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            출처
          </a>
        </>
      ) : null}
    </p>
  );
}

/** 한 행: 라벨 + 올해/내년 두 칸 */
function Row({ label, hint, left, right }) {
  return (
    <div className="border-t border-slate-100 py-4 first:border-t-0">
      <p className="text-xs font-bold text-slate-500">
        {label}
        {hint ? <span className="ml-1 font-normal text-slate-500">{hint}</span> : null}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <div className="min-w-0">{left}</div>
        <div className="min-w-0 border-l border-slate-100 pl-3">{right}</div>
      </div>
    </div>
  );
}

function Amount({ value, status, children }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`text-sm font-black md:text-base ${value === null ? "text-slate-500" : "text-slate-900"}`}>
          {value === null ? "미발표" : value}
        </span>
        <StatusBadge status={status} />
      </div>
      {children}
    </div>
  );
}

export default function RegistrationYearCompare({ rows, regions, dataDate }) {
  const params = useSearchParams();
  const { thisYear, nextYear } = COMPARE_YEARS;

  const initialTrim = TRIM_CATALOG.find((t) => t.trimId === params.get("trim")) || TRIM_CATALOG.find((t) => t.trimId === "my-rwd");
  const initialRegion = regions.some((r) => r.code === params.get("region")) ? params.get("region") : "1100";

  const [modelId, setModelId] = useState(initialTrim.modelId);
  const [trimId, setTrimId] = useState(initialTrim.trimId);
  const [regionCode, setRegionCode] = useState(initialRegion);
  const [extras, setExtras] = useState({ youth: false, lowIncome: false, conversion: false, multiChild: 0 });
  const [assume, setAssume] = useState(false);
  // 신청 상태는 브라우저 시각으로 판정(정적 페이지)
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);

  const trims = TRIM_CATALOG.filter((t) => t.modelId === modelId);
  const trim = TRIM_CATALOG.find((t) => t.trimId === trimId) || trims[0];
  const region = regions.find((r) => r.code === regionCode);

  const subsidy = useMemo(
    () =>
      rows.find((r) => r.local_code === regionCode && r.model === trim.csvModel) || {
        national_subsidy_manwon: 0,
        local_subsidy_manwon: 0,
        total_subsidy_manwon: 0,
      },
    [rows, regionCode, trim.csvModel]
  );

  const r = useMemo(
    () =>
      compareRegistrationYears({
        basePrice: trim.price,
        subsidy,
        extras,
        assumeSameSubsidy: assume,
        thisYear,
        nextYear,
      }),
    [trim.price, subsidy, extras, assume, thisYear, nextYear]
  );

  const T = r.thisYear;
  const N = r.nextYear;
  const extrasOn = T.extraStatus !== null;
  // 올해 신청이 마감된 지역이면 보조금 없이 낼 금액을 함께 보여준다
  const closedThisYear = resolveGroupStatus([regionCode], now) === APPLICATION_STATUS.CLOSED;
  const noSubsidyNote = (amount) =>
    closedThisYear ? (
      <p className="mt-1 text-[11px] font-semibold leading-4 text-red-700">
        신청 마감 지역 — 보조금을 받지 못하면 {approxMan(amount)}
      </p>
    ) : null;

  const selectModel = (id) => {
    setModelId(id);
    const first = TRIM_CATALOG.find((t) => t.modelId === id);
    if (first) setTrimId(first.trimId);
  };

  return (
    <div className="space-y-5">
      {/* ── 입력 ── */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <h2 className="text-base font-black text-slate-900">조건 선택</h2>

        <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="모델">
          {MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => selectModel(m.id)}
              aria-pressed={modelId === m.id}
              className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                modelId === m.id ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>

        <label className="mt-4 block text-xs font-bold text-slate-500">
          트림
          <select
            value={trim.trimId}
            onChange={(e) => setTrimId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900"
          >
            {trims.map((t) => (
              <option key={t.trimId} value={t.trimId}>
                {t.label} · {Math.round(t.price / 10000).toLocaleString()}만원
              </option>
            ))}
          </select>
        </label>

        <label className="mt-4 block text-xs font-bold text-slate-500">
          지역
          <select
            value={regionCode}
            onChange={(e) => setRegionCode(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900"
          >
            {regions.map((g) => (
              <option key={g.code} value={g.code}>
                {g.name}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="mt-4">
          <legend className="text-xs font-bold text-slate-500">추가 혜택 ({thisYear}년 기준)</legend>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
            {[
              ["youth", "청년 생애 첫 차"],
              ["lowIncome", "차상위 이하"],
              ["conversion", "내연차 전환지원금"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={extras[key]}
                  onChange={(e) => setExtras((x) => ({ ...x, [key]: e.target.checked }))}
                  className="h-4 w-4"
                />
                {label}
              </label>
            ))}
            <label className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
              다자녀
              <select
                value={extras.multiChild}
                onChange={(e) => setExtras((x) => ({ ...x, multiChild: Number(e.target.value) }))}
                className="ml-auto rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm"
              >
                <option value={0}>해당 없음</option>
                <option value={2}>2자녀</option>
                <option value={3}>3자녀</option>
                <option value={4}>4자녀 이상</option>
              </select>
            </label>
          </div>
        </fieldset>

        <label className="mt-4 flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50/60 px-3 py-3">
          <input type="checkbox" checked={assume} onChange={(e) => setAssume(e.target.checked)} className="mt-0.5 h-4 w-4" />
          <span className="text-sm text-slate-700">
            <b className="text-slate-900">{nextYear}년 보조금을 {thisYear}년과 같다고 가정</b>
            <span className="mt-0.5 block text-xs text-slate-500">
              {nextYear}년 차종별 보조금은 아직 발표되지 않았습니다. 켜면 {thisYear}년 금액에 {nextYear}년 국비 지급 비율(예고안)만 반영한 가정 값을 씁니다.
            </span>
          </span>
        </label>
      </section>

      {/* ── 기준 시점(결과 바로 위) ── */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-900">
        <b>기준은 계약일이 아니라 등록 시점입니다.</b> 보조금과 취득세는 차량 등록(취득) 시점의 제도를, 개별소비세는
        차량이 공장·보세구역에서 반출된 날의 제도를 따릅니다. {thisYear}년 열은 {thisYear}년 12월 31일까지 등록하는 경우입니다.
      </div>

      {/* ── 결과 ── */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6" aria-live="polite">
        <div className="grid grid-cols-2 gap-3 border-b border-slate-200 pb-3">
          <p className="text-sm font-black text-slate-900">{thisYear}년 등록</p>
          <p className="border-l border-slate-100 pl-3 text-sm font-black text-slate-900">{nextYear}년 등록</p>
        </div>

        <Row
          label="차량 가격"
          hint="(기본 차값, 부가세 포함)"
          left={<Amount value={approxMan(r.basePrice)} status={T.policy.exciseCap.status} />}
          right={
            <Amount value={approxMan(r.basePrice)} status={N.policy.exciseCap.status}>
              <p className="mt-1 text-[11px] leading-4 text-amber-800">
                개별소비세 감면 한도가 {Math.round(T.policy.exciseCap.value / 10000)}만원에서{" "}
                {Math.round(N.policy.exciseCap.value / 10000)}만원으로 줄어드는 안이 예고돼 차값이 달라질 수 있습니다(금액 미반영).
              </p>
              <SourceLine item={N.policy.exciseCap} />
            </Amount>
          }
        />

        <Row
          label="국비 지급 비율"
          left={
            <Amount value={ratioLabel(T.nationalRatio)} status={T.policy.nationalPriceRule.status}>
              <SourceLine item={T.policy.nationalPriceRule} />
            </Amount>
          }
          right={
            <Amount value={ratioLabel(N.nationalRatio)} status={N.policy.nationalPriceRule.status}>
              <SourceLine item={N.policy.nationalPriceRule} />
            </Amount>
          }
        />

        <Row
          label="보조금(국비+지방비)"
          hint={region ? `· ${region.name}` : ""}
          left={
            <Amount value={approxMan(T.subsidyWon)} status={T.subsidyStatus}>
              <div className="mt-1">
                <SubsidyStatusNotice codes={[regionCode]} variant="tag" />
              </div>
              <SourceLine>{`${T.policy.subsidyAmounts.note} · ${dataDate} 기준`}</SourceLine>
            </Amount>
          }
          right={
            <Amount value={N.subsidyWon === null ? null : approxMan(N.subsidyWon)} status={N.subsidyStatus}>
              <SourceLine>
                {N.subsidyStatus === "assumed"
                  ? `${thisYear}년과 같다고 가정한 값입니다(국비 지급 비율만 예고안 반영). 실제 금액은 발표 후 달라질 수 있습니다.`
                  : N.policy.subsidyAmounts.note}
              </SourceLine>
            </Amount>
          }
        />

        {extrasOn ? (
          <Row
            label="추가 혜택"
            left={<Amount value={approxMan(T.extraWon)} status={T.extraStatus} />}
            right={
              <Amount value={N.extraWon === null ? null : approxMan(N.extraWon)} status={N.extraStatus}>
                {N.extraStatus === "unannounced" ? <SourceLine>{N.policy.extraBenefits.note}</SourceLine> : null}
              </Amount>
            }
          />
        ) : null}

        <Row
          label="보조금 차감 차량가"
          left={<Amount value={approxMan(T.netPrice)} status={null}>{noSubsidyNote(r.basePrice)}</Amount>}
          right={<Amount value={N.netPrice === null ? null : approxMan(N.netPrice)} status={N.netPrice === null ? null : N.subsidyStatus} />}
        />

        <Row
          label="취득세"
          hint="(부가세 제외 차값 × 7% − 감면)"
          left={
            <Amount value={approxMan(T.acqTax[0].tax)} status={T.acqTax[0].status}>
              <p className="text-[11px] text-slate-500">{won(T.acqTax[0].tax)}</p>
              <SourceLine item={T.acqTax[0]} />
            </Amount>
          }
          right={
            <div className="space-y-3">
              {N.acqTax.map((s) => (
                <div key={s.id}>
                  <p className="text-[11px] font-bold text-slate-500">{s.label}</p>
                  <Amount value={approxMan(s.tax)} status={s.status}>
                    <p className="text-[11px] text-slate-500">{won(s.tax)}</p>
                    <SourceLine item={s} />
                  </Amount>
                </div>
              ))}
              <p className="text-[11px] leading-4 text-slate-500">확정되면 금액이 달라질 수 있습니다.</p>
            </div>
          }
        />

        <Row
          label="합계"
          hint="(보조금 차감 차량가 + 취득세)"
          left={<Amount value={approxMan(T.total)} status={null}>{noSubsidyNote(r.basePrice + T.acqTax[0].tax)}</Amount>}
          right={
            N.netPrice === null ? (
              <Amount value={null} status={null}>
                <SourceLine>보조금이 발표되지 않아 합계를 계산하지 않습니다.</SourceLine>
              </Amount>
            ) : (
              <div className="space-y-2">
                {r.scenarios.map((s) => (
                  <div key={s.id}>
                    <p className="text-[11px] font-bold text-slate-500">취득세 {s.label}</p>
                    <Amount value={approxMan(s.total)} status="assumed" />
                  </div>
                ))}
              </div>
            )
          }
        />
        <p className="mt-2 text-[11px] leading-4 text-slate-500">
          탁송료·등록 비용·보험료·할부 이자는 포함하지 않았습니다.
        </p>
      </section>

      {/* ── 차이 ── */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 md:p-6">
        <h2 className="text-base font-black text-slate-900">{nextYear}년에 등록하면 달라지는 금액</h2>
        <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
          {r.scenarios.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>취득세({s.label})</span>
              <b className="text-slate-900">{signedMan(s.acqTaxDiff)}</b>
              <StatusBadge status={s.status} />
            </li>
          ))}
          {r.scenarios[0].totalDiff !== null
            ? r.scenarios.map((s) => (
                <li key={`t-${s.id}`} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>합계(취득세 {s.label})</span>
                  <b className="text-slate-900">{signedMan(s.totalDiff)}</b>
                  <StatusBadge status="assumed" />
                </li>
              ))
            : (
              <li className="text-slate-500">
                보조금·추가 혜택: {nextYear}년 금액이 발표되지 않아 차이를 계산하지 않습니다.
              </li>
            )}
          <li className="text-slate-500">개별소비세: 감면 한도 축소(예고)로 차값이 달라질 수 있으나 금액에는 반영하지 않았습니다.</li>
        </ul>
        {r.priceNearThreshold ? (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">
            이 트림의 기본 차값은 {nextYear}년 국비 기준선({Math.round(r.priceNearThreshold.limit / 10000).toLocaleString()}만원)보다{" "}
            {Math.round(r.priceNearThreshold.gap / 10000).toLocaleString()}만원 낮습니다. 차값이 그 이상 오르면 국비 지급 비율이 낮아집니다.
          </p>
        ) : null}
      </section>
    </div>
  );
}
