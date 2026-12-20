import Link from "@/components/AppLink";

/**
 * 내린 글 상단 안내. 검색엔진에는 noindex이고, 예전 링크로 들어온 사람에게 최신 페이지를 알려 준다.
 * @param {{ to: string|null }} props to - 같은 질문에 답하는 페이지 경로. 없으면 안내 문구만 보여 준다.
 */
export default function RetiredNotice({ to }) {
  return (
    <aside className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950">
      <p className="font-bold">더 이상 갱신하지 않는 글입니다.</p>
      <p className="mt-1">
        가격·보조금·요금은 지금과 다를 수 있습니다.
        {to ? (
          <>
            {" "}
            <Link href={to} className="font-semibold underline">
              최신 내용을 다루는 페이지로 이동
            </Link>
          </>
        ) : null}
      </p>
    </aside>
  );
}
