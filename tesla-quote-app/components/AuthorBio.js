import Link from "@/components/AppLink";

/**
 * AuthorBio — 운영자(jans) 저자 박스
 *
 * 실명 대신 필명 "jans"로 운영 주체를 표기합니다.
 * reviewedAt에는 운영자가 직접 검수한 날짜만 넘깁니다(lib/contentStatus.js의 HUMAN_REVIEWED).
 * 수정일이나 자동으로 찍은 날짜를 넘기지 않습니다.
 */
export default function AuthorBio({ reviewedAt, sourceCount = 0 }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 md:p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-900 text-base font-black text-white">
          js
        </div>
        <div>
          <p className="text-sm font-black text-slate-900">
            jans
            <span className="ml-1.5 text-xs font-medium text-slate-500">· 운영자</span>
          </p>
          <p className="mt-1.5 text-xs leading-6 text-slate-600 md:text-sm">
            전기차를 직접 사서 타는 직장인입니다. 글 초안을 만들 때 AI 도구를 함께 씁니다.
            직접 읽고 출처와 대조한 글에만 검수일을 적습니다.
          </p>
          {reviewedAt || sourceCount > 0 ? (
            <p className="mt-2 text-[11px] font-medium text-slate-500">
              {reviewedAt ? `운영자 직접 검수 ${reviewedAt}` : ""}
              {reviewedAt && sourceCount > 0 ? " · " : ""}
              {sourceCount > 0 ? `참고한 출처 ${sourceCount}개` : ""}
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-x-3 text-xs font-semibold">
            <Link href="/about" className="inline-block py-1 text-blue-600 transition hover:text-blue-700">
              운영자 소개 →
            </Link>
            <Link href="/editorial-policy" className="inline-block py-1 text-blue-600 transition hover:text-blue-700">
              작성·검수 기준 →
            </Link>
            <Link href="/data-sources" className="inline-block py-1 text-blue-600 transition hover:text-blue-700">
              계산 데이터 출처 →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
