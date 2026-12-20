import Link from '@/components/AppLink';

export const metadata = {
  title: '사이트 소개',
  description: '하우머치 테슬라는 환경부·지자체 보조금 공고를 분석해 테슬라 실구매가를 지역별로 계산해주는 정보 사이트입니다.',
  alternates: { canonical: 'https://www.paytesla.kr/about' },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* 뒤로가기 */}
        <div className="mb-8">
          <Link href="/" className="text-red-600 hover:text-red-700 text-sm font-medium">
            ← 홈으로 돌아가기
          </Link>
        </div>

        <article className="bg-white rounded-lg shadow-md p-8 md:p-12 space-y-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            사이트 소개
          </h1>

          {/* 사이트 소개 */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-4">하우머치 테슬라는 어떤 사이트인가요</h2>
            <p className="text-sm text-gray-700 leading-relaxed mb-4">
              테슬라를 구매할 때 가장 어려운 부분은 <strong>"내가 실제로 얼마를 내야 하는가"</strong>를 파악하는 것입니다.
              국고보조금과 지방보조금이 따로 있고, 지방보조금은 시·군·구마다 다 다릅니다.
              여기에 청년·다자녀 가산 혜택까지 붙으면 계산이 복잡해집니다.
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              하우머치 테슬라는 무공해차 통합누리집과 각 지자체가 공개한 보조금 공고문을 분석해
              모델별·지역별 실구매가를 계산해주는 사이트입니다.
              공식 공고 전 예상 보조금이나 가격 전망은 제공하지 않으며,
              공식 발표가 나온 뒤 이전 기준과 달라진 변경점만 분석합니다.
            </p>
          </section>

          {/* 운영자 소개 */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-4">운영자 소개</h2>
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gray-900 text-lg font-black text-white">
                js
              </div>
              <div className="space-y-3 text-sm text-gray-700 leading-relaxed">
                <p>
                  안녕하세요, 이 사이트를 운영하는 <strong>jans</strong>입니다.
                  저는 자동차나 IT 업계와는 무관한 <strong>평범한 직장인</strong>입니다.
                  최근 전기차를 직접 구매하면서, 국고보조금·지자체보조금·청년/다자녀 가산까지 얽힌
                  실구매가 계산이 너무 복잡하다는 걸 직접 겪었습니다.
                </p>
                <p>
                  "이걸 누구나 클릭 몇 번으로 확인할 수 있으면 좋겠다"는 생각에서 이 사이트를 시작했습니다.
                  최근의 AI·자동화 도구를 활용해 흩어진 보조금 공고 데이터를 모으고,
                  지역별 실구매가를 바로 계산해주는 도구를 만들어 정리하고 있습니다.
                </p>
                <p>
                  자동차 판매나 금융상품 중개를 하지 않으며 특정 선택을 정답처럼 권하지 않습니다.
                  <strong> 같은 고민을 먼저 해본 한 명의 실구매자</strong>로서, 공식 문서에서 확인되는
                  사실과 사이트가 계산한 예시를 구분해 설명합니다.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-4">글과 계산기는 이렇게 검수합니다</h2>
            <ol className="space-y-3 text-sm text-gray-700">
              {[
                "구매자가 실제로 결정해야 할 질문을 먼저 정하고, 필요한 가격·자격·기한 항목을 나눕니다.",
                "테슬라 공식 사이트, 무공해차 통합누리집, 지자체 공고 등 1차 출처를 우선 확인합니다.",
                "출처에서 가져온 수치와 하우머치 테슬라가 계산한 예시를 분리하고 계산 조건을 함께 적습니다.",
                "글 초안을 만들 때 AI 도구를 함께 사용합니다. jans가 직접 읽고 출처·수치·조건을 대조한 글에는 검수일을 표시합니다.",
              ].map((item, index) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{item}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-gray-600 leading-relaxed">
              검수일이 없는 글은 아직 운영자의 직접 검수를 마치지 않은 글입니다. 세부 기준은{" "}
              <Link href="/editorial-policy" className="text-red-600 hover:underline">콘텐츠 정책</Link>,
              계산 가정은{" "}
              <Link href="/data-sources" className="text-red-600 hover:underline">데이터 출처 및 계산 기준</Link>에서 확인할 수 있습니다.
            </p>
          </section>

          {/* 데이터 신뢰성 */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-4">데이터 수집 방법</h2>
            <ul className="space-y-3 text-sm text-gray-700">
              {[
                {
                  title: "정부 전기차 보조금 공고",
                  desc: "무공해차 통합누리집과 주무 부처의 무공해차 보급사업 공고문을 직접 확인합니다.",
                },
                {
                  title: "지자체 보조금 공고",
                  desc: "17개 광역시도 + 주요 기초자치단체의 개별 보조금 공고를 수집·정리합니다.",
                },
                {
                  title: "사이트 자체 계산",
                  desc: "공식 수치에 적용한 계산식과 입력 조건을 분리해 표기하고, 결과를 역산해 오류를 확인합니다.",
                },
                {
                  title: "테슬라 코리아 공식 출고가",
                  desc: "모델별 출고가는 테슬라 코리아 공식 가격 기준으로 반영합니다.",
                },
              ].map(({ title, desc }) => (
                <li key={title} className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5 font-bold flex-shrink-0">•</span>
                  <span><strong>{title}</strong> — {desc}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 운영 원칙 */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-4">운영 원칙</h2>
            <ul className="space-y-3 text-sm text-gray-700">
              {[
                { title: "공고 기반", desc: "계산 데이터는 공개된 공고문을 근거로 하며, 출처를 확인할 수 있습니다." },
                { title: "정기 업데이트", desc: "보조금 공고가 나오면 데이터를 갱신하고, 업데이트 시점을 표기합니다." },
                { title: "사람의 검수 표시", desc: "자동화 도구로 만든 새 글은 운영자가 검수하기 전까지 공개하지 않으며, 검수를 마친 글에만 검수일을 표시합니다." },
                { title: "오류 수정", desc: "오류 제보는 영업일 기준 3일 안에 검토하고, 수정한 글에는 수정일을 표시합니다." },
              ].map(({ title, desc }) => (
                <li key={title} className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5 font-bold flex-shrink-0">▸</span>
                  <span><strong>{title}</strong> — {desc}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 면책 */}
          <section className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 mb-3">정보 정확성 및 면책 사항</h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-3">
              본 사이트에서 제공하는 보조금 정보는 공개된 공고문을 바탕으로 작성되었으며,
              최대한 정확한 정보를 제공하기 위해 노력합니다.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed mb-3">
              단, 보조금 정책은 지자체 예산 소진 및 정책 변경으로 달라질 수 있습니다.
              최종 구매 결정 전 반드시 해당 지자체와 테슬라 코리아 공식 채널을 통해 확인하세요.
            </p>
            <p className="text-sm text-gray-500">
              자세한 내용은{' '}
              <Link href="/disclaimer" className="text-red-600 hover:underline">면책조항</Link>을 참고해주세요.
            </p>
          </section>

          {/* 문의 */}
          <section className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 mb-3">문의하기</h2>
            <p className="text-sm text-gray-600 mb-3">
              보조금 데이터 오류, 계산기 버그, 개선 제안은 언제든 환영합니다.
            </p>
            <p className="text-sm text-gray-700">
              이메일:{' '}
              <a href="mailto:goooods@naver.com" className="text-red-600 hover:underline">goooods@naver.com</a>
            </p>
            <p className="mt-2">
              <Link href="/contact" className="text-red-600 hover:underline text-sm font-medium">
                문의 페이지로 이동 →
              </Link>
            </p>
          </section>

        </article>
      </div>
    </main>
  );
}
