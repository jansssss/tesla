/**
 * 사이트 워드마크. 사이트 이름을 본문과 같은 고딕체로 쓴다.
 * 테슬라 로고 서체를 떠올리게 하는 글자 모양(가로획만 남긴 E, 가운데 획이 없는 A 등)을 쓰지 않는다.
 * 같은 모양의 이미지가 public/brand/logo.png에 있다(구조화 데이터용).
 */
export default function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" aria-hidden="true" className="h-9 w-9 shrink-0 md:h-10 md:w-10">
        <rect width="40" height="40" rx="9" fill="#171a20" />
        <path d="M13.5 33V10.5h8a6.75 6.75 0 0 1 0 13.5h-8" fill="none" stroke="#f4512c" strokeWidth="5" />
      </svg>
      <span className="leading-none">
        <span className="block whitespace-nowrap text-[17px] font-black tracking-tight text-tesla-ink md:text-xl">하우머치 테슬라</span>
        <span className="mt-1 block text-[11px] font-medium text-slate-600 md:text-xs">paytesla.kr</span>
      </span>
    </span>
  );
}
