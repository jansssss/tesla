/**
 * 보조금 신청·세금 감면 가이드 본문(서버 전용 — 보조금 CSV를 읽는다).
 *
 * 절차와 기한은 공식 안내에서 확인한 것만 적는다. 확인한 원문은 SUBSIDY_GUIDE_SOURCES에 있다.
 * 금액은 calcExamples.js로 계산하며 본문에 직접 적지 않는다.
 */
import { man, man1, REGION, SUBSIDY_DATE, carBasis } from "./calcExamples.js";
import { calcAcquisitionTax } from "./acquisitionTax.js";
import { getPolicyYear } from "./policyYears.js";
import { getTrimById, VEHICLE_DATA_VERIFIED_AT } from "./vehicleData.js";

const CHECKED_AT = "2026-12-20";

export const SUBSIDY_GUIDE_SOURCES = {
  easylaw: {
    name: "법제처 찾기쉬운 생활법령정보 — 전기자동차 보조금 지원(2026년 업무처리지침 요약)",
    url: "https://www.easylaw.go.kr/CSA/template/hwp/csm/1404/2-1-1-15/parsed/content.view.html",
    accessedAt: CHECKED_AT,
  },
  seoulNotice: {
    name: "서울특별시 — 2026년도 하반기 전기자동차 민간 보급사업 추가 공고",
    url: "https://news.seoul.go.kr/env/archives/570727",
    accessedAt: CHECKED_AT,
  },
  seoulResale: {
    name: "서울특별시 — 의무운행기간 내 전기차 판매승인 안내",
    url: "https://news.seoul.go.kr/env/eco/eco-vehicle/sale_apprval",
    accessedAt: CHECKED_AT,
  },
  incheonNotice: {
    name: "인천광역시 — 전기자동차 민간보급사업 안내",
    url: "https://www.incheon.go.kr/env/ENV060202",
    accessedAt: CHECKED_AT,
  },
  lawExcise: {
    name: "국가법령정보센터 — 조세특례제한법 제109조(개별소비세 감면)",
    url: "https://www.law.go.kr/법령/조세특례제한법/제109조",
    accessedAt: "2026-12-17",
  },
  easylawTax: {
    name: "법제처 찾기쉬운 생활법령정보 — 전기자동차 구입·취득 시 세금 감면",
    url: "https://www.easylaw.go.kr/CSA/template/hwp/csm/1404/2-1-2-28/parsed/content.view.html",
    accessedAt: CHECKED_AT,
  },
  lawAcquisition: {
    name: "국가법령정보센터 — 지방세특례제한법 제66조(취득세 감면)",
    url: "https://www.law.go.kr/법령/지방세특례제한법/제66조",
    accessedAt: "2026-12-17",
  },
};

/** 등록 말소(수출 제외) 때 보조금 회수 요율 — 대기환경보전법 시행규칙 별표 21의2 */
export const RECOVERY_RATES = [
  { until: 3, rate: 70 },
  { until: 6, rate: 65 },
  { until: 9, rate: 60 },
  { until: 12, rate: 55 },
  { until: 15, rate: 50 },
  { until: 18, rate: 40 },
  { until: 21, rate: 30 },
  { until: 24, rate: 20 },
];

export function recoveryRate(months) {
  return RECOVERY_RATES.find((r) => months < r.until)?.rate ?? 0;
}

const seoulY = carBasis("my-rwd", REGION.seoul);
const recoveryRow = (months) => [
  `${months}개월`,
  `${recoveryRate(months)}%`,
  man1((seoulY.subsidy.total * recoveryRate(months)) / 100),
];

export const subsidyApplySections = [
  {
    title: "신청서는 구매자 이름으로, 제출은 제조·수입사가 맡는다",
    paragraphs: [
      "2026년 업무처리지침은 구매자가 제조·수입사와 계약한 뒤 신청서를 지자체에 내도록 하고, 제출은 제조·수입사가 대신할 수 있다고 정합니다. 인천시는 안내문에 '제조·수입사가 진행하는 사항'이며 개인은 신청하지 않는다고 적었습니다. 테슬라를 산다면 Tesla에 서류를 내고 접수 여부를 확인하는 쪽이 구매자의 일입니다.",
      "아래 표는 인천시가 공개한 절차를 옮긴 것입니다. 다른 지자체는 순서나 담당이 다를 수 있습니다.",
    ],
    table: {
      headers: ["단계", "누가 → 누구에게", "구매자가 확인할 것"],
      rows: [
        ["구매계약", "구매자 → 제조·수입사", "트림·옵션, 예상 인도 시점"],
        ["지원신청서 접수", "구매자, 제조·수입사 → 지자체", "접수한 날짜와 보완 요청 여부"],
        ["자격 사전검토", "지자체 → 제조·수입사", "거주 요건과 재지원 제한 해당 여부"],
        ["대상자 선정 통보", "지자체 → 제조·수입사", "통보일(여기서부터 출고 기한을 센다)"],
        ["출고·등록", "제조·수입사 → 구매자", "등록일과 등록지 주소"],
        ["보조금 신청·지급", "제조·수입사 ↔ 지자체", "최종 지급 금액"],
      ],
    },
  },
  {
    title: "먼저 신청한 사람이 먼저 받는 것은 아니다",
    paragraphs: [
      "대상자를 정하는 방법은 지자체가 출고·등록순, 추첨, 신청서 접수순 가운데서 고릅니다. 서울시와 인천시의 2026년 공고는 출고·등록순입니다. 서울시 공고에는 '지원신청서 접수 순서와 관계없이 출고·등록순 보조금 지급'이라고 적혀 있습니다.",
      "출고·등록순 지역에서는 신청을 일찍 마쳐도 차가 늦게 나오면 예산이 먼저 떨어질 수 있습니다. 계약 전에 거주지 공고에서 선정 방법부터 찾아보세요.",
    ],
    bullets: [
      "거주 기간: 지자체가 3개월 이내에서 정합니다. 인천은 신청서 접수일 30일 전부터 계속 거주해야 합니다.",
      "재지원 제한: 개인이 2년 안에 같은 차종(승용차면 승용차)의 전기차를 두 대째 사면 보조금을 받을 수 없습니다.",
      "우선순위 물량: 취약계층, 소상공인, 다자녀 가구, 생애최초 구매자, 노후 경유차를 폐차한 사람 등에게 먼저 배정합니다.",
    ],
  },
  {
    title: "달력에 적어 둘 기한",
    paragraphs: [
      "선정 통보를 받고 2개월 안에 차가 출고되지 않으면 지자체는 선정을 취소하거나 대기자로 돌려야 합니다. 제조사 사정으로 출고가 크게 늦어지는 경우에는 기후에너지환경부가 인정하면 기한이 늘어날 수 있습니다.",
      "접수 마감과 지급신청 마감이 다른 점도 확인하세요. 서울시 2026년 하반기 추가 공고는 승용차 접수를 11월 30일에 마감했고, 지원가능여부 확인 요청은 12월 2일, 지급신청은 12월 9일까지였습니다.",
    ],
    table: {
      headers: ["기한", "기준일", "근거"],
      rows: [
        ["2개월 안에 출고", "지원 대상자로 결정된 날", "2026년 업무처리지침"],
        ["10일 안에 증빙서류 제출", "차량 등록일", "2026년 업무처리지침"],
        ["14일 안에 보조금 지급", "증빙서류 제출을 마친 날", "2026년 업무처리지침"],
      ],
    },
    callout: "선정된 뒤에는 원칙적으로 다른 차종이나 연식변경 차량으로 바꿀 수 없습니다. 트림을 정하지 못했다면 신청을 서두르지 마세요.",
  },
  {
    title: "받은 뒤의 의무: 팔 때와 폐차할 때가 다르다",
    editorialMarker: "paytesla-original-analysis", // 회수액은 요율표로 이 사이트가 계산한 값
    paragraphs: [
      "보조금을 받은 전기차의 법정 의무운행기간은 최초 등록일부터 8년입니다. 기간 안에 중고로 팔면 남은 의무는 매수자가 이어받습니다. 다만 서울시는 등록 후 2년 안에 명의를 옮길 때 판매승인을 받게 하고, 다른 지자체로 팔면 서울시가 준 지방비를 운행기간별 요율로 돌려받습니다. 다른 지역은 보조금을 준 지자체에 먼저 물어봐야 합니다.",
      `폐차 등으로 등록을 말소하면 2년까지는 운행한 기간에 따라 보조금을 돌려줘야 합니다. 표는 서울에서 ${seoulY.name} 보조금 ${man(seoulY.subsidy.total)}을 받은 경우입니다. 수출로 말소하면 요율표가 따로 있고 8년이 될 때까지 회수 대상입니다.`,
    ],
    table: {
      headers: ["등록 후 말소 시점", "회수 요율", `${man(seoulY.subsidy.total)} 기준 회수액`],
      rows: [2, 8, 14, 20, 25].map(recoveryRow),
    },
    callout: "사고나 천재지변으로 폐차하는 경우는 예외입니다. 보험금 등으로 받은 돈이 차를 살 때 낸 값보다 많을 때만 그 차액을 회수합니다.",
  },
];

// ─────────────────────────────────────────────
// 보조금과 세금 감면
// ─────────────────────────────────────────────
const now = getPolicyYear(2026);
const next = getPolicyYear(2027);
const exciseCap = now.exciseCap.value;
const eduCap = exciseCap * 0.3;
const acqCap = now.acqTax[0].cap;
const acqCapNext = next.acqTax[0].cap;

const acqRow = (trimId) => {
  const trim = getTrimById(trimId);
  const t = calcAcquisitionTax(trim.priceKrw);
  return [trim.trimFull, man(trim.priceKrw), man(t.gross), man(t.reduction), man(t.net)];
};

const REGIONS = [
  ["서울", carBasis("my-rwd", REGION.seoul)],
  ["제주", carBasis("my-rwd", REGION.jeju)],
  ["경북 울릉군", carBasis("my-rwd", REGION.ulleung)],
];
const [seoul, jeju, ulleung] = REGIONS.map(([, b]) => b);
const regTotal = (b) => b.net + b.acqTax;
const regionRow = ([name, b]) => [name, man(b.subsidy.total), man(b.net), man(b.acqTax), man(regTotal(b))];

export const taxDeductionSections = [
  {
    title: "세 가지 혜택은 들어가는 자리가 다르다",
    paragraphs: [
      `개별소비세 감면은 차가 보세구역에서 나올 때, 보조금은 차값을 낼 때, 취득세 감면은 등록할 때 적용됩니다. 주문 화면에 나오는 판매가는 개별소비세까지 계산이 끝난 금액이므로 여기서 감면액을 한 번 더 빼면 안 됩니다.`,
      `광고에서 보는 '최대 ${man(exciseCap + eduCap)} 감면'은 한도입니다. 차값이 낮으면 원래 낼 세금이 한도보다 적어 실제 감면액도 그만큼 작습니다.`,
    ],
    table: {
      headers: ["항목", "2026년 한도", "견적에서 할 일"],
      rows: [
        ["개별소비세", `${man(exciseCap)}`, "판매가에 반영됨 — 다시 빼지 않는다"],
        ["교육세", `${man(eduCap)}(개별소비세의 30%)`, "판매가에 반영됨 — 다시 빼지 않는다"],
        ["구매보조금", "트림·지역별로 다름", "판매가에서 한 번 뺀다"],
        ["취득세", `${man(acqCap)} 감면`, "감면하고 남은 금액을 등록비에 더한다"],
      ],
    },
  },
  {
    title: "취득세: 감면을 받아도 낼 돈이 남는다",
    paragraphs: [
      `취득세는 부가세를 뺀 차값의 7%이고, 전기차는 여기서 ${man(acqCap)}까지 감면됩니다. ${seoul.name}는 원래 세금이 ${man(calcAcquisitionTax(seoul.price).gross)}이라 ${man(seoul.acqTax)}을 등록할 때 냅니다.`,
      "보조금은 취득세를 줄여 주지 않습니다. 세금은 보조금을 빼기 전 차값으로 계산하므로 어느 지역에서 사도 같은 트림이면 취득세가 같습니다.",
    ],
    table: {
      headers: ["트림", "출고가", "감면 전", "감면", "실제로 낼 금액"],
      rows: ["m3-rwd", "my-rwd", "my-lr", "my-l-awd"].map(acqRow),
    },
    callout: `출고가는 테슬라 공식 홈페이지에서 ${VEHICLE_DATA_VERIFIED_AT}에 확인한 값입니다. 공채 매입비와 번호판·등록 대행비는 표에 없습니다.`,
  },
  {
    title: "지역에 따라 달라지는 것은 보조금뿐이다",
    paragraphs: [
      `${seoul.name}를 세 지역에서 산다고 놓고 계산했습니다. 취득세는 모두 같고, 등록까지 드는 돈은 보조금 차이만큼 벌어집니다. 제주는 서울보다 ${man(regTotal(seoul) - regTotal(jeju))}, 울릉군은 ${man(regTotal(seoul) - regTotal(ulleung))} 적습니다.`,
      `보조금은 무공해차 통합누리집 ${SUBSIDY_DATE} 자료입니다. 예산이 끝난 지역에서는 보조금을 0원으로 놓고 다시 계산해야 합니다.`,
    ],
    table: {
      headers: ["지역", "보조금(국비+지방비)", "보조금 뺀 차값", "취득세", "등록까지 합계"],
      rows: REGIONS.map(regionRow),
    },
  },
  {
    title: "해를 넘겨 등록하면 바뀌는 것",
    paragraphs: [
      `취득세 감면 ${man(acqCap)}은 2026년 12월 31일 취득분까지입니다. 정부 개정안은 2027년 한도를 ${man(acqCapNext)}으로 줄이는 내용이고, 개정안이 통과하지 않으면 감면이 끝납니다. ${next.acqTax[0].checkedAt} 확인 때는 국회 심의 중이었습니다.`,
      `개별소비세 감면 한도도 2027년에 ${man(next.exciseCap.value)}으로 줄어드는 개정안이 국회를 통과했다고 보도됐지만, 공포된 조문은 확인하지 못했습니다. 개별소비세는 차가 보세구역에서 나온 날, 취득세와 보조금은 등록한 날의 제도를 따릅니다. 계약일은 어느 쪽에도 기준이 되지 않습니다.`,
    ],
    callout: "2027년 보조금 단가는 아직 발표되지 않았습니다. 올해·내년 등록 비교 계산기에서는 확정·예고·미발표를 구분해 보여 줍니다.",
  },
];
