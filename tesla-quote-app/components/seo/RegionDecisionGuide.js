import Link from "@/components/AppLink";
import { TextLink, TextTable } from "@/components/data/DataPageParts";
import { SEOUL_CAR_QUOTA, jejuVersusSeoul, seoulResaleRows } from "@/lib/regionNotes";

const SEOUL_NOTICE = "https://news.seoul.go.kr/env/archives/570727";
const SEOUL_RESALE = "https://news.seoul.go.kr/env/eco/eco-vehicle/sale_apprval";
const num = (n) => n.toLocaleString("ko-KR");

const COPY = {
  seoul: { checkedAt: "2026-12-20", title: "서울: 2026년 접수는 끝났고, 지급은 출고·등록 순서입니다", Body: SeoulBody },
  jeju: { checkedAt: "2026-12-20", title: "제주: 금액보다 접수가 열려 있는 날이 먼저입니다", Body: JejuBody },
};
const DEFAULT_COPY = { checkedAt: "2026-10-12", title: "금액 비교 다음에는 신청 가능 여부를 확인하세요", Body: DefaultBody };

export default function RegionDecisionGuide({ metro, dataDate }) {
  const { checkedAt, title, Body } = COPY[metro.slug] ?? DEFAULT_COPY;
  return (
    <section id="decision-guide" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 md:p-8">
      <p className="text-xs font-semibold text-blue-700">신청 판단 안내 · 확인일 {checkedAt}</p>
      <h2 className="mt-2 text-xl font-black text-slate-900">{title}</h2>
      <Body metro={metro} dataDate={dataDate} />
      <h3 className="mt-8 font-bold text-slate-900">확인할 공식 화면</h3>
      <ul className="mt-3 space-y-2 text-sm leading-6">
        <li><TextLink external href="https://ev.or.kr/nportal/buySupprt/initSubsidyPaymentCheckAction.do">무공해차 통합누리집: 지자체 공고·지급현황 확인</TextLink></li>
        <li><TextLink external href="https://ev.or.kr/nportal/buySupprt/initSubsidyTargetVehicleAction.do">무공해차 통합누리집: 지급대상 차종 확인</TextLink></li>
        <li><TextLink external href="https://www.tesla.com/ko_KR/support/faq">Tesla 공식 FAQ: 최종 결제·보험·등록 안내</TextLink></li>
      </ul>
      <nav aria-label="보조금 판단 후 읽을 가이드" className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5 text-sm font-semibold text-blue-700">
        <Link href="/guides/tesla-subsidy-apply-guide" className="underline">보조금 신청 순서와 담당 주체</Link>
        <Link href="/guides/subsidy-vs-tax-deduction" className="underline">보조금과 세금 감면 구분하기</Link>
        <Link href="/answers" className="underline">전체 구매 가이드</Link>
      </nav>
    </section>
  );
}

function Block({ title, children }) {
  return (
    <div className="mt-7">
      <h3 className="font-bold text-slate-900">{title}</h3>
      <div className="mt-2 space-y-3 text-sm leading-7 text-slate-700">{children}</div>
    </div>
  );
}

function SeoulBody() {
  const q = SEOUL_CAR_QUOTA;
  const resale = seoulResaleRows();
  return (
    <>
      <Block title="하반기 추가 공고에 적힌 물량과 날짜">
        <p>
          서울시는 9월 14일 공고로 승용차 {num(q.added)}대를 더 배정했습니다. 올해 서울의 승용차 보급 계획은 모두{" "}
          {num(q.yearTotal)}대이므로 다섯 대 중 한 대꼴이 9월에 나온 셈입니다. 대수는 취소분과 예산에 따라 바뀔 수 있다고 공고에 적혀 있습니다.
        </p>
        <p>
          추가분은 일반 {num(q.general)}대와 우선순위 {num(q.priority)}대로 나뉩니다. 우선순위는 장애인·차상위 이하 계층, 국가유공자, 소상공인, 다자녀 가구, 생애
          첫 차를 사는 사람, 노후 경유차를 폐차하고 바꾸는 사람 등이 대상입니다. 10월 30일까지 접수되지 않은 우선순위 물량은 일반 물량에 합쳐 쓰기로 했습니다.
        </p>
        <p>
          승용차 신청은 9월 17일 10시에 열려 11월 30일 18시에 닫혔습니다. 지원가능여부 확인 요청은 12월 2일, 지급신청은 12월 9일이 기한이었습니다.
          신청서를 먼저 냈다고 먼저 받지 않습니다. 서울은 출고·등록이 끝난 순서로 지급합니다.
        </p>
        <p>
          <TextLink external href={SEOUL_NOTICE}>서울시 하반기 추가 공고 원문</TextLink>
        </p>
      </Block>
      <Block title="지금 어느 쪽인지에 따라 할 일">
        <p>
          <strong className="text-slate-900">11월 30일 전에 신청했다면</strong> 테슬라 담당자에게 지급신청이 12월 9일 안에 들어갔는지 물어보세요. 차를 받았다는
          사실만으로는 지급이 끝났는지 알 수 없습니다.
        </p>
        <p>
          <strong className="text-slate-900">아직 신청하지 않았다면</strong> 올해 금액은 쓸 수 없습니다. 2027년 서울시 공고는 12월 20일 현재 확인되지 않았습니다.
          표의 금액을 빼지 않은 출고가로 먼저 예산을 세우고, 공고가 나오면 그때 빼는 편이 안전합니다.
        </p>
      </Block>
      <Block title="서울에서 받은 차를 2년 안에 팔면">
        <p>
          등록하고 2년이 안 된 차는 명의를 넘기기 전에 서울시 판매승인을 받아야 합니다. 서울 밖의 지자체로 팔면 서울시가 준 시비를 운행 기간에 따라 돌려줘야
          합니다. 명의는 그대로 두고 이사만 하는 경우는 해당하지 않습니다.
        </p>
        <p>
          국비는 이 계산에 들어가지 않습니다. 서울 시비가 적어서 {resale.cars[0].name} 기준으로는 부담이 크지 않습니다. 다만 명의를 이전할 때 차량등록부서에
          판매승인서를 가져가야 하니, 파는 날짜를 정하기 전에 서울시 누리집에서 신청하세요.
        </p>
        <TextTable
          caption="서울 밖으로 팔 때 돌려주는 시비"
          head={["등록 후 경과", "회수 요율", ...resale.cars.map((c) => c.name)]}
          rows={resale.rows}
        />
        <p>
          <TextLink external href={SEOUL_RESALE}>서울시 전기·수소차 판매승인 안내</TextLink>
        </p>
      </Block>
    </>
  );
}

function JejuBody() {
  const v = jejuVersusSeoul();
  return (
    <>
      <Block title="2026년 접수는 두 번 모두 일찍 닫혔습니다">
        <p>
          제주도 발표를 전한 보도에 따르면 상반기 접수는 예산 633억원이 소진되어 5월에 마감됐습니다.
          추가경정예산 277억원으로 하반기 사업을 다시 열어 승용차는 8월 6일 오후 2시부터 1,200대를 받았고,
          신청이 몰려 8월 12일까지만 받기로 했습니다. 승용차 접수가 열려 있던 기간은 일주일입니다.
        </p>
        <p>
          공고 원문은 이 사이트에서 직접 확인하지 못했습니다. 그래서 위의 신청 상태는 &lsquo;확인 필요&rsquo;로 두었습니다.
          2027년 일정도 아직 확인된 것이 없습니다.
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <TextLink external href="https://www.khan.co.kr/article/202608052058005">하반기 재개·상반기 마감 보도(경향신문)</TextLink>
          <TextLink external href="https://jnuri.net/news/article.html?no=69475">접수 시각·물량 보도(제이누리)</TextLink>
          <TextLink external href="https://m.bobaedream.co.kr/board/bbs_view/cnews/3298/2/43">하반기 조기 마감 보도(보배드림 뉴스)</TextLink>
        </p>
      </Block>
      <Block title="서울에서 사는 것과 비교하면">
        <p>
          출고가와 국비는 전국이 같아서 차이는 모두 도비에서 나옵니다. 제주는 트림에 따라 서울보다 {v.minGap}에서 {v.maxGap}까지 적게 듭니다. 비싼 트림일수록
          차이가 커지는 것이 아니라, 국비를 많이 받는 트림일수록 커집니다.
        </p>
        <TextTable caption="제주와 서울의 보조금 차감 차량가 차이" head={["트림", "제주 차량가", "서울보다", `${v.months}개월 할부로 매달`]} rows={v.rows} />
        <p>
          마지막 열은 차이 나는 금액을 연 {v.rate}%로 {v.months}개월 나눴을 때의 월 납입금입니다. 취득세와 등록비, 탁송비는 넣지 않았습니다.
        </p>
      </Block>
      <Block title="접수를 놓치면 얼마가 더 필요한가">
        <p>
          {v.baseName} 보조금은 {v.baseSubsidy}입니다. 접수가 닫힌 뒤에 차를 받으면 이 돈을 직접 내야 하고, 전부 할부에 얹으면 매달 {v.baseMonthly}이 늘어납니다.
          접수가 일주일 만에 끝난 해도 있었으니, 이만큼 늘어도 감당되는지를 주문 전에 먼저 계산해 두세요.
        </p>
      </Block>
      <Block title="내년에 제주에서 살 계획이라면">
        <ul className="list-disc space-y-2 pl-5">
          <li>공고일에 맞춰 바로 신청할 수 있도록 계약 내용과 주민등록 서류를 미리 맞춰 둡니다. 신청은 제조·수입사가 대신할 수 있으므로 테슬라 담당자와 접수 시점을 먼저 정합니다.</li>
          <li>인도 예정일이 늦은 주문일수록 다음 공고로 밀릴 수 있습니다. 담당자에게 예상 인도 시기를 접수일과 함께 물어보세요.</li>
          <li>제주도는 양방향 충전(V2G) 차량과 충전기 설치에 추가 지원이 있다고 발표했습니다. 테슬라 트림이 대상인지 확인하지 못했으므로 예산에 넣지 않습니다.</li>
        </ul>
      </Block>
    </>
  );
}

function DefaultBody({ metro, dataDate }) {
  return (
    <>
      <p className="mt-4 text-sm leading-7 text-slate-700">
        아래 표는 {dataDate} 보조금 자료입니다. 오늘의 지급액이나 예산 잔액은 아닙니다.
        지금 계약할지 결정하려면 금액, 신청 자격, 출고 일정 세 가지가 모두 확인되어야 합니다.
      </p>
      <p className="mt-3 text-sm leading-7 text-slate-600">
        {metro.name}의 최신 접수 마감·거주 요건·잔여 예산을 이 페이지에서 검증한 것은 아닙니다.
        지역 이름만으로 지원 조건을 추정하지 말고 아래 공식 지급현황에서 해당 지자체 공고를 열어 확인하세요.
        {metro.type === "do" && " 도 전체 최대값은 내 주소지의 지급액이 아닙니다. 실제 시·군을 선택해 비교하세요."}
      </p>
      <h3 className="mt-6 font-bold text-slate-900">계약 전 메모해 둘 네 가지</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600">
        <li>공고명·공고일과 신청자 구분: 개인·사업자·법인의 주소지 및 거주 요건이 무엇인지 확인합니다.</li>
        <li>차량의 인증 차종명: 판매 이름이 비슷해도 내 트림이 지급대상 목록과 일치하는지 확인합니다.</li>
        <li>신청 접수·선정·출고·등록 상태: 담당자에게 각 단계를 나누어 묻고 확인한 날짜를 남깁니다.</li>
        <li>최종 구매 가격표와 별도 비용: 보험·등록·금융비용, 추가 지원 미인정 시 부족한 자금을 확인합니다.</li>
      </ul>
    </>
  );
}
