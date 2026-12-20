import { DataHeader, PlainTable, Section, SOURCE_URL, TextLink, dateKo, man } from "@/components/data/DataPageParts";
import { INTERVALS, SNAPSHOTS, changeKind, getCuts } from "@/lib/subsidyHistory";
import { TRIM_CATALOG } from "@/lib/regions";
import { getPolicyYear } from "@/lib/policyYears";
import { TRIM_PRICES } from "@/lib/vehicleData";
import { getNationalSubsidyManwon } from "@/lib/subsidy";

const URL = "https://www.paytesla.kr/subsidy/changes";
const FIRST = SNAPSHOTS[0].date;
const LAST = SNAPSHOTS.at(-1).date;

/** 2027년 목록을 직접 조회한 결과. 새 연도 금액이 올라오면 지운다. */
const NEXT_YEAR_CHECK = { date: "2026-12-20", text: "누리집에서 2027년 서울 금액을 조회했지만 아직 등록된 값이 없었습니다." };

export const metadata = {
  title: "2026 테슬라 보조금 변경 이력 — 언제, 어느 지역이, 얼마나 바뀌었나",
  description: `${FIRST}부터 ${LAST}까지 ${SNAPSHOTS.length}번 수집한 지자체별 보조금을 비교해 국비와 지방비가 바뀐 시기·지역·금액을 정리했습니다.`,
  alternates: { canonical: URL },
  openGraph: {
    title: "2026 테슬라 보조금 변경 이력",
    description: "국비와 지자체별 지방비가 바뀐 시기·지역·금액을 수집 자료로 비교합니다.",
    url: URL,
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
};

const KIND_TEXT = { up: "오름", down: "내림", filled: "새로 등록", cleared: "삭제됨" };
const KIND_CLASS = { up: "text-emerald-700", down: "text-red-700", filled: "text-tesla-blue", cleared: "text-slate-600" };

function Change({ change }) {
  const kind = changeKind(change);
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4">
      <span>{change.label}</span>
      <span className="tabular-nums text-tesla-ink">
        {kind === "filled" ? `${change.after}만원` : `${change.before} → ${change.after}만원`}{" "}
        <span className={`text-xs font-semibold ${KIND_CLASS[kind]}`}>{KIND_TEXT[kind]}</span>
      </span>
    </li>
  );
}

function Interval({ interval }) {
  const { from, to, national, itemChanges, regions, addedRegions } = interval;
  const quiet = !national.length && !itemChanges.length && !regions.length && !addedRegions.length;
  return (
    <li className="rounded-xl border border-tesla-line bg-white p-5 md:p-6">
      <h3 className="text-lg font-black text-tesla-ink">{dateKo(to)} 수집</h3>
      <p className="text-sm text-slate-600">{dateKo(from)} 자료와 비교</p>

      {quiet ? (
        <p className="mt-3 text-base leading-8 text-tesla-ink70">트림 6종의 국비와 지방비가 그대로였습니다.</p>
      ) : null}

      {national.length || itemChanges.length ? (
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-8 text-tesla-ink70">
          {national.map((n) => (
            <li key={n.trimId}>
              <strong className="text-tesla-ink">{n.label} 국비 {n.before} → {n.after}만원.</strong>{" "}
              {n.localFollowed > 0
                ? `지방비도 같은 비율로 따라 움직인 곳이 ${n.localFollowed}곳입니다.`
                : "지방비는 이때 함께 바뀌지 않았습니다."}
            </li>
          ))}
          {itemChanges.map((c) => (
            <li key={c.trimId}>
              {c.type === "added" ? (
                <>
                  <strong className="text-tesla-ink">{c.label} 등록.</strong> 국비 {c.national}만원으로 처음 올라왔습니다.
                </>
              ) : (
                <>
                  <strong className="text-tesla-ink">{c.label} 항목이 둘로 나뉨.</strong> 누리집이 &lsquo;{c.from}&rsquo;와 별도로 &lsquo;{c.item}&rsquo;를 올렸습니다.
                  이 사이트는 판매가가 적힌 항목(국비 {c.national}만원)을 씁니다. 항목이 달라 지방비 변화는 비교하지 않았습니다.
                </>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {addedRegions.length ? (
        <p className="mt-4 text-base leading-8 text-tesla-ink70">
          <strong className="text-tesla-ink">자료에 새로 들어온 지자체 {addedRegions.length}곳.</strong> {addedRegions.map((r) => r.name).join(", ")}
        </p>
      ) : null}

      {regions.length ? (
        <>
          <h4 className="mt-5 text-base font-bold text-tesla-ink">지방비가 바뀐 지자체 {regions.length}곳</h4>
          <ul className="mt-3 grid gap-x-8 gap-y-4 md:grid-cols-2">
            {regions.map((r) => (
              <li key={r.code} className="border-t border-slate-100 pt-3">
                <p className="text-sm font-bold text-tesla-ink">{r.displayName}</p>
                <ul className="mt-1 space-y-0.5 text-sm leading-6 text-tesla-ink70">
                  {r.changes.map((c) => (
                    <Change key={c.trimId} change={c} />
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </li>
  );
}

export default function SubsidyChangesPage() {
  const cuts = getCuts("my-rwd");
  const trimLabel = TRIM_CATALOG.find((t) => t.trimId === "my-rwd").label;
  const nationalCount = INTERVALS.reduce((s, i) => s + i.national.length, 0);
  const regionCount = new Set(INTERVALS.flatMap((i) => i.regions.map((r) => r.code))).size;
  const rule = getPolicyYear(2026).nationalPriceRule;
  const unlabeledLr = getNationalSubsidyManwon("Model 3 Premium Long Range RWD");
  const lrPrice = Math.round(TRIM_PRICES["m3-lr"] / 10000);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: "https://www.paytesla.kr" },
      { "@type": "ListItem", position: 2, name: "전국 보조금 표", item: "https://www.paytesla.kr/subsidy/data" },
      { "@type": "ListItem", position: 3, name: "변경 이력", item: URL },
    ],
  };

  return (
    <main className="page bg-tesla-mist/40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <DataHeader title="2026년 테슬라 보조금 변경 이력">
        <p>
          보조금은 연초 공고 뒤에도 바뀝니다. {dateKo(FIRST)}부터 {dateKo(LAST)}까지 {SNAPSHOTS.length}번 수집한 자료를 차례로 비교했더니
          국비가 {nationalCount}번, 지방비가 {regionCount}개 지자체에서 바뀌었습니다.
        </p>
        <p className="text-sm leading-7">
          날짜는 이 사이트가 수집한 날입니다. 실제로 바뀐 날은 두 수집일 사이의 어느 날이며, 시행일은 지자체 공고에서 확인해야 합니다.
        </p>
      </DataHeader>

      <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 md:px-8 md:py-14">
        <Section id="cuts" title={`지방비가 10% 넘게 내려간 ${cuts.length}곳`}>
          <p>
            {trimLabel} 기준입니다. 처음 금액으로 예산을 짰는데 금액이 내려간 뒤에 보조금을 받았다면 그만큼 돈이 더 듭니다.
            {cuts[0] ? ` 가장 많이 내려간 곳은 ${cuts[0].name}으로, ${cuts[0].before}만원이 ${cuts[0].after}만원이 됐습니다.` : ""}
          </p>
          <PlainTable
            caption={`${trimLabel} 지방비가 10% 넘게 내려간 지자체`}
            head={["지자체", "처음 수집한 금액", "마지막 금액", "내려간 폭", "확인한 수집일"]}
            rows={cuts.map((c) => [c.name, man(c.before), man(c.after), `${c.before - c.after}만원 (${Math.round(c.dropRate * 100)}%)`, c.seenBy])}
          />
        </Section>

        <Section id="timeline" title="수집일별 변경 내용">
          <p className="text-sm leading-7">{dateKo(NEXT_YEAR_CHECK.date)}: {NEXT_YEAR_CHECK.text}</p>
          <ol className="space-y-4">
            {INTERVALS.map((i) => (
              <Interval key={i.to} interval={i} />
            ))}
          </ol>
        </Section>

        <Section id="m3lr" title="Model 3 Long Range 국비가 절반인 이유">
          <p>
            2026년 지침은 기본가격이 {man(rule.fullBelow / 10000)} 미만이면 국비를 전액, {man(rule.halfBelow / 10000)} 미만이면 절반만 줍니다. Model 3 Long Range의
            판매가는 {man(lrPrice)}이라 절반 구간입니다.{" "}
            {unlabeledLr ? `누리집에는 판매가 표기가 없는 ${unlabeledLr}만원짜리 항목도 함께 올라와 있으니, 직접 조회할 때는 이름에 판매가가 붙은 항목을 보세요.` : ""}
          </p>
          <p>
            2027년 기준선은 낮아질 예정입니다.{" "}
            <TextLink href="/calc/registration-year-compare">올해·내년 등록 비교</TextLink>에 확정된 것과 예고 단계인 것을 나눠 적어 두었습니다.
          </p>
        </Section>

        <Section id="read" title="이력을 읽는 법">
          <ul className="list-disc space-y-2 pl-5">
            <li>1만원 차이는 정책이 바뀐 것이 아니라 반올림이나 입력 수정일 수 있습니다. 원인을 확인하지 못해 그대로 적었습니다.</li>
            <li>&lsquo;새로 등록&rsquo;은 0원이던 칸에 금액이 들어온 경우입니다. 그 전에 보조금이 없었다는 뜻은 아닙니다.</li>
            <li>국비가 바뀌어 지방비가 같은 비율로 움직인 곳은 지역 변경으로 세지 않았습니다.</li>
            <li>수집하지 않은 기간에 올랐다가 되돌아온 금액은 이 기록에 남지 않습니다.</li>
          </ul>
          <p>
            원자료는 <TextLink href={SOURCE_URL} external>무공해차 통합누리집 지자체별 차종 보조금</TextLink>입니다. 현재 금액은{" "}
            <TextLink href="/subsidy/data">전국 보조금 표</TextLink>에서 볼 수 있습니다.
          </p>
        </Section>
      </div>
    </main>
  );
}
