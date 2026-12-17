"use client";

import { useEffect, useState } from "react";
import {
  APPLICATION_STATUS,
  SUBSIDY_STATUS_YEAR,
  formatApplyEnd,
  getStatusEntry,
  resolveGroupStatus,
} from "@/lib/subsidyStatus";

/**
 * 지자체 보조금 신청 상태 표시. 보조금 금액 바로 위에 둔다.
 *
 * 정적 페이지라 빌드 시점과 열람 시점이 다를 수 있으므로, 첫 렌더는 저장된 상태로 그리고
 * 마운트 후 브라우저 시각(한국 시간 기준 종료 시각과 비교)으로 다시 판정한다.
 *
 * variant: "light"(기본, 흰 배경) | "dark"(히어로) | "tag"(작은 배지)
 * hideUnknown: '확인 필요'일 때 숨김(같은 화면에 이미 한 번 표시한 경우)
 */
export default function SubsidyStatusNotice({ codes, variant = "light", hideUnknown = false, className = "" }) {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);

  const list = (Array.isArray(codes) ? codes : [codes]).filter(Boolean);
  const status = resolveGroupStatus(list, now);
  if (hideUnknown && status === APPLICATION_STATUS.UNKNOWN) return null;

  const single = list.length === 1 ? getStatusEntry(list[0]) : null;
  const copy = buildCopy(status, single);
  const tone = TONES[status];

  if (variant === "tag") {
    return (
      <span
        className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${tone.tag} ${className}`}
        data-status={status}
      >
        {copy.short}
      </span>
    );
  }

  const box = variant === "dark" ? tone.dark : tone.light;
  return (
    <div role="status" data-status={status} className={`rounded-xl border px-4 py-3 ${box.wrap} ${className}`}>
      <p className={`text-sm font-black ${box.title}`}>{copy.title}</p>
      <p className={`mt-1 text-xs leading-5 ${box.body}`}>{copy.body}</p>
      {single?.noticeUrl ? (
        <p className={`mt-1 text-[11px] ${box.meta}`}>
          확인일 {single.checkedAt} ·{" "}
          <a href={single.noticeUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            공고 원문
          </a>
        </p>
      ) : null}
    </div>
  );
}

function buildCopy(status, entry) {
  const year = SUBSIDY_STATUS_YEAR;
  switch (status) {
    case APPLICATION_STATUS.CLOSED:
      return {
        short: "신청 마감",
        title: `${year}년 신청 마감`,
        body: entry?.applyEndAt
          ? `신청기간이 ${formatApplyEnd(entry.applyEndAt)}에 끝났습니다. 이 보조금은 지금 신청해 받을 수 있는 금액이 아닙니다.`
          : "신청기간이 끝났습니다. 이 보조금은 지금 신청해 받을 수 있는 금액이 아닙니다.",
      };
    case APPLICATION_STATUS.OPEN:
      return {
        short: "접수 중",
        title: "접수 중",
        body: entry?.applyEndAt
          ? `${formatApplyEnd(entry.applyEndAt)} 마감 예정입니다. 예산이 소진되면 일찍 마감될 수 있습니다.`
          : "예산이 소진되면 일찍 마감될 수 있습니다.",
      };
    case APPLICATION_STATUS.MIXED:
      return {
        short: "지역별 상태 다름",
        title: "지역마다 신청 상태가 다릅니다",
        body: "마감된 지역이 포함되어 있습니다. 내 주소지의 신청 상태를 지자체 공고에서 확인하세요.",
      };
    default:
      return {
        short: "신청 상태 확인 필요",
        title: "신청 상태 확인 필요",
        body: `이 지역의 ${year}년 접수 상태를 확인하지 못했습니다. 이 보조금을 지금 받을 수 있는지는 지자체 공고에서 확인하세요.`,
      };
  }
}

const TONES = {
  closed: {
    tag: "bg-red-600 text-white",
    light: { wrap: "border-red-200 bg-red-50", title: "text-red-700", body: "text-red-900/80", meta: "text-red-900/60" },
    dark: { wrap: "border-red-300/40 bg-red-500/20", title: "text-white", body: "text-red-50/90", meta: "text-red-50/70" },
  },
  open: {
    tag: "bg-emerald-600 text-white",
    light: { wrap: "border-emerald-200 bg-emerald-50", title: "text-emerald-800", body: "text-emerald-900/80", meta: "text-emerald-900/60" },
    dark: { wrap: "border-emerald-300/40 bg-emerald-500/15", title: "text-white", body: "text-emerald-50/90", meta: "text-emerald-50/70" },
  },
  mixed: {
    tag: "bg-amber-500 text-white",
    light: { wrap: "border-amber-200 bg-amber-50", title: "text-amber-800", body: "text-amber-900/80", meta: "text-amber-900/60" },
    dark: { wrap: "border-amber-300/40 bg-amber-500/15", title: "text-white", body: "text-amber-50/90", meta: "text-amber-50/70" },
  },
  unknown: {
    tag: "bg-slate-200 text-slate-700",
    light: { wrap: "border-slate-200 bg-slate-50", title: "text-slate-800", body: "text-slate-600", meta: "text-slate-500" },
    dark: { wrap: "border-white/20 bg-white/10", title: "text-white", body: "text-blue-100/80", meta: "text-blue-100/60" },
  },
};
