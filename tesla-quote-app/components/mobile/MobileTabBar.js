"use client";

import { useState } from "react";
import Link from "@/components/AppLink";
import { usePathname } from "next/navigation";
import MobileMenuSheet from "./MobileMenuSheet";

/**
 * 모바일 전용 하단 탭바.
 *
 * 데스크톱은 상단 pill 네비(SiteHeader + SiteNav)로 이동하지만, 좁은 화면에서는
 * 같은 링크를 상단에 밀어 넣으면 375px에서 가로로 넘친다. 모바일은 엄지가 닿는
 * 하단에 4개 핵심 동선 + 전체 메뉴를 두는 앱형 구조로 분리한다.
 */
const isDataHub = (p) => p === "/subsidy/data" || p === "/subsidy/changes";

const TABS = [
  {
    href: "/subsidy/data",
    label: "보조금 표",
    match: isDataHub,
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9.5h18M3 14.75h18M9.5 4v16" />
      </>
    ),
  },
  {
    href: "/subsidy",
    label: "보조금 계산",
    // 대표 계산기(/subsidy)와 지역별 상세(/subsidy/[region])를 한 탭으로 묶는다.
    match: (p) => p.startsWith("/subsidy") && !isDataHub(p),
    icon: (
      <>
        <rect x="4" y="2" width="16" height="20" rx="2.5" />
        <line x1="8" y1="6.5" x2="16" y2="6.5" />
        <line x1="8.5" y1="11" x2="8.5" y2="11" />
        <line x1="12" y1="11" x2="12" y2="11" />
        <line x1="15.5" y1="11" x2="15.5" y2="11" />
        <line x1="8.5" y1="15" x2="8.5" y2="15" />
        <line x1="12" y1="15" x2="12" y2="15" />
        <line x1="15.5" y1="15" x2="15.5" y2="18.5" />
        <line x1="8.5" y1="18.5" x2="12" y2="18.5" />
      </>
    ),
  },
  {
    href: "/calc",
    label: "계산기",
    match: (p) => p.startsWith("/calc"),
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.8" />
        <rect x="14" y="3" width="7" height="7" rx="1.8" />
        <rect x="3" y="14" width="7" height="7" rx="1.8" />
        <rect x="14" y="14" width="7" height="7" rx="1.8" />
      </>
    ),
  },
  {
    href: "/answers",
    label: "가이드",
    match: (p) => p.startsWith("/answers") || p.startsWith("/guides"),
    icon: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
        <path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20v-3M8.5 7.5h7M8.5 11.5h7" />
      </>
    ),
  },
];

export default function MobileTabBar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  /* 관리자 화면은 별도 UI를 쓰므로 탭바를 띄우지 않는다 */
  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <nav
        aria-label="모바일 주요 메뉴"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden"
        style={{ paddingBottom: "var(--safe-b)" }}
      >
        <ul className="mx-auto flex h-[58px] max-w-lg items-stretch">
          {TABS.map((tab) => {
            const active = tab.match(pathname ?? "");
            return (
              <li key={tab.href} className="flex-1">
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-1 transition-colors ${
                    active ? "text-slate-950" : "text-slate-500"
                  }`}
                >
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={active ? 2.2 : 1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {tab.icon}
                  </svg>
                  <span className={`text-[10px] leading-none ${active ? "font-bold" : "font-medium"}`}>
                    {tab.label}
                  </span>
                </Link>
              </li>
            );
          })}

          <li className="flex-1">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="전체 메뉴 열기"
              aria-expanded={menuOpen}
              className={`flex h-full w-full flex-col items-center justify-center gap-1 transition-colors ${
                menuOpen ? "text-slate-950" : "text-slate-500"
              }`}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              <span className="text-[10px] font-medium leading-none">전체</span>
            </button>
          </li>
        </ul>
      </nav>

      <MobileMenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
