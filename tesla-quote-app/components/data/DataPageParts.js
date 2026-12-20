import Link from "@/components/AppLink";

/** 데이터 허브 페이지(/subsidy/data, /subsidy/changes) 공용 조각 */

export const SOURCE_URL = "https://ev.or.kr/nportal/buySupprt/initPsLocalCarPirceAction.do";
export const STATUS_URL = "https://ev.or.kr/nportal/buySupprt/initSubsidyPaymentCheckAction.do";

export const man = (n) => `${Number(n).toLocaleString("ko-KR")}만원`;

/** 받침에 맞는 조사를 붙인다. josa("하남시", "은/는") → "하남시는" */
export function josa(word, pair) {
  const [closed, open] = pair.split("/");
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return word + (code >= 0 && code <= 11171 && code % 28 === 0 ? open : closed);
}

/** '2026-12-20' → '2026년 12월 20일' */
export function dateKo(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

export function DataHeader({ title, children }) {
  return (
    <header className="border-b border-tesla-line bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10 md:px-8 md:py-14">
        <h1 className="text-balance break-keep text-[28px] font-black leading-tight tracking-tight text-tesla-ink md:text-[40px]">{title}</h1>
        <div className="mt-4 max-w-3xl space-y-3 break-keep text-base leading-8 text-tesla-ink70">{children}</div>
      </div>
    </header>
  );
}

export function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="break-keep text-xl font-black tracking-tight text-tesla-ink md:text-2xl">{title}</h2>
      <div className="mt-4 space-y-4 break-keep text-base leading-8 text-tesla-ink70">{children}</div>
    </section>
  );
}

/** head: 열 이름, rows: 셀 배열. 첫 열은 행 제목, 나머지는 숫자 정렬 */
export function PlainTable({ caption, head, rows }) {
  return (
    <div className="relative overflow-x-auto rounded-xl border border-tesla-line bg-white" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[480px] text-sm leading-6">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50">
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={`whitespace-nowrap px-4 py-2.5 font-semibold text-tesla-ink ${i ? "text-right" : "text-left"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells) => (
            <tr key={cells[0]} className="border-t border-slate-100">
              {cells.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="px-4 py-2.5 text-left font-semibold text-tesla-ink">
                    {c}
                  </th>
                ) : (
                  <td key={i} className="px-4 py-2.5 text-right tabular-nums text-tesla-ink70">
                    {c}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TextLink({ href, children, external = false }) {
  const className = "font-semibold text-tesla-blue underline underline-offset-4 hover:text-tesla-blueDark";
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
