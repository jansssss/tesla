import { ArticleBody, DataHeader, Section, SOURCE_URL, TextLink, dateKo } from "@/components/data/DataPageParts";
import { CALCULATORS } from "@/lib/calculators";
import { OPERATOR_NOTES } from "@/lib/operatorNotes";
import { SNAPSHOTS } from "@/lib/subsidyHistory";
import { VEHICLE_DATA_VERIFIED_AT } from "@/lib/vehicleData";
import statusData from "@/data/subsidy-status.json";

const LATEST = SNAPSHOTS.at(-1);
const NOTICE_REGIONS = Object.values(statusData.regions).map((r) => r.name);

export const metadata = {
  title: "사이트 소개",
  description: `전국 ${LATEST.regionCount}개 지자체의 테슬라 보조금을 모아 비교하고 구매 비용을 계산하는 사이트입니다. 운영자, 자료를 모으고 확인하는 방법, 알 수 없는 것을 적었습니다.`,
  alternates: { canonical: "https://www.paytesla.kr/about" },
};

const STEPS = [
  {
    title: "조회",
    body: "무공해차 통합누리집의 '지자체 차종별 보조금' 화면이 보여 주는 자료를 지역별로 받아 저장합니다. 금액을 손으로 옮겨 적지 않습니다.",
  },
  {
    title: "국비 대조",
    body: "국비는 전국이 같아야 합니다. 한 지역이라도 국비가 다르면 사이트가 새로 만들어지지 않도록 막아 두었습니다.",
  },
  {
    title: "지난 자료와 비교",
    body: "바로 앞에 모은 자료와 비교해 금액이 바뀐 지자체를 찾고, 변경 이력에 바뀌기 전과 뒤를 함께 남깁니다.",
  },
  {
    title: "빈칸 유지",
    body: "누리집에 지방비가 올라오지 않은 지역은 비워 둡니다. 옆 동네 금액이나 작년 금액으로 채우지 않습니다.",
  },
  {
    title: "신청 상태는 공고 원문으로",
    body: `접수 중인지 마감인지는 시청 공고 원문을 확인한 지역에만 표시합니다. 지금은 ${NOTICE_REGIONS.join(", ")} ${NOTICE_REGIONS.length}곳입니다. 나머지는 '확인 필요'로 둡니다.`,
  },
];

export default function AboutPage() {
  return (
    <main className="page bg-tesla-mist/40">
      <DataHeader title="사이트 소개">
        <p>
          하우머치 테슬라는 테슬라를 살 때 실제로 드는 돈을 계산하는 사이트입니다. 전국 {LATEST.regionCount}개 지자체의 보조금을 모아 비교하고,
          계산기 {CALCULATORS.length}개로 차값과 월 납입금, 유지비를 따져 볼 수 있습니다.
        </p>
        <p>
          차를 팔거나 금융상품을 중개하지 않습니다. Tesla, Inc. 및 테슬라코리아와 무관한 독립 정보 사이트입니다.
        </p>
      </DataHeader>

      <ArticleBody>
        <Section id="operator" title="운영자">
          <p>
            <strong className="text-tesla-ink">jans</strong>라는 필명으로 운영합니다. 자동차나 IT 업계에서 일하지 않는 직장인이고, 전기차를 직접 사서
            타고 있습니다.
          </p>
          <p>
            차를 살 때 국비와 지방비, 청년·다자녀 추가 지원을 따로 찾아 더해야 낼 돈을 알 수 있었습니다. 같은 계산을 지역과 트림만 골라서 끝낼 수
            있게 하려고 이 사이트를 만들었습니다.
          </p>
        </Section>

        {OPERATOR_NOTES.length > 0 ? (
          <Section id="experience" title="전기차를 사고 타면서 겪은 일">
            {OPERATOR_NOTES.map((note) => (
              <div key={note.title}>
                <h3 className="text-lg font-bold text-tesla-ink">
                  {note.title}
                  {note.when ? <span className="ml-2 text-sm font-medium text-slate-600">{note.when}</span> : null}
                </h3>
                {note.body.map((p) => (
                  <p key={p} className="mt-2">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </Section>
        ) : null}

        <Section id="method" title="보조금 자료를 모으고 확인하는 방법">
          <ol className="space-y-5">
            {STEPS.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[2rem_1fr] gap-x-2">
                <span className="text-lg font-black tabular-nums text-tesla-blue">{i + 1}</span>
                <div>
                  <h3 className="text-base font-bold leading-8 text-tesla-ink">{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p>
            2026년에는 {SNAPSHOTS.length}번 모았고, 가장 최근 자료는 {dateKo(LATEST.date)}에 받았습니다. 원자료는{" "}
            <TextLink href={SOURCE_URL} external>
              무공해차 통합누리집
            </TextLink>
            에서, 바뀐 내용은 <TextLink href="/subsidy/changes">보조금 변경 이력</TextLink>에서 볼 수 있습니다.
          </p>
        </Section>

        <Section id="limits" title="이 사이트로 알 수 없는 것">
          <ul className="list-disc space-y-2 pl-5">
            <li>남은 보조금 물량과 지금 이 시각의 접수 현황. 신청 전에는 누리집이나 지자체에 확인해야 합니다.</li>
            <li>내년 보조금. 공식 발표 전에는 예상 금액을 적지 않습니다.</li>
            <li>
              오늘의 테슬라 판매가. 출고가는 {dateKo(VEHICLE_DATA_VERIFIED_AT)}에 확인한 값이므로 주문 화면의 가격과 다르면 주문 화면이 맞습니다.
            </li>
            <li>내 금리와 보험료. 계산기에 들어 있는 값은 가정이며, 받은 견적으로 바꿔 넣어야 합니다.</li>
          </ul>
        </Section>

        <Section id="writing" title="글을 쓰는 방법">
          <p>
            글의 초안을 만들 때 AI 도구를 함께 씁니다. 차값·보조금·월 납입금처럼 자주 바뀌는 금액은 글에 직접 적지 않고 계산기와 같은 자료에서
            가져옵니다.
          </p>
          <p>
            운영자가 처음부터 끝까지 읽고 출처와 대조한 글에만 검수일을 적습니다. 검수일이 없으면 아직 그 과정을 거치지 않은 글입니다. 자세한 기준은{" "}
            <TextLink href="/editorial-policy">콘텐츠 정책</TextLink>에, 계산에 쓰는 값은{" "}
            <TextLink href="/data-sources">데이터 출처</TextLink>에 있습니다.
          </p>
        </Section>

        <Section id="contact" title="틀린 곳을 찾았다면">
          <p>
            <a href="mailto:goooods@naver.com" className="font-semibold text-tesla-blue underline underline-offset-4 hover:text-tesla-blueDark">
              goooods@naver.com
            </a>
            으로 지역과 트림, 확인한 공고 주소를 함께 보내 주세요. 영업일 기준 3일 안에 살펴보고, 고친 글에는 수정일을 바꿔 적습니다. 다른 방법은{" "}
            <TextLink href="/contact">문의 페이지</TextLink>에 있습니다.
          </p>
        </Section>
      </ArticleBody>
    </main>
  );
}
