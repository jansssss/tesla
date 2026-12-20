import { pageIndexing } from "@/lib/indexing";
import { ArticleBody, DataHeader, PlainTable, Section, SOURCE_URL, TextLink, TextTable, dateKo, man } from "@/components/data/DataPageParts";
import { ACQ_TAX_SOURCES, EV_ACQ_TAX_CAP_2026 } from "@/lib/acquisitionTax";
import { ASSUMPTION_SOURCES, CALC_DEFAULTS, FUEL_PRICE, PUBLIC_CHARGE_RATES } from "@/lib/calcExtra";
import { DEFAULT_LOAN_RATE } from "@/lib/quoteCalculations";
import { SNAPSHOTS } from "@/lib/subsidyHistory";
import { VEHICLE_DATA_VERIFIED_AT, VEHICLE_TRIMS } from "@/lib/vehicleData";

const LATEST = SNAPSHOTS.at(-1);
const won = (n) => `${Number(n).toLocaleString("ko-KR")}원`;
const manWon = (n) => man(Math.round(n / 10000));

export const metadata = {
  title: "데이터 출처와 계산 기준",
  description: "차량 가격, 보조금, 충전비, 세금, 금리를 어디에서 가져왔고 언제 확인했는지, 계산기에 들어 있는 기본값이 무엇인지 정리했습니다.",
  ...pageIndexing("/data-sources"),
};

const Src = ({ source }) => (
  <TextLink href={source.url} external>
    {source.name}
  </TextLink>
);

export default function DataSourcesPage() {
  return (
    <main className="page bg-tesla-mist/40">
      <DataHeader title="데이터 출처와 계산 기준">
        <p>
          계산기에는 공식 자료에서 가져온 값과 이 사이트가 정한 가정이 섞여 있습니다. 둘을 나눠 적었습니다. 가정은 계산기에서 본인 견적으로 바꿔
          넣으세요.
        </p>
      </DataHeader>

      <ArticleBody>
        <Section id="official" title="공식 자료에서 가져온 값">
          <TextTable
            caption="공식 자료에서 가져온 값과 확인일"
            head={["항목", "내용과 출처", "확인한 날"]}
            rows={[
              [
                "국비·지방비",
                <>
                  {LATEST.regionCount}개 지자체의 트림별 금액. <Src source={ASSUMPTION_SOURCES.subsidy} />
                </>,
                dateKo(LATEST.date),
              ],
              [
                "출고가",
                <>
                  부가가치세가 포함된 기본 사양 판매가. 유료 색상과 옵션은 넣지 않았습니다. <Src source={ASSUMPTION_SOURCES.price} />
                </>,
                dateKo(VEHICLE_DATA_VERIFIED_AT),
              ],
              [
                "취득세",
                <>
                  부가세를 뺀 차값의 7%에서 최대 {manWon(EV_ACQ_TAX_CAP_2026)} 감면. <Src source={ACQ_TAX_SOURCES[2]} />
                </>,
                "2026년 12월 17일",
              ],
              [
                "자동차세",
                <>
                  배기량이 없는 비영업용 승용차, 지방교육세 포함 연 {won(CALC_DEFAULTS.taxPerYear)}. <Src source={ASSUMPTION_SOURCES.carTax} />
                </>,
                "2026년 12월 20일",
              ],
              [
                "충전 단가",
                <>
                  공공충전기 완속 {CALC_DEFAULTS.slowPrice}원, 급속 {CALC_DEFAULTS.fastPrice}원/kWh({dateKo(PUBLIC_CHARGE_RATES.effectiveFrom)} 시행).
                  민간 충전소와 수퍼차저는 요금이 다릅니다. <Src source={ASSUMPTION_SOURCES.publicCharge} />
                </>,
                dateKo(PUBLIC_CHARGE_RATES.checkedAt),
              ],
              [
                "휘발유 단가",
                <>
                  전국 주유소 평균 {won(CALC_DEFAULTS.ice.fuelPrice)}/L({FUEL_PRICE.week}). <Src source={ASSUMPTION_SOURCES.fuel} />
                </>,
                dateKo(FUEL_PRICE.checkedAt),
              ],
            ]}
          />
          <p>
            보조금의 원자료는{" "}
            <TextLink href={SOURCE_URL} external>
              지자체 차종별 보조금 조회 화면
            </TextLink>
            입니다. 예산이 끝났는지는 이 자료에 나오지 않습니다.
          </p>
        </Section>

        <Section id="assumptions" title="이 사이트가 정한 가정">
          <TextTable
            caption="계산기 기본값 가운데 가정으로 넣은 값"
            head={["항목", "기본값", "바꿔 넣을 값"]}
            rows={[
              ["할부 금리", `연 ${DEFAULT_LOAN_RATE}%`, "금융사에서 받은 승인 금리"],
              ["보험료", `연 ${manWon(CALC_DEFAULTS.insurancePerYear)}`, "보험사 다이렉트 견적"],
              ["전비", `${CALC_DEFAULTS.efficiency}km/kWh`, "차량 화면에 나오는 평균 전비"],
              ["차값 하락", `해마다 ${CALC_DEFAULTS.depreciationRate}%씩`, "같은 연식 중고 시세"],
              ["가솔린차 연비", `${CALC_DEFAULTS.ice.fuelEfficiency}km/L`, "지금 타는 차의 실제 연비"],
              ["가솔린차 정비비", `연 ${manWon(CALC_DEFAULTS.ice.maintenancePerYear)}`, "작년에 쓴 정비비"],
            ]}
          />
          <p>
            이 값들은 평균이나 추천이 아니라 계산을 시작하기 위한 숫자입니다. 특히 보험료는 나이와 사고 이력에 따라 크게 달라집니다.
          </p>
        </Section>

        <Section id="prices" title="계산에 쓰는 출고가">
          <PlainTable
            caption="트림별 출고가와 인증 주행거리"
            head={["트림", "출고가", "인증 주행거리"]}
            rows={VEHICLE_TRIMS.map((t) => [t.trimFull, manWon(t.priceKrw), t.rangeKm ? `${t.rangeKm}km` : "미확인"])}
          />
          <p>주문 화면의 가격이 표와 다르면 주문 화면이 맞습니다. 알려 주시면 확인해서 고치겠습니다.</p>
        </Section>

        <Section id="excluded" title="계산에 넣지 않은 비용">
          <p>
            공채 매입비, 번호판과 등록 대행비, 타이어와 소모품, 주차비는 사람마다 차이가 커서 합계에 넣지 않았습니다. 총소유비용 계산에는 할부
            이자도 빠져 있으므로 할부로 산다면 월 실제 부담금 계산기의 총이자를 더해야 합니다.
          </p>
        </Section>

        <Section id="log" title="보조금 자료를 모은 날">
          <PlainTable
            caption="보조금 자료 수집일과 지자체 수"
            head={["수집일", "지자체 수"]}
            rows={[...SNAPSHOTS].reverse().map((s) => [dateKo(s.date), `${s.regionCount}곳`])}
          />
          <p>
            어느 지역이 얼마나 바뀌었는지는 <TextLink href="/subsidy/changes">보조금 변경 이력</TextLink>에, 자료를 확인하는 방법은{" "}
            <TextLink href="/about">사이트 소개</TextLink>에 있습니다.
          </p>
        </Section>
      </ArticleBody>
    </main>
  );
}
