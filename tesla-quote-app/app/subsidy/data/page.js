import SubsidyMatrix from "@/components/data/SubsidyMatrix";
import { DataHeader, PlainTable, Section, SOURCE_URL, STATUS_URL, TextLink, dateKo, josa, man } from "@/components/data/DataPageParts";
import { loadSubsidySnapshot } from "@/lib/subsidy";
import { METRO_REGIONS, displayRegionName } from "@/lib/regions";
import {
  buildMunicipalRows,
  groupByRatio,
  localRangeByTrim,
  nationalByTrim,
  summarizeByMetro,
} from "@/lib/subsidyTable";
import { formatApplyEnd } from "@/lib/subsidyStatus";
import statusData from "@/data/subsidy-status.json";

const URL = "https://www.paytesla.kr/subsidy/data";

function load() {
  const snapshot = loadSubsidySnapshot();
  const table = buildMunicipalRows(snapshot.rows, snapshot.regions);
  return { dataDate: snapshot.dataDate, table, trims: nationalByTrim(table), ranges: localRangeByTrim(table) };
}

export function generateMetadata() {
  const { table, dataDate } = load();
  const title = `2026 전국 테슬라 보조금 표 — ${table.length}개 지자체 Model 3·Y 금액`;
  const description = `시·군까지 나눈 ${table.length}개 지자체의 테슬라 국비·지방비를 트림 6종별로 한 표에서 비교합니다. 무공해차 통합누리집 ${dataDate} 수집 자료입니다.`;
  return {
    title,
    description,
    alternates: { canonical: URL },
    openGraph: { title, description, url: URL, siteName: "하우머치 테슬라", locale: "ko_KR", type: "website" },
  };
}

const names = (list) => list.map((r) => displayRegionName(r.code, r.name)).join(", ");

export default function SubsidyDataPage() {
  const { dataDate, table, trims, ranges } = load();

  const trim = trims.find((t) => t.trimId === "my-rwd");
  const range = ranges.find((r) => r.trimId === "my-rwd");
  const priceMan = Math.round(trim.price / 10000);
  const net = (local) => priceMan - trim.national - local;
  const top = range.maxRegions[0];
  const seoul = table.find((r) => r.code === "1100");
  const seoulLocal = seoul.cells["my-rwd"].local;

  const uniformCount = table.filter((r) => r.uniform).length;
  const mixed = table.filter((r) => !r.uniform);
  const reversed = table.filter((r) => r.cells["m3-rwd"].local > r.cells["my-rwd"].local);
  const groups = groupByRatio(table);
  const metros = summarizeByMetro(table);
  const missing = ranges.filter((r) => r.missing.length > 0);

  // 서울과 트림 6종 금액이 모두 같은 특·광역시
  const sameAsSeoul = METRO_REGIONS.filter((m) => m.type === "si" && m.slug !== "seoul").filter((m) => {
    const row = table.find((r) => r.code === m.representativeCode);
    return trims.every((t) => row.cells[t.trimId].local === seoul.cells[t.trimId].local);
  });

  // 같은 도 안에서 차이가 가장 큰 곳
  const widest = [...metros].sort((a, b) => b.max - b.min - (a.max - a.min))[0];
  const gyeonggi = table.filter((r) => r.metro === "gyeonggi");
  const gLow = gyeonggi.reduce((a, b) => (b.cells["my-rwd"].local < a.cells["my-rwd"].local ? b : a));
  const gHigh = gyeonggi.reduce((a, b) => (b.cells["my-rwd"].local > a.cells["my-rwd"].local ? b : a));

  const matrixRows = table.map((r) => ({
    code: r.code,
    name: r.name,
    metro: r.metro,
    ratio: r.ratioText,
    cells: trims.map(({ trimId }) => {
      const c = r.cells[trimId];
      return c.local === null ? null : [c.local, c.total];
    }),
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dataset",
        name: "2026년 전국 지자체별 테슬라 전기차 보조금",
        description: `${table.length}개 지자체의 테슬라 Model 3·Model Y 트림 6종 국비·지방비(만원).`,
        url: URL,
        dateModified: dataDate,
        temporalCoverage: "2026",
        spatialCoverage: "대한민국",
        isBasedOn: SOURCE_URL,
        isAccessibleForFree: true,
        creator: { "@type": "Organization", name: "하우머치 테슬라", url: "https://www.paytesla.kr" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "홈", item: "https://www.paytesla.kr" },
          { "@type": "ListItem", position: 2, name: "전국 보조금 표", item: URL },
        ],
      },
    ],
  };

  return (
    <main className="page bg-tesla-mist/40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <DataHeader title={`전국 ${table.length}개 지자체 테슬라 보조금`}>
        <p>
          국비는 어디서나 같지만 지방비는 시·군마다 다릅니다. {trim.label}의 지방비는 {man(range.min)}부터{" "}
          {man(range.max)}까지 벌어집니다. 무공해차 통합누리집에 등록된 금액을 {dateKo(dataDate)}에 수집해 그대로 옮겼습니다.
        </p>
        <p className="text-sm leading-7">
          2026년 신청이 끝난 지역이 있습니다. 표의 금액은 등록된 지급 단가이며, 지금 신청할 수 있다는 뜻이 아닙니다. 접수 여부는{" "}
          <TextLink href={STATUS_URL} external>누리집 지급현황</TextLink>에서 주소지를 골라 확인하세요.
        </p>
      </DataHeader>

      <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 md:px-8 md:py-14">
        <section aria-labelledby="matrix-title">
          <h2 id="matrix-title" className="text-xl font-black tracking-tight text-tesla-ink md:text-2xl">
            지자체별 국비 + 지방비
          </h2>
          <p className="mb-5 mt-3 text-base leading-8 text-tesla-ink70">
            큰 숫자가 국비와 지방비를 더한 금액입니다. 지역 이름을 누르면 그 지역이 선택된 계산기가 열립니다.
            지방비가 등록되지 않은 칸은 비워 두었습니다.
          </p>
          <SubsidyMatrix
            rows={matrixRows}
            trims={trims.map(({ trimId, label, national }) => ({ trimId, label, national }))}
            metros={METRO_REGIONS.map(({ slug, shortName, name, type }) => ({ slug, shortName, name, single: type === "si" }))}
          />
        </section>

        <Section id="ratio" title="지방비는 대부분 국비의 일정 비율입니다">
          <p>
            {table.length}곳 중 {uniformCount}곳은 트림이 달라도 지방비가 국비의 같은 비율입니다. 서울은 {seoul.ratioText}라서 국비{" "}
            {man(seoul.cells["my-lr"].national)}인 Model Y Long Range에 {man(seoul.cells["my-lr"].local)}, 국비 {man(trim.national)}인{" "}
            {trim.label}에 {man(seoulLocal)}을 줍니다. 그래서 국비가 큰 트림일수록 지역 간 차이도 커집니다.
          </p>
          <PlainTable
            caption="지방비 비율별 지자체"
            head={["지방비 ÷ 국비", "지자체 수", "해당 지역"]}
            rows={groups
              .filter((g) => g.regions.length >= 3)
              .map((g) => [
                `${g.ratio}%`,
                `${g.regions.length}곳`,
                <span key="r" className="block min-w-[260px] whitespace-normal text-left">{names(g.regions)}</span>,
              ])}
          />
          <p className="text-sm leading-7">세 곳 이상이 같은 비율을 쓰는 경우만 적었습니다. 나머지 지역의 비율은 위 표의 &lsquo;지방비 비율&rsquo; 열에 있습니다.</p>
        </Section>

        <Section id="exceptions" title={`트림에 따라 비율이 달라지는 ${mixed.length}곳`}>
          <p>
            {names(mixed)}에서는 트림마다 비율이 다릅니다. 이런 곳에서는 서울 기준으로 트림을 비교한 글을 그대로 믿으면 안 됩니다.
          </p>
          {reversed.length > 0 ? (
            <p>
              특히 {reversed.length}곳은 국비가 더 적은 Model 3 RWD에 {trim.label}보다 지방비를 더 많이 줍니다.{" "}
              {reversed
                .map((r) => `${displayRegionName(r.code, r.name)} ${r.cells["m3-rwd"].local}만원 대 ${r.cells["my-rwd"].local}만원`)
                .join(", ")}
              입니다.
            </p>
          ) : null}
        </Section>

        <Section id="metro" title="시·도별로 보면">
          <p>
            {sameAsSeoul.map((m) => m.shortName).join("·")} {sameAsSeoul.length}곳은 서울과 트림 6종 금액이 모두 같습니다. 큰 차이는 도 안에서 납니다.{" "}
            {josa(widest.metro.name, "은/는")} {trim.label} 지방비가{" "}
            {man(widest.min)}인 곳과 {man(widest.max)}인 곳이 함께 있습니다.
          </p>
          <PlainTable
            caption={`시·도별 ${trim.label} 지방비 범위`}
            head={["시·도", "지자체 수", `${trim.label} 지방비`, "가장 흔한 비율"]}
            rows={metros.map((m) => [
              m.metro.shortName,
              `${m.count}곳`,
              m.min === m.max ? man(m.min) : `${m.min.toLocaleString("ko-KR")}~${man(m.max)}`,
              m.count === 1 ? `${m.modeRatio}%` : `${m.modeRatio}% (${m.modeCount}곳)`,
            ])}
          />
        </Section>

        <Section id="examples" title="같은 차, 주소만 다를 때">
          <p>
            <strong className="text-tesla-ink">서울, {displayRegionName(top.code, top.name)}.</strong> {trim.label} 출고가는 {man(priceMan)}입니다. 서울은
            국비 {trim.national}만원과 지방비 {seoulLocal}만원을 빼서 {man(net(seoulLocal))}, {josa(top.name, "은/는")} 국비 {trim.national}만원과 지방비 {range.max}만원을
            빼서 {man(net(range.max))}입니다. 차이 {man(range.max - seoulLocal)}은 모두 지방비에서 나옵니다.
          </p>
          <p>
            <strong className="text-tesla-ink">경기도 {gLow.name}, 경기도 {gHigh.name}.</strong> 같은 도라도 {josa(gLow.name, "은/는")} 지방비{" "}
            {man(gLow.cells["my-rwd"].local)}으로 {man(net(gLow.cells["my-rwd"].local))}, {josa(gHigh.name, "은/는")} {man(gHigh.cells["my-rwd"].local)}으로{" "}
            {man(net(gHigh.cells["my-rwd"].local))}입니다. &lsquo;경기도 보조금&rsquo;이라는 하나의 금액은 없습니다.
          </p>
          <p className="text-sm leading-7">취득세·등록비·보험료·옵션은 넣지 않았습니다. 월 납입금까지 보려면 <TextLink href="/subsidy">보조금 계산기</TextLink>에서 지역을 고르세요.</p>
        </Section>

        <Section id="status" title="접수 상태를 공고로 확인한 곳">
          <p>
            공고 원문을 직접 읽은 지자체만 적습니다. 여기에 없는 곳은 마감 여부를 확인하지 못한 것이며, 접수 중이라는 뜻이 아닙니다.
          </p>
          <ul className="space-y-3">
            {Object.entries(statusData.regions).map(([code, s]) => (
              <li key={code} className="rounded-xl border border-tesla-line bg-white p-5 text-sm leading-7">
                <p className="text-base font-bold text-tesla-ink">
                  {s.name} {s.status === "closed" ? "마감" : "접수 공고 확인"}
                  {s.applyEndAt ? ` (신청 종료 ${formatApplyEnd(s.applyEndAt)})` : ""}
                </p>
                <p className="mt-1">{s.memo}</p>
                <p className="mt-1">
                  <TextLink href={s.noticeUrl} external>{s.noticeTitle}</TextLink> · {s.checkedAt} 확인
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="limits" title="표를 쓰기 전에">
          <ul className="list-disc space-y-2 pl-5">
            <li>신청자의 주소지(법인은 사업장) 금액을 봐야 합니다. 지자체마다 거주 요건이 있어 금액이 큰 지역을 골라 신청할 수는 없습니다.</li>
            <li>청년·다자녀·전환지원금 같은 추가 지원은 사람마다 달라 넣지 않았습니다.</li>
            <li>예산이 떨어지면 단가가 남아 있어도 받을 수 없습니다. 이 사이트는 남은 물량을 수집하지 않습니다.</li>
            {missing.map((m) => (
              <li key={m.trimId}>
                {m.label}은 {names(m.missing)} {m.missing.length}곳의 지방비가 0원으로 올라와 있습니다. 아직 입력되지 않은 값으로 보고 비워 두었습니다.
              </li>
            ))}
            <li>단종되었거나 2027년형으로 따로 등록된 항목은 뺐습니다. 현재 사이트에서 다루는 트림 6종만 담았습니다.</li>
          </ul>
        </Section>

        <Section id="source" title="출처와 갱신">
          <p>
            <TextLink href={SOURCE_URL} external>무공해차 통합누리집 지자체별 차종 보조금</TextLink>을 지자체마다 조회해 저장합니다. 한국환경공단(국비 전용) 행은 뺐고,
            금액은 고치지 않습니다. 수집할 때마다 이전 자료와 비교해 바뀐 금액을 <TextLink href="/subsidy/changes">보조금 변경 이력</TextLink>에 남깁니다.
          </p>
          <p>
            출고가는 테슬라 홈페이지에서 따로 확인한 값입니다. 신청 순서는 <TextLink href="/guides/tesla-subsidy-apply-guide">보조금 신청 순서</TextLink>에서 볼 수 있습니다.
          </p>
        </Section>
      </div>
    </main>
  );
}
