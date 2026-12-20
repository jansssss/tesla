/**
 * Supabase 가이드의 공개 규칙. 관리자 API와 공개 조회가 같은 기준을 쓴다.
 * 사람이 검수했다는 표시(reviewed)가 없으면 초안으로만 저장되고 공개 조회에 걸리지 않는다.
 */

/** 공개 조회에 항상 붙이는 PostgREST 필터 */
export const PUBLIC_GUIDE_FILTER = "status=eq.published&reviewed=is.true";

/**
 * 검수 표시에 따른 저장 상태.
 * @param {unknown} reviewed 관리자가 검수 확인란을 켰는지. true일 때만 공개한다.
 * @param {string} today YYYY-MM-DD
 */
export function publicationFields(reviewed, today) {
  return reviewed === true
    ? { status: "published", reviewed: true, reviewed_at: today }
    : { status: "draft", reviewed: false, reviewed_at: null };
}

/** 한국 시각 기준 오늘(YYYY-MM-DD) */
export function todayInSeoul(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(now);
}

/** 컬럼이 없어서 실패한 저장인지(마이그레이션 전) */
export function isMissingColumnError(error) {
  return (
    !!error &&
    (error.code === "42703" ||
      error.code === "PGRST204" ||
      /column .* does not exist|find the '\w+' column/i.test(error.message || ""))
  );
}

export const MIGRATION_REQUIRED_MESSAGE =
  "DB에 검수 표시 컬럼이 없어 저장하지 않았습니다. supabase/migration-reviewed.sql을 먼저 실행하세요.";
