import Link from "@/components/AppLink";
import SubsidyStatusNotice from "@/components/SubsidyStatusNotice";

/**
 * 홈 히어로 — 좌측 카피 / 우측 실데이터 프리뷰 카드의 2단 구조.
 *
 * 우측 카드는 목업이 아니라 latest.csv 스냅샷에서 계산한 실제 값이다.
 * "같은 차인데 지역에 따라 실구매가가 달라진다"는 이 사이트의 존재 이유를
 * 스크롤 없이 숫자로 먼저 보여주는 것이 목적이다.
 */

function Arrow({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

const man = (won) => `${Math.round(won / 10000).toLocaleString()}만원`;

/** 동률 지역 묶음 이름: 1곳이면 그 이름, 여러 곳이면 '첫 지역 외 N곳' */
function groupName(regions) {
  if (!regions.length) return "";
  return regions.length === 1 ? regions[0].name : `${regions[0].name} 외 ${regions.length - 1}곳`;
}

export default function HomeHero({ preview }) {
  const { national } = preview;
  const { max, min } = national;
  const netPrice = (subsidyManwon) => preview.price - subsidyManwon * 10000;

  return (
    <section className="border-b border-tesla-line bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:gap-12 md:px-8 md:py-20">
        {/* ── 좌: 카피 ── */}
        <div>
          <span className="inline-flex rounded-md bg-tesla-blueSoft px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-tesla-blue">
            지역별 보조금 자동 반영
          </span>

          <h1 className="mt-5 text-[34px] font-black leading-[1.12] tracking-tight text-tesla-ink md:text-[52px]">
            테슬라, 내 지역에선
            <br />
            실제로 얼마인가.
          </h1>

          <p className="mt-5 max-w-lg break-keep text-sm leading-7 text-tesla-ink70 md:text-base">
            국고보조금은 전국이 같지만 지자체 보조금은 사는 곳에 따라 달라집니다. 무공해차 통합누리집
            자료를 시·군 단위로 모아 내 지역의 예상 차량가와 월납입금을 계산합니다.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/subsidy"
              className="inline-flex items-center gap-2 rounded-md bg-tesla-ink px-6 py-3.5 text-sm font-bold text-white transition hover:bg-tesla-blue"
            >
              내 지역 실구매가 계산
              <Arrow />
            </Link>
            <Link
              href="/subsidy/data"
              className="inline-flex items-center gap-2 rounded-md border border-tesla-ink bg-white px-6 py-3.5 text-sm font-bold text-tesla-ink transition hover:bg-tesla-mist"
            >
              전국 보조금 표 보기
            </Link>
          </div>

          <p className="mt-6 text-xs leading-6 text-slate-600">
            보조금 자료 {preview.dataDate} 기준. 현재 지급액·잔여 예산은 실시간 반영하지 않습니다.
            표의 차량가는 취득세·등록비·보험·옵션·할부 이자를 제외한 비교값입니다.
          </p>
          <Link href="/subsidy/seoul#decision-guide" className="mt-3 inline-block text-sm font-semibold text-tesla-blue underline underline-offset-4">
            서울 구매자: 금액보다 먼저 확인할 신청·출고 조건
          </Link>
        </div>

        {/* ── 우: 실데이터 프리뷰 ── */}
        <div className="rounded-2xl border border-tesla-line bg-tesla-mist/60 p-4 md:p-6">
          <div className="rounded-xl border border-tesla-line bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
              같은 차, 다른 지역
            </p>
            <p className="mt-2 text-base font-black text-tesla-ink">{preview.trimLabel}</p>
            <p className="text-xs text-slate-500">차량 가격 {man(preview.price)}</p>

            {/* 전국 최대 보조금 지역 */}
            <div className="mt-5 rounded-xl border border-tesla-blue/30 bg-tesla-blueSoft p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-tesla-ink">{groupName(max.regions)}</span>
                <span className="rounded-full bg-tesla-blue px-2 py-0.5 text-[10px] font-bold text-white">
                  전국 최대
                </span>
              </div>
              <SubsidyStatusNotice
                codes={max.regions.map((r) => r.code)}
                variant="tag"
                className="mt-2"
              />
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div>
                  <p className="text-[10px] text-slate-500">보조금</p>
                  <p className="text-sm font-black text-tesla-blue">
                    {max.subsidyManwon.toLocaleString()}만원
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">보조금 차감 차량가</p>
                  <p className="text-sm font-black text-tesla-ink">{man(netPrice(max.subsidyManwon))}</p>
                </div>
              </div>
            </div>

            {national.spreadManwon > 0 ? (
              <p className="mt-3 rounded-lg bg-tesla-mist px-3 py-2.5 text-[11px] leading-5 text-tesla-ink70">
                전국 {national.regionCount.toLocaleString()}개 지역 중 최소는{" "}
                {groupName(min.regions)} {min.subsidyManwon.toLocaleString()}만원으로, 같은 트림인데
                보조금이 최대{" "}
                <b className="text-tesla-ink">{national.spreadManwon.toLocaleString()}만원</b> 차이 납니다.
              </p>
            ) : null}

            {/* 특별·광역시·세종·제주 */}
            {preview.metroGroups.length > 0 ? (
              <>
                <p className="mt-5 text-[11px] font-bold text-slate-500">
                  특별·광역시·세종·제주 {preview.metroCount}곳
                </p>
                <ul className="mt-2 divide-y divide-tesla-line">
                  {preview.metroGroups.map((g, i) => (
                    <li key={g.subsidyManwon} className="flex items-start justify-between gap-3 py-2.5">
                      <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-semibold text-tesla-ink">
                        {g.regions.map((r, j) => (
                          <span key={r.code} className="inline-flex items-center gap-1">
                            {r.name}
                            <SubsidyStatusNotice codes={[r.code]} variant="tag" hideUnknown />
                            {j < g.regions.length - 1 ? <span className="text-slate-300">·</span> : null}
                          </span>
                        ))}
                        {i === 0 && preview.metroGroups.length > 1 ? (
                          <span className="rounded-full bg-tesla-mist px-1.5 py-0.5 text-[10px] font-bold text-tesla-ink70">
                            표시된 지역 중 최대
                          </span>
                        ) : null}
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <span className="text-[11px] text-slate-500">
                          보조금 {g.subsidyManwon.toLocaleString()}만원
                        </span>
                        <span className="text-xs font-bold text-tesla-ink70">{man(netPrice(g.subsidyManwon))}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[10px] leading-4 text-slate-500">
                  상태 표시가 없는 지역은 신청 상태를 아직 확인하지 못했습니다(확인 필요).
                </p>
              </>
            ) : null}
          </div>

          <Link
            href="/subsidy"
            className="mt-4 flex items-center justify-between rounded-xl bg-tesla-ink px-4 py-3.5 text-sm font-bold text-white transition hover:bg-tesla-blue"
          >
            내 지역으로 계산하기
            <Arrow size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
