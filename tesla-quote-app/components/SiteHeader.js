"use client";

import Link from "@/components/AppLink";
import { usePathname } from "next/navigation";
import Image from "next/image";

const isDataHub = (p) => p === "/subsidy/data" || p === "/subsidy/changes";

// 데이터 허브(전국 보조금 표)를 맨 앞에 두고 파란색으로 강조한다.
const NAV_ITEMS = [
  { href: "/subsidy/data",   label: "전국 보조금 표", primary: true, match: isDataHub },
  { href: "/subsidy",        label: "보조금 계산기", match: (p) => p.startsWith("/subsidy") && !isDataHub(p) },
  { href: "/calc",           label: "계산기",       match: (p) => p.startsWith("/calc") },
  { href: "/answers",        label: "가이드",       match: (p) => p.startsWith("/answers") || p.startsWith("/guides") },
  { href: "/models/model-y", label: "모델",         match: (p) => p.startsWith("/models") || p.startsWith("/compare") },
  { href: "/about",          label: "소개",         match: (p) => p === "/about" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f4512c] focus-visible:ring-offset-2"
        >
          <Image
            src="/brand/wordmark.png"
            alt="PAYTESLA 하우머치 테슬라"
            width={930}
            height={270}
            priority
            className="h-auto w-[142px] md:w-[166px]"
          />
        </Link>

        {/* 데스크톱 전용 상단 네비.
            모바일은 같은 동선을 하단 탭바(MobileTabBar)에서 제공한다 —
            좁은 화면에서 로고 + pill 5개를 한 줄에 두면 375px에서 가로로 넘친다. */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="메인 메뉴">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname ?? "");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-slate-950 text-white"
                    : item.primary
                    ? "bg-tesla-blue text-white hover:bg-tesla-blueDark"
                    : "border border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 모바일 전용 우측 바로가기 */}
        <Link
          href="/subsidy/data"
          className="flex h-10 shrink-0 items-center rounded-full bg-[#3457dc] px-4 text-xs font-bold text-white md:hidden"
        >
          전국 보조금 표
        </Link>
      </div>
    </header>
  );
}
