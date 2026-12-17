"use client";

import { formatWon } from "@/lib/quoteCalculations";

const STATUS_URL = "https://ev.or.kr/nportal/buySupprt/initSubsidyPaymentCheckAction.do";

/**
 * 보조금을 받을 때 / 못 받을 때 나란히 비교(견적 요약 안, 어두운 배경).
 * 신청 마감 지역이면 '못 받을 때'를 먼저(왼쪽) 보여준다.
 *
 * @param {{with:object, without:object, diff:object}} result calcWithWithoutSubsidy() 결과
 * @param {boolean} closed 신청 마감 지역 여부
 * @param {boolean} hasExtra 추가 혜택이 포함됐는지(설명 문구용)
 */
export default function SubsidyWithWithoutCard({ result, closed = false, hasExtra = false }) {
  const columns = [
    { key: "with", title: "보조금 받을 때", data: result.with, tone: "text-green-400" },
    { key: "without", title: "보조금 못 받을 때", data: result.without, tone: "text-white" },
  ];
  if (closed) columns.reverse();

  const rows = [
    ["차량 가격", "price"],
    ["할부 원금", "principal"],
    ["월 납입금", "monthly"],
  ];

  return (
    <section aria-label="보조금을 받을 때와 못 받을 때 비교" className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 md:p-4">
      <p className="text-xs font-bold text-gray-300 md:text-sm">예산이 소진되면?</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {columns.map((c, i) => (
          <div
            key={c.key}
            data-column={c.key}
            className={`rounded-lg px-2.5 py-2 ${i === 0 ? "bg-white/10 ring-1 ring-white/20" : "bg-black/20"}`}
          >
            <p className="text-[11px] font-bold text-gray-300">{c.title}</p>
            <dl className="m-0 mt-1.5 space-y-1">
              {rows.map(([label, field]) => (
                <div key={field}>
                  <dt className="text-[10px] text-gray-500">{label}</dt>
                  <dd className={`m-0 text-xs font-bold md:text-sm ${field === "monthly" ? c.tone : "text-white"}`}>
                    {formatWon(c.data[field])}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-[11px] leading-5 text-gray-400">
        못 받으면 차량 가격이 <b className="text-white">{formatWon(result.diff.price)}</b>, 월 납입금이{" "}
        <b className="text-white">{formatWon(result.diff.monthly)}</b> 늘어납니다.
        {hasExtra ? " 추가 혜택도 같은 보조금 사업이라 함께 빠진 금액입니다." : ""}
      </p>
      <a
        href={STATUS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 inline-block text-[11px] font-semibold text-blue-300 underline underline-offset-2"
      >
        지자체별 잔여 물량은 무공해차 통합누리집에서 확인
      </a>
    </section>
  );
}
