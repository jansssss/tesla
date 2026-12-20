"use client";

import Link from "@/components/AppLink";
import { usePathname } from "next/navigation";
import { getBreadcrumbs } from "@/lib/breadcrumbs";

export default function Breadcrumb() {
  const crumbs = getBreadcrumbs(usePathname());
  if (!crumbs.length) return null;

  return (
    <nav aria-label="현재 위치" className="mx-auto w-full max-w-7xl px-4 pt-3 pb-1 md:px-8">
      <ol className="mobile-scroll-x flex flex-nowrap items-center gap-1.5 whitespace-nowrap text-xs text-slate-500">
        {crumbs.map((crumb, i) => (
          <li key={crumb.href} className="flex shrink-0 items-center gap-1.5">
            {i > 0 && (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            )}
            {crumb.isLast ? (
              <span aria-current="page" className="max-w-[200px] truncate font-medium text-slate-600 md:max-w-sm">
                {crumb.label}
              </span>
            ) : crumb.noLink ? (
              <span className="text-slate-500">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="transition hover:text-slate-700">
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
