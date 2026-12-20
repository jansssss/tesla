import { pageIndexing } from "@/lib/indexing";
import EvPurchaseReadinessCalculator from "@/components/calc/EvPurchaseReadinessCalculator";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { CALC_DATA_DATE } from "@/lib/calcExtra";

export const metadata = {
  title: "테슬라 구매 준비도 체크 — 전기차 전환 적합도 5문항",
  description:
    "충전 환경·주행거리·예산·장거리 빈도 등 5가지 항목으로 전기차 구매 준비도를 점수화합니다. 아파트 충전기 설치 절차, 완속·급속 선택 기준, 겨울철 주행거리 감소까지 구매 전 확인할 사항을 정리했습니다.",
  openGraph: {
    title: "테슬라 구매 준비도 체크",
    description: "5문항으로 전기차 구매 준비도를 점수화하고 맞춤 조언을 확인하세요.",
    url: "https://www.paytesla.kr/calc/ev-purchase-readiness",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  ...pageIndexing("/calc/ev-purchase-readiness"),
};

const SECTIONS = [
  {
    heading: "전기차 구매에서 실패를 가르는 건 예산이 아니라 충전 환경이다",
    lead: "전기차를 사고 후회하는 사례를 보면 원인이 거의 겹칩니다. 차가 나빠서가 아니라, 그 차를 충전할 환경이 준비되지 않은 상태에서 샀기 때문입니다.",
    blocks: [
      {
        type: "text",
        paragraphs: [
          "내연기관차는 주유 인프라가 이미 전국에 깔려 있어 '어디서 넣을 것인가'를 고민할 필요가 없습니다. 전기차는 다릅니다. 집에서 충전할 수 있느냐 없느냐에 따라 같은 차가 전혀 다른 물건이 됩니다.",
          "집 충전이 되는 사람에게 전기차는 '자고 일어나면 매일 가득 차 있는 차'입니다. 집 충전이 안 되는 사람에게는 '일주일에 한 번씩 30분을 길에서 써야 하는 차'입니다. 이 차이는 비용 차이보다 훨씬 크게 만족도를 좌우합니다.",
          "그래서 이 체크는 예산을 가장 먼저 묻지 않습니다. 충전 환경, 주행 패턴, 장거리 빈도를 먼저 확인한 뒤 예산을 봅니다.",
        ],
      },
      {
        type: "callout",
        title: "한 줄 기준",
        text: "집이나 직장 중 한 곳에라도 밤새 세워둘 수 있는 완속 충전기가 있다면, 전기차 생활은 대체로 만족스럽습니다. 둘 다 없다면 구매를 미루고 충전 환경부터 확보하는 편이 낫습니다.",
      },
    ],
  },
  {
    heading: "아파트에 산다면 확인해야 할 순서",
    lead: "국내 전기차 구매자의 상당수가 아파트 거주자입니다. 아파트는 충전기가 있어도 '내가 쓸 수 있는지'가 별개 문제라서, 계약 전에 아래 순서로 확인해야 합니다.",
    blocks: [
      {
        type: "steps",
        items: [
          "지하주차장에 설치된 충전기 수와 종류(완속/급속)를 직접 내려가서 셉니다. 고장 난 충전기도 함께 확인합니다.",
          "저녁 8시~10시 사이에 다시 가서 몇 대가 점유돼 있는지 봅니다. 이 시간대가 경쟁이 가장 심합니다.",
          "단지 내 등록된 전기차 대수를 관리사무소에 문의합니다. 충전기 수와 나란히 놓고 봐야 경쟁 정도가 보입니다.",
          "충전 구역에 내연기관차가 주차돼 있는지 봅니다. 단속이 느슨한 단지는 실사용 가능 대수가 더 줄어듭니다.",
          "완속 충전기가 부족하다면 입주자대표회의를 통한 추가 설치가 가능한지, 그 절차와 기간을 확인합니다.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "신축 단지라고 안심하지 마세요",
        text: "충전기 의무 설치 기준이 강화되면서 신축 단지에는 충전기가 넉넉히 들어가는 편이지만, 전기차 보급률이 높은 지역의 신축은 등록 대수도 함께 많습니다. 절대 수량이 아니라 '충전기 대비 전기차 비율'로 보세요.",
      },
    ],
  },
  {
    heading: "완속과 급속, 무엇을 주로 쓰게 되는가",
    lead: "두 방식은 대체재가 아니라 역할이 다릅니다. 어느 쪽을 주력으로 쓰게 될지가 유지비와 생활 패턴을 모두 결정합니다.",
    blocks: [
      {
        type: "compare",
        columns: [
          {
            title: "완속 (주력이 되어야 하는 쪽)",
            tone: "good",
            items: [
              "kWh당 단가가 낮아 충전비가 절약된다",
              "밤새 세워두는 방식이라 시간을 따로 쓰지 않는다",
              "배터리 부담이 적어 장기적으로 유리하다고 알려져 있다",
              "집·직장 주차 환경이 있어야 성립한다",
            ],
          },
          {
            title: "급속 (보조 수단으로 쓰는 쪽)",
            tone: "bad",
            items: [
              "단가가 높아 주력으로 쓰면 유지비 이점이 크게 줄어든다",
              "충전 중 자리를 지켜야 해 시간 비용이 발생한다",
              "장거리 이동 중 보급 목적에 적합하다",
              "겨울철에는 충전 속도가 떨어질 수 있다",
            ],
          },
        ],
      },
      {
        type: "text",
        paragraphs: [
          "전기차 유지비가 저렴하다는 계산은 대부분 완속 위주 사용을 전제로 합니다. 급속 비중이 절반을 넘어가면 그 전제가 무너지므로, 구매 전에 자신의 예상 완속 비율을 솔직하게 잡아보는 것이 중요합니다.",
          "충전비 계산기에서 완속·급속 비율을 조정하면 이 차이가 월 얼마로 나타나는지 바로 확인할 수 있습니다.",
        ],
      },
    ],
  },
  {
    heading: "장거리와 겨울, 두 가지 현실 점검",
    blocks: [
      {
        type: "list",
        title: "장거리 주행이 잦다면",
        items: [
          "인증 주행거리는 이상적인 조건의 값입니다. 고속도로 정속 주행에서는 이보다 짧아지는 것이 일반적입니다.",
          "휴게소 급속 충전기는 명절·주말에 대기가 생길 수 있습니다. 일정에 여유를 두는 편이 안전합니다.",
          "왕복 300km 이상을 자주 다닌다면 주행거리가 긴 Long Range 계열을 고려하는 편이 스트레스가 적습니다.",
          "장거리 빈도가 연 몇 회 수준이라면, 그때만 다른 이동 수단을 쓰는 것이 경제적일 수 있습니다.",
        ],
      },
      {
        type: "list",
        title: "겨울철을 감안한다면",
        items: [
          "기온이 낮아지면 배터리 효율이 떨어져 실주행거리가 줄어듭니다. 이는 전기차 공통 특성입니다.",
          "실내 난방에 전력을 쓰기 때문에 겨울 전비는 여름보다 나빠집니다.",
          "출발 전 프리컨디셔닝으로 배터리를 예열하면 주행거리와 충전 속도 손실을 줄일 수 있습니다.",
          "북부·산간 지역 거주자라면 여유 주행거리를 더 크게 잡고 트림을 고르는 것이 좋습니다.",
        ],
      },
      {
        type: "callout",
        title: "체크 점수가 낮게 나왔다면",
        text: "낮은 점수가 '사면 안 된다'는 뜻은 아닙니다. 대개는 '지금은 아직'이라는 뜻입니다. 충전기 설치를 먼저 추진하거나, 주행 패턴이 바뀌는 시점을 기다리면 같은 차가 훨씬 잘 맞는 선택이 됩니다.",
      },
    ],
  },
  {
    heading: "점수가 매겨지는 방식과 두 사람의 예",
    lead: "문항마다 배점이 다릅니다. 완속 충전 30점, 하루 주행거리 25점, 장거리 빈도 20점, 예산 20점, 대기 수용도 5점이며 합계를 100점으로 환산합니다. 배점은 이 사이트가 충전 환경을 가장 무겁게 보고 정한 기준입니다.",
    blocks: [
      {
        type: "example",
        title: "예시 1. 단지에 완속 충전기가 있고 하루 30km를 타는 직장인",
        given: [["완속 충전", "가능 30점"], ["하루 주행거리", "30km 이하 25점"], ["장거리", "월 1~2회 15점"], ["예산", "4,000~5,000만원 15점"], ["대기 수용도", "가끔 가능 3점"]],
        steps: ["합계: 30 + 25 + 15 + 15 + 3 = 88점"],
        result: "88점으로 ‘구매 준비 완료’ 구간입니다. 다음은 주소지 보조금을 넣은 실구매가를 볼 차례입니다.",
      },
      {
        type: "example",
        title: "예시 2. 노상 주차를 하고 하루 100km를 타는 영업직",
        given: [["완속 충전", "어려움 5점"], ["하루 주행거리", "80~150km 10점"], ["장거리", "주 1회 이상 5점"], ["예산", "5,000만원 이상 20점"], ["대기 수용도", "문제없음 5점"]],
        steps: ["합계: 5 + 10 + 5 + 20 + 5 = 45점"],
        result: "45점으로 ‘조건부 권장’ 구간입니다. 많이 타서 연료비 이점은 크지만, 급속에 기대면 매주 충전소에서 시간을 씁니다. 직장이나 차고지에 완속을 확보하면 같은 사람이 70점이 됩니다.",
      },
    ],
  },
];

export default function EvPurchaseReadinessPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <div className="mx-auto max-w-2xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            구매 준비도 체크
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            테슬라 구매 준비도 체크
          </h1>
          <p className="mt-3 text-sm md:text-base leading-7 text-slate-600">
            5가지 질문에 답하면 내 상황에서 전기차 구매가 얼마나 적합한지 점수로 확인할 수 있습니다.
            아래 해설에는 아파트 충전기 확인 순서와 겨울철 주행 점검 항목을 정리했습니다.
          </p>
        </header>
        <EvPurchaseReadinessCalculator />
      </div>

      <PurchaseCrossLinks
        items={[
          {
            href: "/subsidy",
            label: "테슬라 실구매가·월납입금 계산기",
            desc: "적합도를 확인했다면 다음 단계입니다. 지역별 보조금을 적용한 실구매가와 월납입금을 계산하세요.",
          },
          {
            href: "/calc/charging",
            label: "충전비 계산기",
            desc: "완속·급속 비율에 따라 월 충전비가 얼마나 달라지는지 직접 확인합니다.",
          },
          {
            href: "/calc/switch-to-tesla",
            label: "내연기관 → 테슬라 전환 비교",
            desc: "지금 타는 차와 비교해 월 절감액과 선수금 회수 기간을 계산합니다.",
          },
        ]}
      />

      <div className="mt-10">
        <CalcContent
          sections={SECTIONS}
          currentHref="/calc/ev-purchase-readiness"
          dataDate={CALC_DATA_DATE}
          dataNote="충전 인프라 현황과 지원 제도는 지역·시기에 따라 달라집니다. 구체적인 설치 지원 대상과 절차는 무공해차 통합누리집과 거주지 지자체 공고에서 확인하세요."
          sources={[
            {
              name: "무공해차 통합누리집",
              url: "https://ev.or.kr",
              note: "충전 인프라·설치 지원 제도 공식 정보",
            },
            {
              name: "테슬라 공식 홈페이지",
              url: "https://www.tesla.com/ko_kr",
              note: "차량 주행거리·충전 사양",
            },
          ]}
        />
      </div>
    </main>
  );
}
