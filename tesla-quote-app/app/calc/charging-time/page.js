import ChargingTimeCalculator from "@/components/calc/ChargingTimeCalculator";
import CalcContent from "@/components/calc/CalcContent";
import PurchaseCrossLinks from "@/components/calc/PurchaseCrossLinks";
import { calcChargingTime, CALC_DATA_DATE, CALC_DEFAULTS } from "@/lib/calcExtra";
import { km } from "@/lib/calcExamples";

export const metadata = {
  title: "테슬라 충전 시간 계산기 — 7kW 완속·급속·수퍼차저",
  description:
    "7kW 완속충전과 급속·수퍼차저의 예상 충전 시간을 계산합니다. 60kWh 배터리를 20%에서 80%까지 충전하는 예시와 실제 시간이 달라지는 조건을 확인하세요.",
  openGraph: {
    title: "테슬라 충전 시간 계산기",
    description: "7kW 완속·급속·수퍼차저별 예상 충전 시간과 조건을 계산합니다.",
    url: "https://www.paytesla.kr/calc/charging-time",
    siteName: "하우머치 테슬라",
    locale: "ko_KR",
    type: "website",
  },
  alternates: { canonical: "https://www.paytesla.kr/calc/charging-time" },
};

const CAP = 60; // 계산용 예시 용량(kWh)
const t = (powerKw, startSoc = 20, targetSoc = 80, batteryKwh = CAP) =>
  calcChargingTime({ batteryKwh, startSoc, targetSoc, powerKw, efficiency: 90 });
const hm = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? `${h}시간${m ? ` ${m}분` : ""}` : `${m}분`;
};

// 한 달 1,200km(하루 40km)를 아파트 7kW 완속으로만 채우는 경우
const DAILY_KM = 40;
const dayKwh = DAILY_KM / CALC_DEFAULTS.efficiency;
const daysPlugged = [1, 2, 4, 7].map((days) => {
  const kwh = dayKwh * days;
  return [days === 1 ? "매일" : `${days}일에 한 번`, `${kwh.toFixed(1)}kWh`, hm((kwh / (7 * 0.9)) * 60), `${Math.round(30 / days)}회`];
});
const everyOther = (dayKwh * 2) / (7 * 0.9) * 60;
const rated100 = t(100).totalMinutes;
const avg60 = t(60).totalMinutes;

const SECTIONS = [
  {
    heading: "7kW 완속 충전은 얼마나 걸리나",
    lead: `60kWh 배터리를 20%에서 80%까지 채우려면 36kWh가 필요합니다. 7kW 완속으로 넣으면 계산상 ${hm(t(7).totalMinutes)}입니다. 충전 효율은 90%로 잡았습니다.`,
    blocks: [
      {
        type: "table",
        headers: ["출력", "20%→80%", "볼 점"],
        rows: [
          ["3kW", hm(t(3).totalMinutes), "이동형 커넥터 수준"],
          ["7kW", hm(t(7).totalMinutes), "Model 3·Y RWD가 교류로 받을 수 있는 최대치"],
          ["10.5kW", hm(t(10.5).totalMinutes), "Model 3·Y Long Range와 Performance의 교류 최대치"],
          ["50kW", hm(t(50).totalMinutes), "출력이 끝까지 유지될 때의 최소 시간"],
          ["100kW", hm(t(100).totalMinutes), "출력이 끝까지 유지될 때의 최소 시간"],
          ["250kW", hm(t(250).totalMinutes), "출력이 끝까지 유지될 때의 최소 시간"],
        ],
        note: "60kWh는 계산용 예시 용량입니다. 급속과 수퍼차저는 충전하는 동안 출력이 떨어지므로 표보다 오래 걸립니다.",
      },
      {
        type: "formula",
        lines: [
          "필요 전력량(kWh) = 배터리 용량 × (목표 충전율 − 현재 충전율)",
          "충전 시간 = 필요 전력량 ÷ (출력 × 충전 효율)",
        ],
        note: "출력이 일정하다고 보고 계산합니다. 완속에는 잘 맞고, 급속에는 최소 시간으로 봐야 합니다.",
      },
    ],
  },
  {
    heading: "충전기와 차 중 느린 쪽에 맞춰진다",
    lead: "완속 충전 속도는 충전기에 적힌 출력과 차가 교류로 받을 수 있는 출력 가운데 낮은 값입니다.",
    blocks: [
      {
        type: "table",
        headers: ["충전 방식", "테슬라 안내 출력", "계산기에 넣을 값"],
        rows: [
          ["이동형 커넥터", "약 3kW", "3kW"],
          ["월 커넥터 + Model 3·Y RWD", "차량 최대 7kW", "7kW. 11kW 충전기에 꽂아도 같습니다"],
          ["월 커넥터 + Long Range·Performance", "차량 최대 10.5kW", "건물 전기 설비가 받쳐 주면 10.5kW"],
          ["J1772 공공 완속", "어댑터 최대 16kW", "충전기 표시 출력과 차 한도 중 낮은 값"],
          ["CHAdeMO 공공 급속", "어댑터 최대 50kW", "50kW 이하"],
          ["수퍼차저", "충전소와 차량에 따라 다름", "차 화면에 뜬 평균 출력"],
        ],
        note: "테슬라 코리아 지원 문서 기준이며 2026년 9월 29일에 확인했습니다.",
      },
    ],
  },
  {
    heading: "집 완속과 고속도로 급속, 두 번 계산해 보면",
    blocks: [
      {
        type: "example",
        title: `예시 1. 하루 ${DAILY_KM}km를 타고 이틀에 한 번 아파트 완속에 꽂는 경우`,
        given: [["한 달 주행거리", km(DAILY_KM * 30)], ["전비", `${CALC_DEFAULTS.efficiency}km/kWh`], ["충전기", "7kW 완속"], ["충전 효율", "90%"]],
        steps: [
          `이틀치 전력량: ${DAILY_KM * 2} ÷ ${CALC_DEFAULTS.efficiency} = ${(dayKwh * 2).toFixed(1)}kWh`,
          `충전 시간: ${(dayKwh * 2).toFixed(1)} ÷ (7 × 0.9) = ${hm(everyOther)}`,
        ],
        result: `저녁에 꽂으면 자기 전에 끝납니다. 한 달에 15번만 자리를 잡으면 되므로 충전기를 매일 차지할 필요가 없습니다.`,
      },
      {
        type: "example",
        title: "예시 2. 100kW 급속에서 20%를 80%까지 채우는 경우",
        given: [["배터리", `${CAP}kWh (예시)`], ["충전기 표시 출력", "100kW"], ["실제 평균 출력", "60kW (가정)"], ["필요 전력량", "36kWh"]],
        steps: [
          `표시 출력으로 계산: 36 ÷ (100 × 0.9) = ${hm(rated100)}`,
          `평균 60kW로 계산: 36 ÷ (60 × 0.9) = ${hm(avg60)}`,
        ],
        result: `같은 충전기인데 ${hm(rated100)}과 ${hm(avg60)}으로 갈립니다. 일정을 짤 때는 충전기에 적힌 숫자 대신 평균 출력을 넣으세요.`,
      },
      {
        type: "table",
        title: `하루 ${DAILY_KM}km를 탈 때 7kW 완속에 꽂는 주기별 시간`,
        headers: ["꽂는 주기", "한 번에 채울 양", "충전 시간", "한 달 횟수"],
        rows: daysPlugged,
        note: `전비 ${CALC_DEFAULTS.efficiency}km/kWh, 효율 90% 가정입니다. 한 달을 30일로 봤습니다.`,
      },
    ],
  },
  {
    heading: "80% 다음부터 느려지는 이유",
    blocks: [
      {
        type: "text",
        paragraphs: [
          "배터리가 차오르면 셀 전압이 올라가고, 차가 배터리를 보호하려고 받는 전력을 줄입니다. 그래서 80%에서 100%까지는 채우는 양이 적은데도 시간이 오래 걸립니다. 이 구간은 출력이 계속 바뀌어 계산기 값과 가장 크게 어긋납니다.",
          "고속도로에서는 80%쯤에서 멈추고 다음 충전소로 가는 편이 보통 더 빠릅니다. 밤새 완속으로 꽂아 둘 때는 기다리는 시간이 없으니 신경 쓰지 않아도 됩니다.",
          "추운 날 급속 충전소에 바로 꽂으면 배터리가 차가워 출력이 낮게 시작합니다. 내비게이션에서 충전소를 목적지로 지정하면 가는 동안 차가 배터리를 데웁니다. 겨울 일정은 충전 효율을 90%에서 75~80%로 낮춰 한 번 더 계산해 두세요. 이 범위는 여유를 잡기 위한 가정입니다.",
        ],
      },
    ],
  },
  {
    heading: "충전 시간을 잘못 잡기 쉬운 입력",
    blocks: [
      {
        type: "list",
        items: [
          "kW와 kWh를 바꿔 넣는 경우. kW는 채우는 속도, kWh는 채울 양입니다. 배터리 칸에는 kWh, 충전기 칸에는 kW를 넣습니다.",
          "RWD 차에 11kW를 넣는 경우. 충전기가 11kW여도 차가 7kW까지만 받으므로 실제보다 짧게 나옵니다.",
          "남은 주행거리를 충전율로 착각하는 경우. 화면 배터리 표시를 %로 바꾼 뒤 그 값을 넣으세요.",
          "옆 칸에 다른 차가 꽂힌 급속기. 한 기계의 전력을 두 대가 나눠 쓰면 출력이 절반 수준으로 떨어질 수 있습니다.",
          "배터리 용량을 60kWh로 그대로 두는 경우. 트림마다 용량이 다릅니다. 충전 전후 화면에 뜬 충전량(kWh)과 오른 %로 나눠 보면 내 차 용량을 어림할 수 있습니다.",
        ],
      },
    ],
  },
];

export default function ChargingTimePage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <div className="mx-auto max-w-4xl px-4 md:px-8">
        <header className="mb-8">
          <span className="inline-flex rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            충전 시간 계산기
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            테슬라 충전 시간 계산기
          </h1>
          <p className="mt-3 text-sm md:text-base leading-7 text-slate-600">
            60kWh 배터리를 20%에서 80%까지 채우면 7kW 완속 기준 약 5시간 43분입니다.
            내 조건을 입력해 계산하고, 충전 곡선과 겨울철 변수까지 함께 확인하세요.
          </p>
        </header>
        <ChargingTimeCalculator />
      </div>

      <PurchaseCrossLinks
        items={[
          {
            href: "/calc/charging",
            label: "충전비 계산기",
            desc: "충전 시간과 함께 봐야 할 월·연 충전 비용을 완속·급속 비율로 계산합니다.",
          },
          {
            href: "/calc/charger-install",
            label: "충전기 설치 비용 계산기",
            desc: "홈 충전기를 설치하면 충전비가 얼마나 줄고 설치비를 언제 회수하는지 계산합니다.",
          },
          {
            href: "/calc/ev-purchase-readiness",
            label: "구매 준비도 체크",
            desc: "충전 환경이 전기차 구매에 적합한지 5문항으로 점검합니다.",
          },
          {
            href: "/answers/tesla-seoul-to-busan",
            label: "서울–부산 장거리 충전 계획",
            desc: "트림과 계절에 따라 중간 충전이 몇 번 필요한지 계산합니다.",
          },
        ]}
      />

      <div className="mt-10">
        <CalcContent
          sections={SECTIONS}
          currentHref="/calc/charging-time"
          dataDate={CALC_DATA_DATE}
          dataNote="공식 사양은 2026년 9월 29일 테슬라 코리아 지원 문서에서 확인했습니다. 계산 예시는 60kWh 배터리, 20%→80%, 충전 효율 90%를 가정합니다. 실제 충전 속도는 배터리 잔량·온도, 차량의 수용 출력, 전기 설비와 충전소 상태에 따라 달라지므로 급속 충전 결과는 산술 하한으로 참고하세요."
          sources={[
            {
              name: "테슬라 공식 — 홈 차징",
              url: "https://www.tesla.com/ko_kr/support/charging/home-charging",
              note: "이동형 커넥터와 Model 3·Y 트림별 월 커넥터 충전 출력",
            },
            {
              name: "테슬라 공식 — 온보드 차저",
              url: "https://www.tesla.com/ko_kr/support/charging/onboard-charger",
              note: "트림별 교류 충전 수용 출력과 직류 충전의 차이",
            },
            {
              name: "테슬라 공식 — 공공 충전",
              url: "https://www.tesla.com/ko_kr/support/charging/public-charging",
              note: "J1772·CHAdeMO 어댑터 출력과 호환 조건",
            },
            {
              name: "테슬라 공식 — 수퍼차징",
              url: "https://www.tesla.com/ko_kr/support/charging/supercharging",
              note: "수퍼차저 이용 조건과 충전 속도에 영향을 주는 요소",
            },
          ]}
        />
      </div>
    </main>
  );
}
