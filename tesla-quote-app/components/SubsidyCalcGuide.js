import CalcContent from "@/components/calc/CalcContent";
import { ACQ_TAX_SOURCES, calcAcquisitionTax } from "@/lib/acquisitionTax";
import { ASSUMPTION_SOURCES } from "@/lib/calcExtra";
import { REGION, SUBSIDY_DATE, carBasis, loan, man, man1 } from "@/lib/calcExamples";
import { calcConversionSubsidyWon, calcWithWithoutSubsidy, DEFAULT_LOAN_RATE, MULTI_CHILD_BENEFIT_MAP } from "@/lib/quoteCalculations";
import { VEHICLE_TRIMS, VEHICLE_DATA_VERIFIED_AT } from "@/lib/vehicleData";

/** /subsidy 계산기 해설 — 금액은 모두 보조금 CSV와 출고가에서 계산한다 */

const DOWN = 10000000;
const MONTHS = 60;
const FINANCE = `선수금 ${man(DOWN)}, ${MONTHS}개월, 연 ${DEFAULT_LOAN_RATE}%`;

const m3 = carBasis("m3-rwd");
const m3Loan = loan(m3.net - DOWN, DEFAULT_LOAN_RATE, MONTHS);

const my = carBasis("my-rwd", REGION.jeju);
const national = my.subsidy.national;
const conversion = calcConversionSubsidyWon(my.subsidy.nationalManwon);
const children = MULTI_CHILD_BENEFIT_MAP[2];
const familyNet = my.net - conversion - children;
const familyLoan = loan(familyNet - DOWN, DEFAULT_LOAN_RATE, MONTHS);

const REGION_ROWS = [REGION.seoul, "4111", REGION.jeju, "4311", "4511", REGION.ulleung].map((code) => {
  const c = carBasis("my-rwd", code);
  return [c.subsidy.region, man(c.subsidy.local), man(c.subsidy.total), man(c.net), man1(loan(c.net - DOWN, DEFAULT_LOAN_RATE, MONTHS).monthly)];
});

const WITHOUT_ROWS = VEHICLE_TRIMS.map((t) => {
  const c = carBasis(t.id);
  const r = calcWithWithoutSubsidy({ basePrice: c.price, subsidyWon: c.subsidy.total, downPayment: DOWN, rate: DEFAULT_LOAN_RATE, months: MONTHS });
  return [c.name, man(c.net), man1(r.with.monthly), man1(r.without.monthly), man1(r.diff.monthly)];
});

const SECTIONS = [
  {
    heading: "계산기가 차값을 구하는 순서",
    lead: "고른 주소지와 트림에 등록된 국비와 지방비를 찾아 출고가에서 빼고, 남은 금액을 할부로 나눕니다.",
    blocks: [
      {
        type: "formula",
        lines: [
          "실구매가 = 출고가 − 국비 − 지방비 − 추가 지원",
          "할부 원금 = 실구매가 − 선수금",
          "월 납입금 = 원리금균등 상환 (할부 원금, 연 금리, 개월)",
        ],
        note: `금리 ${DEFAULT_LOAN_RATE}%는 이 사이트의 가정입니다. 취득세, 등록비, 보험료, 탁송료는 들어 있지 않습니다.`,
      },
      {
        type: "table",
        title: "추가 지원을 켰을 때 더 빠지는 금액",
        headers: ["항목", "계산 방법", "Model Y RWD라면"],
        rows: [
          ["청년 생애 첫차", "국비의 20%", man(national * 0.2)],
          ["차상위 이하 계층", "국비의 20%", man(national * 0.2)],
          ["전기차 전환지원금", "국비 ÷ 500만원 × 100만원, 최대 100만원", man(conversion)],
          ["다자녀", "자녀 2명 100만원, 3명 200만원, 4명 이상 300만원", `${man(children)}부터`],
        ],
        note: "전환지원금은 출고한 지 3년이 넘은 내연기관차를 3년 이상 갖고 있다가 팔거나 폐차하고 전기차를 사는 개인이 대상입니다. 자격은 지자체가 서류로 확인합니다.",
      },
    ],
  },
  {
    heading: "두 사람의 조건으로 풀어 본 계산",
    blocks: [
      {
        type: "example",
        title: `예시 1. 서울에서 ${m3.name}를 사는 1인 가구`,
        given: [["출고가", man(m3.price)], ["국비", man(m3.subsidy.national)], ["서울 지방비", man(m3.subsidy.local)], ["할부 조건", FINANCE]],
        steps: [
          `실구매가: ${man(m3.price)} − ${man(m3.subsidy.national)} − ${man(m3.subsidy.local)} = ${man(m3.net)}`,
          `할부 원금: ${man(m3.net)} − ${man(DOWN)} = ${man(m3Loan.principal)}`,
        ],
        result: `매달 ${man1(m3Loan.monthly)}을 내고, 5년 동안 이자는 ${man(m3Loan.interest)}입니다. 등록할 때 취득세 ${man(m3.acqTax)}을 따로 준비해야 합니다.`,
      },
      {
        type: "example",
        title: `예시 2. 제주에서 ${my.name}를 사는, 자녀가 둘인 가구`,
        given: [["출고가", man(my.price)], ["국비 + 제주 지방비", man(my.subsidy.total)], ["다자녀 2명", man(children)], ["전환지원금", man(conversion)]],
        steps: [
          `보조금을 뺀 값: ${man(my.price)} − ${man(my.subsidy.total)} = ${man(my.net)}`,
          `추가 지원까지: ${man(my.net)} − ${man(children)} − ${man(conversion)} = ${man(familyNet)}`,
        ],
        result: `${FINANCE}로 매달 ${man1(familyLoan.monthly)}입니다. 타던 가솔린차를 처분하지 않으면 전환지원금 ${man(conversion)}은 빠집니다.`,
      },
    ],
  },
  {
    heading: "지역만 바꿔도 달라지는 금액",
    lead: `${my.name}의 국비는 어디서나 ${man(national)}입니다. 차이는 모두 지방비에서 나옵니다.`,
    blocks: [
      {
        type: "table",
        headers: ["주소지", "지방비", "보조금 합계", "실구매가", "월 납입금"],
        rows: REGION_ROWS,
        note: `${FINANCE} 기준이며 추가 지원은 넣지 않았습니다. 160개 지자체 전체는 전국 보조금 표에 있습니다.`,
      },
    ],
  },
  {
    heading: "보조금을 받지 못하면 매달 얼마를 더 내나",
    lead: "서울은 2026년 신청을 11월 30일에 마감했습니다. 접수가 끝난 지역이라면 ‘보조금 없이’ 열이 실제에 가깝습니다.",
    blocks: [
      {
        type: "table",
        headers: ["트림", "서울 실구매가", "보조금 받으면", "보조금 없이", "월 차이"],
        rows: WITHOUT_ROWS,
        note: `${FINANCE} 기준 월 납입금입니다.`,
      },
    ],
  },
  {
    heading: "결과를 잘못 읽기 쉬운 곳",
    blocks: [
      {
        type: "list",
        items: [
          "금액이 나온다고 신청이 열려 있다는 뜻은 아닙니다. 이 계산기는 누리집에 등록된 지급 단가만 읽습니다. 접수 기간과 남은 물량은 지자체 공고에서 확인하세요.",
          "주소지는 차를 받는 곳이 아니라 신청하는 사람의 주소입니다. 지자체마다 거주 기간 조건이 다릅니다. 인천은 신청서 접수일 30일 전부터 계속 살고 있어야 합니다.",
          "서울과 광역시는 구를 고르지 않습니다. 자치구마다 금액이 다르지 않고 시 전체가 한 금액입니다.",
          `취득세는 보조금을 빼기 전 가격으로 매깁니다. ${my.name}라면 실구매가가 아니라 출고가 ${man(my.price)}을 기준으로 ${man(calcAcquisitionTax(my.price).net)}이 나옵니다.`,
          "출고가에는 색상, 휠, 실내 옵션과 FSD가 들어 있지 않습니다. 옵션을 더하면 할부 원금이 그만큼 커집니다.",
          "작년 금액으로 계획을 세우지 마세요. 새해 금액은 국비 지침과 지자체 공고가 나와야 정해집니다. 12월 20일 조회에서 2027년 서울 금액은 아직 비어 있었습니다.",
        ],
      },
    ],
  },
];

export default function SubsidyCalcGuide() {
  return (
    <CalcContent
      sections={SECTIONS}
      currentHref="/subsidy"
      dataDate={SUBSIDY_DATE}
      dataNote={`보조금은 무공해차 통합누리집에서 ${SUBSIDY_DATE}에 수집했고, 출고가는 ${VEHICLE_DATA_VERIFIED_AT}에 테슬라 코리아 사이트와 대조했습니다.`}
      sources={[
        ASSUMPTION_SOURCES.subsidy,
        ASSUMPTION_SOURCES.price,
        { name: "서울시 — 2026년 하반기 전기자동차 민간 보급사업 추가 공고", url: "https://news.seoul.go.kr/env/archives/570727", note: "신청 기간" },
        { name: "인천시 — 전기자동차 민간보급사업", url: "https://www.incheon.go.kr/env/ENV060202", note: "거주 기간 조건" },
        ACQ_TAX_SOURCES[0],
      ]}
    />
  );
}
