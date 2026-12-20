import { ArticleBody, DataHeader, Section, SOURCE_URL, TextLink, TextTable, dateKo } from "@/components/data/DataPageParts";
import { ACQ_TAX_SOURCES } from "@/lib/acquisitionTax";
import { pageIndexing } from "@/lib/indexing";
import { FUEL_PRICE, PUBLIC_CHARGE_RATES } from "@/lib/calcExtra";
import { SNAPSHOTS } from "@/lib/subsidyHistory";
import { VEHICLE_DATA_VERIFIED_AT } from "@/lib/vehicleData";
import statusData from "@/data/subsidy-status.json";

const STATUS_CHECKED_AT = Object.values(statusData.regions).map((r) => r.checkedAt).sort().at(-1);
const shortDate = (iso) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8))}일`;

export const metadata = {
  title: "콘텐츠 정책",
  description: "하우머치 테슬라가 근거로 쓰는 자료, 글을 공개하기 전에 확인하는 것, 작성일·수정일·검수일의 뜻, 자료를 다시 모으는 때와 오류를 고치는 절차입니다.",
  ...pageIndexing("/editorial-policy"),
};

export default function EditorialPolicyPage() {
  return (
    <main className="page bg-tesla-mist/40">
      <DataHeader title="콘텐츠 정책">
        <p>
          차값과 보조금은 몇 만원만 틀려도 구매 예산이 어긋납니다. 그래서 금액마다 어디에서 가져왔는지, 언제 확인했는지를 적고, 확인하지 못한
          것은 비워 둡니다.
        </p>
      </DataHeader>

      <ArticleBody>
        <Section id="responsibility" title="누가 쓰고 책임지나">
          <p>
            운영자 <strong className="text-tesla-ink">jans</strong>가 주제를 정하고 내용에 책임을 집니다. 자동차 제조사, 판매사, 금융사의 요청을 받아
            글을 쓰지 않습니다. 광고를 싣더라도 계산 결과와 글의 결론은 바꾸지 않습니다. 운영자가 어떤 사람인지는{" "}
            <TextLink href="/about">사이트 소개</TextLink>에 있습니다.
          </p>
          <p>
            이 사이트는 Tesla, Inc. 및 테슬라코리아와 무관한 독립 정보 사이트입니다.
          </p>
        </Section>

        <Section id="sources" title="무엇을 근거로 쓰나">
          <TextTable
            caption="항목별 근거 자료와 마지막 확인일"
            head={["항목", "근거", "마지막 확인"]}
            rows={[
              ["국비·지방비", <TextLink key="a" href={SOURCE_URL} external>무공해차 통합누리집 지자체 차종별 보조금</TextLink>, dateKo(SNAPSHOTS.at(-1).date)],
              ["접수·마감 여부", "시청 공고 원문을 확인한 지역만 표시", dateKo(STATUS_CHECKED_AT)],
              ["출고가·주행거리", <TextLink key="b" href="https://www.tesla.com/ko_kr" external>테슬라 코리아 공식 홈페이지</TextLink>, dateKo(VEHICLE_DATA_VERIFIED_AT)],
              ["취득세·자동차세", <TextLink key="c" href={ACQ_TAX_SOURCES[1].url} external>국가법령정보센터의 지방세 관련 법령</TextLink>, "2026년 12월 17일"],
              ["충전 단가", "기후에너지환경부 공공충전요금", dateKo(PUBLIC_CHARGE_RATES.checkedAt)],
              ["휘발유 단가", "한국석유공사 오피넷 전국 평균", dateKo(FUEL_PRICE.checkedAt)],
            ]}
          />
          <p>
            정부 발표를 언론 보도로 확인한 경우에는 보도를 출처로 적습니다. 커뮤니티 후기나 블로그 글은 금액의 근거로 쓰지 않습니다.
          </p>
        </Section>

        <Section id="process" title="글을 공개하기 전에 하는 일">
          <ol className="list-decimal space-y-2 pl-5">
            <li>구매자가 결정해야 할 질문 하나를 정합니다. 이미 답한 글이나 계산기가 있으면 새로 쓰지 않고 그쪽을 고칩니다.</li>
            <li>법령, 정부 안내, 지자체 공고, 제조사 페이지에서 조건과 예외를 확인합니다.</li>
            <li>금액은 사이트의 보조금 자료와 계산식으로 만들고, 어떤 조건으로 계산했는지 함께 적습니다.</li>
            <li>출처 링크가 있는지, 내부 링크가 깨지지 않았는지, 과장된 표현이 없는지 프로그램으로 검사합니다.</li>
            <li>운영자가 화면에 나온 글을 처음부터 끝까지 읽고 출처와 대조합니다. 이 단계를 마친 글에 검수일을 적습니다.</li>
          </ol>
          <p>
            초안을 만들 때 AI 도구를 씁니다. 4번의 자동 검사는 사람의 검수로 치지 않으며, 자동화 도구로 만든 새 글은 5번을 마치기 전까지 공개하지
            않습니다.
          </p>
        </Section>

        <Section id="dates" title="글에 적힌 날짜의 뜻">
          <TextTable
            caption="작성일, 수정일, 검수일의 뜻"
            head={["날짜", "뜻"]}
            rows={[
              ["작성일", "글을 처음 공개한 날입니다. 나중에 고쳐도 바꾸지 않습니다."],
              ["수정일", "내용이나 금액 기준을 마지막으로 고친 날입니다."],
              ["검수일", "운영자가 직접 읽고 출처와 대조한 날입니다. 검수일이 없는 글은 아직 직접 검수를 마치지 않은 글입니다."],
            ]}
          />
        </Section>

        <Section id="update" title="자료를 다시 모으는 때">
          <p>
            2026년에는 보조금 자료를 {SNAPSHOTS.length}번 모았습니다({SNAPSHOTS.map((s) => shortDate(s.date)).join(", ")}). 모을 때마다 지난 자료와 비교해{" "}
            <TextLink href="/subsidy/changes">변경 이력</TextLink>에 남깁니다.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>연초에 새해 업무처리지침이 나오고 지자체 금액이 올라올 때</li>
            <li>추가경정예산이나 하반기 공고로 금액과 물량이 바뀔 때</li>
            <li>테슬라가 판매가나 트림을 바꿀 때</li>
            <li>방문자가 공고와 다른 금액을 알려 줄 때</li>
          </ul>
          <p>표와 계산기에는 자료를 모은 날짜가 함께 나옵니다. 날짜가 오래됐다면 누리집 금액을 먼저 믿으세요.</p>
        </Section>

        <Section id="never" title="하지 않는 것">
          <ul className="list-disc space-y-2 pl-5">
            <li>공식 발표 전의 보조금이나 차값을 예상해서 적지 않습니다.</li>
            <li>겪지 않은 일을 사용 후기처럼 쓰지 않습니다. 운영자가 겪은 일은 사이트 소개에 따로 적습니다.</li>
            <li>확인하지 못한 지역의 금액이나 접수 상태를 짐작해서 채우지 않습니다.</li>
            <li>내용이 낡았거나 다른 글과 겹치는 글을 그대로 두지 않습니다. 검색과 목록에서 내리고, 같은 질문에 답하는 페이지로 안내합니다.</li>
          </ul>
        </Section>

        <Section id="corrections" title="틀린 내용을 고치는 절차">
          <p>
            <a href="mailto:goooods@naver.com" className="font-semibold text-tesla-blue underline underline-offset-4 hover:text-tesla-blueDark">
              goooods@naver.com
            </a>
            으로 알려 주시면 영업일 기준 3일 안에 출처와 대조합니다. 틀렸다면 그 금액을 쓰는 계산기와 글을 함께 고치고 수정일을 바꿉니다.
          </p>
          <p>
            계산 결과는 참고용입니다. 실제 보조금은 예산과 신청 자격, 접수 시점에 따라 달라지므로 계약 전에 무공해차 통합누리집과 지자체 공고를
            확인하세요. 책임의 범위는 <TextLink href="/disclaimer">면책조항</TextLink>에 있습니다.
          </p>
        </Section>
      </ArticleBody>
    </main>
  );
}
