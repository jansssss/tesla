/**
 * 지자체 보조금 신청 상태 — data/subsidy-status.json 하나에서 읽는다.
 *
 * - 공고로 확인한 지역만 데이터에 있다. 없는 지역은 추측하지 않고 'unknown'(확인 필요).
 * - 'open' 상태라도 신청 종료 시각이 지나면 'closed'로 판정한다(한국 시간 기준).
 * - 페이지는 정적으로 빌드되므로 시각 비교는 브라우저에서 한다(SubsidyStatusNotice).
 *   now를 넘기지 않으면 저장된 상태만 보고 판정한다.
 */
import statusData from "../data/subsidy-status.json";

export const APPLICATION_STATUS = {
  OPEN: "open",
  CLOSED: "closed",
  UNKNOWN: "unknown",
  MIXED: "mixed",
};

export const SUBSIDY_STATUS_YEAR = statusData.year;

const DAY_MS = 24 * 60 * 60 * 1000;

/** @returns {object|null} 지역 코드의 상태 항목 */
export function getStatusEntry(code, data = statusData) {
  return (code && data.regions?.[code]) || null;
}

/** 신청 종료 시각(ms). 날짜만 있으면 그날 24시(KST). */
export function applyEndInstant(applyEndAt) {
  if (!applyEndAt) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(applyEndAt)) {
    return Date.parse(`${applyEndAt}T00:00:00+09:00`) + DAY_MS;
  }
  const t = Date.parse(applyEndAt);
  return Number.isFinite(t) ? t : null;
}

/**
 * @param {object|null} entry 상태 항목
 * @param {Date|null} [now] 현재 시각. null이면 시각 비교를 하지 않는다.
 */
export function resolveApplicationStatus(entry, now = null) {
  if (!entry) return APPLICATION_STATUS.UNKNOWN;
  if (entry.status === APPLICATION_STATUS.CLOSED) return APPLICATION_STATUS.CLOSED;
  if (entry.status === APPLICATION_STATUS.OPEN) {
    const end = applyEndInstant(entry.applyEndAt);
    if (now && end !== null && now.getTime() >= end) return APPLICATION_STATUS.CLOSED;
    return APPLICATION_STATUS.OPEN;
  }
  return APPLICATION_STATUS.UNKNOWN;
}

/** 여러 지역(도 단위 페이지, 동률 지역 묶음)의 상태를 하나로 요약한다. */
export function resolveGroupStatus(codes, now = null, data = statusData) {
  const list = [...new Set(codes || [])];
  if (list.length === 0) return APPLICATION_STATUS.UNKNOWN;
  const statuses = new Set(list.map((c) => resolveApplicationStatus(getStatusEntry(c, data), now)));
  return statuses.size === 1 ? [...statuses][0] : APPLICATION_STATUS.MIXED;
}

/** 'YYYY-MM-DDTHH:mm' → 'M월 D일 HH:mm', 날짜만 있으면 'M월 D일' */
export function formatApplyEnd(applyEndAt) {
  if (!applyEndAt) return "";
  const m = applyEndAt.match(/^\d{4}-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!m) return applyEndAt;
  const date = `${Number(m[1])}월 ${Number(m[2])}일`;
  return m[3] ? `${date} ${m[3]}:${m[4]}` : date;
}
