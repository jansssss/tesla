import Link from "@/components/AppLink";

export default function RegionDecisionGuide({ metro, dataDate }) {
  const isSeoul = metro.slug === "seoul";
  const isJeju = metro.slug === "jeju";
  return (
    <section id="decision-guide" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 md:p-8">
      <p className="text-xs font-semibold text-blue-700">신청 판단 안내 · 확인일 {isJeju ? "2026-12-20" : "2026-10-12"}</p>
      <h2 className="mt-2 text-xl font-black text-slate-900">
        {isSeoul ? "서울: 계약 순서보다 출고·등록 가능 시점을 먼저 확인하세요" : isJeju ? "제주: 금액보다 접수가 열려 있는 날이 먼저입니다" : "금액 비교 다음에는 신청 가능 여부를 확인하세요"}
      </h2>
      <p className="mt-4 text-sm leading-7 text-slate-700">
        아래 표는 {dataDate} 보조금 자료입니다. 오늘의 지급액이나 예산 잔액은 아닙니다.
        지금 계약할지 결정하려면 금액, 신청 자격, 출고 일정 세 가지가 모두 확인되어야 합니다.
      </p>
      {isSeoul ? (
        <>
          <div className="mt-5 rounded-xl bg-blue-50 p-5 text-sm leading-7 text-slate-700">
            <h3 className="font-bold text-slate-900">하반기 공고에서 확인한 것과 아직 모르는 것</h3>
            <p className="mt-2">
              서울시 9월 14일 추가 공고의 전기승용 신청기간은 2026년 9월 17일 10시부터
              11월 30일 18시까지입니다. 예산이 소진되면 일찍 마감하며, 신청 접수 순서가 아닌
              출고·등록 순으로 지급합니다. 지원가능여부확인 요청 기한은 12월 2일,
              지급신청 기한은 12월 9일로 서로 다릅니다.
            </p>
            <p className="mt-2">
              추가 배정 발표만으로 지금 예산이 남아 있다고 볼 수 없습니다. 이 페이지에서는
              현재 잔여 물량, 개인별 선정 상태, 7월 이후 트림별 지급액 변경 여부를 확인하지 못했습니다.
            </p>
            <a className="mt-2 inline-block font-semibold text-blue-700 underline" href="https://news.seoul.go.kr/env/archives/570727" target="_blank" rel="noopener noreferrer">
              서울시 하반기 추가 공고 원문
            </a>
          </div>
          <h3 className="mt-6 font-bold text-slate-900">같은 차를 주문해도 판단이 달라지는 두 경우</h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="text-sm font-bold">출고 일정과 신청 상태를 확인한 구매자</h4>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                예를 들어 인도 일정이 잡혔다면 담당자에게 지원 선정 여부와 등록 일정이 공고 기한에
                맞는지 확인합니다. 확인된 보조금을 최종 구매 가격표와 대조한 다음 보험·등록 비용과
                결제일에 필요한 현금을 준비합니다. 인도 일정 확정만으로 보조금 확정은 아닙니다.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="text-sm font-bold">주문만 했고 인도일은 미정인 구매자</h4>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                신청기간이 남았다는 이유만으로 보조금을 차감해 예산을 확정하지 않습니다.
                기본 보조금을 받는 경우와 못 받는 경우를 각각 계산하고, 출고가 늦어질 때의
                자금 차이를 감당할 수 있는지 먼저 봅니다. 이 예시는 판단 방법이며 지급 예측이 아닙니다.
              </p>
            </div>
          </div>
        </>
      ) : isJeju ? (
        <>
          <div className="mt-5 rounded-xl bg-blue-50 p-5 text-sm leading-7 text-slate-700">
            <h3 className="font-bold text-slate-900">2026년 접수는 두 번 모두 일찍 닫혔습니다</h3>
            <p className="mt-2">
              제주도 발표를 전한 보도에 따르면 상반기 접수는 예산 633억원이 소진되어 5월에 마감됐습니다.
              추가경정예산 277억원으로 하반기 사업을 다시 열어 승용차는 8월 6일 오후 2시부터 1,200대를 받았고,
              신청이 몰려 8월 12일까지만 받기로 했습니다. 승용차 접수가 열려 있던 기간은 일주일입니다.
            </p>
            <p className="mt-2">
              공고 원문은 이 사이트에서 직접 확인하지 못했습니다. 그래서 위의 신청 상태는 &lsquo;확인 필요&rsquo;로 두었습니다.
              2027년 일정도 아직 확인된 것이 없습니다.
            </p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <a className="font-semibold text-blue-700 underline" href="https://www.khan.co.kr/article/202608052058005" target="_blank" rel="noopener noreferrer">
                하반기 재개·상반기 마감 보도(경향신문)
              </a>
              <a className="font-semibold text-blue-700 underline" href="https://jnuri.net/news/article.html?no=69475" target="_blank" rel="noopener noreferrer">
                접수 시각·물량 보도(제이누리)
              </a>
              <a className="font-semibold text-blue-700 underline" href="https://m.bobaedream.co.kr/board/bbs_view/cnews/3298/2/43" target="_blank" rel="noopener noreferrer">
                하반기 조기 마감 보도(보배드림 뉴스)
              </a>
            </p>
          </div>
          <h3 className="mt-6 font-bold text-slate-900">내년에 제주에서 살 계획이라면</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600">
            <li>공고일에 맞춰 바로 신청할 수 있도록 계약 내용과 주민등록 서류를 미리 맞춰 둡니다. 신청서는 제조·수입사가 넣으므로 테슬라 담당자와 접수 시점을 먼저 정합니다.</li>
            <li>접수가 일주일 만에 끝난 해에는 인도 예정일이 늦은 주문일수록 다음 공고로 밀릴 수 있습니다. 보조금 없는 금액으로도 자금이 되는지 먼저 계산합니다.</li>
            <li>제주도는 양방향 충전(V2G) 차량과 충전기 설치에 추가 지원이 있다고 발표했습니다. 테슬라 트림이 대상인지 확인하지 못했으므로 예산에 넣지 않습니다.</li>
          </ul>
        </>
      ) : (
        <p className="mt-3 text-sm leading-7 text-slate-600">
          {metro.name}의 최신 접수 마감·거주 요건·잔여 예산을 이 페이지에서 검증한 것은 아닙니다.
          지역 이름만으로 지원 조건을 추정하지 말고 아래 공식 지급현황에서 해당 지자체 공고를 열어 확인하세요.
          {metro.type === "do" && " 도 전체 최대값은 내 주소지의 지급액이 아닙니다. 실제 시·군을 선택해 비교하세요."}
        </p>
      )}
      <h3 className="mt-6 font-bold text-slate-900">계약 전 메모해 둘 네 가지</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600">
        <li>공고명·공고일과 신청자 구분: 개인·사업자·법인의 주소지 및 거주 요건이 무엇인지 확인합니다.</li>
        <li>차량의 인증 차종명: 판매 이름이 비슷해도 내 트림이 지급대상 목록과 일치하는지 확인합니다.</li>
        <li>신청 접수·선정·출고·등록 상태: 담당자에게 각 단계를 나누어 묻고 확인한 날짜를 남깁니다.</li>
        <li>최종 구매 가격표와 별도 비용: 보험·등록·금융비용, 추가 지원 미인정 시 부족한 자금을 확인합니다.</li>
      </ul>
      <h3 className="mt-6 font-bold text-slate-900">확인할 공식 화면</h3>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-blue-700">
        <li><a href="https://ev.or.kr/nportal/buySupprt/initSubsidyPaymentCheckAction.do" target="_blank" rel="noopener noreferrer" className="underline">무공해차 통합누리집: 지자체 공고·지급현황 확인</a></li>
        <li><a href="https://ev.or.kr/nportal/buySupprt/initSubsidyTargetVehicleAction.do" target="_blank" rel="noopener noreferrer" className="underline">무공해차 통합누리집: 지급대상 차종 확인</a></li>
        <li><a href="https://www.tesla.com/ko_KR/support/faq" target="_blank" rel="noopener noreferrer" className="underline">Tesla 공식 FAQ: 최종 결제·보험·등록 안내</a></li>
      </ul>
      <p className="mt-3 text-xs leading-6 text-slate-500">확인일은 안내 자료를 읽은 날짜이며 보조금·차량 가격의 갱신일이 아닙니다. 지급현황은 공식 화면에서 직접 확인해야 합니다.</p>
      <nav aria-label="보조금 판단 후 읽을 가이드" className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5 text-sm font-semibold text-blue-700">
        <Link href="/guides/tesla-subsidy-apply-guide" className="underline">보조금 신청 순서와 담당 주체</Link>
        <Link href="/guides/subsidy-vs-tax-deduction" className="underline">보조금과 세금 감면 구분하기</Link>
        <Link href="/answers" className="underline">전체 구매 가이드</Link>
      </nav>
    </section>
  );
}
