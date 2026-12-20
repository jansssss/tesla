import Link from "@/components/AppLink";
import { notFound } from "next/navigation";
import {
  getAllGuides,
  getAllStaticGuides,
  getGuideBySlug,
  GUIDES_SECTION_PUBLIC,
} from "@/lib/guides";
import { getHumanReviewedAt, getRetiredTarget, isListed, isRetired } from "@/lib/contentStatus";
import { fetchAllGuidesMeta, fetchGuideBySlug } from "@/lib/supabase-server";
import AdminEditButton from "@/components/AdminEditButton";
import AuthorBio from "@/components/AuthorBio";
import RetiredNotice from "@/components/RetiredNotice";
import { calcCtaForCategory } from "@/lib/calcLinks";
import { normalizeCategory } from "@/lib/categories";
import { getAnswer } from "@/lib/answers";


const SITE_URL = "https://www.paytesla.kr";

/**
 * 글을 찾는다. 공개할 수 없는 글은 null.
 *  - 정적 글: lib/contentStatus.js에 올라 있는 글만 getGuideBySlug가 돌려준다.
 *  - Supabase 글: 공개(published)이면서 사람이 검수한(reviewed) 글만 fetchGuideBySlug가 돌려준다.
 */
async function findGuide(slug) {
  return getGuideBySlug(slug) ?? (await fetchGuideBySlug(slug));
}

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split("-");
  return `${year}년 ${parseInt(month)}월 ${parseInt(day)}일`;
}

function ChevronLeft() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

export async function generateStaticParams() {
  const slugs = new Set([
    ...getAllStaticGuides().map((guide) => guide.slug),
    ...(await fetchAllGuidesMeta()).map((guide) => guide.slug),
  ]);
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = await findGuide(slug);

  // 초안·미검수 글은 404 + noindex.
  if (!guide) {
    return {
      title: "가이드를 찾을 수 없습니다 - 하우머치 테슬라",
      robots: { index: false, follow: false },
    };
  }

  const canonicalUrl = `${SITE_URL}/guides/${slug}`;
  return {
    title: `${guide.title} - 하우머치 테슬라`,
    description: guide.description,
    alternates: { canonical: canonicalUrl },
    // 내린 글은 URL만 열어 두고 색인하지 않는다.
    ...(GUIDES_SECTION_PUBLIC && !isRetired(`/guides/${slug}`) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: canonicalUrl,
      siteName: "하우머치 테슬라",
      locale: "ko_KR",
      type: "article",
      ...(guide.publishedAt ? { publishedTime: guide.publishedAt } : {}),
      ...(guide.updatedAt ? { modifiedTime: guide.updatedAt } : {}),
    },
  };
}

export default async function GuideDetailPage({ params }) {
  const { slug } = await params;
  const guide = await findGuide(slug);
  if (!guide) notFound();

  const path = `/guides/${slug}`;
  const isColumn = guide.format === "column";

  // 관련글: 공개 가이드(getAllGuides)만 — archived 글로는 링크하지 않는다.
  const allGuides = getAllGuides();
  const total = allGuides.length;
  let relatedGuides = [];
  if (total > 0) {
    const currentIdx = allGuides.findIndex((g) => g.slug === guide.slug);
    if (guide.relatedSlugs && guide.relatedSlugs.length > 0) {
      relatedGuides = guide.relatedSlugs
        .map((s) => allGuides.find((g) => g.slug === s))
        .filter(Boolean)
        .filter((g) => g.slug !== guide.slug)
        .slice(0, 3);
    } else if (currentIdx >= 0) {
      relatedGuides = [
        allGuides[(currentIdx + Math.floor(total / 4)) % total],
        allGuides[(currentIdx + Math.floor(total / 2)) % total],
        allGuides[(currentIdx + Math.floor((3 * total) / 4)) % total]
      ].filter((g) => g && g.slug !== guide.slug);
    }
  }

  // 카테고리에 맞는 계산기로 연결하는 맥락 딥링크 CTA
  const calcCta = calcCtaForCategory(guide.category);
  const relatedAnswers = (guide.answerSlugs || [])
    .filter((answerSlug) => isListed(`/answers/${answerSlug}`))
    .map((answerSlug) => getAnswer(answerSlug))
    .filter(Boolean)
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    url: `${SITE_URL}/guides/${guide.slug}`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/guides/${guide.slug}`
    },
    author: {
      "@type": "Person",
      name: "jans",
      url: `${SITE_URL}/about`
    },
    publisher: {
      "@type": "Organization",
      name: "하우머치 테슬라",
      url: SITE_URL,
    },
    inLanguage: "ko-KR",
    isAccessibleForFree: true,
    citation: (guide.sources || []).map((source) => source.url),
  };

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef2ff_0%,#f8fafc_22%,#ffffff_100%)] py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-4 md:px-8">
      <div className="grid gap-8">
        <article className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.08)]">
          <header className="bg-[linear-gradient(135deg,#0f172a_0%,#172554_46%,#2563eb_100%)] px-6 py-10 text-white md:px-10 md:py-14">
            <div className="flex items-center justify-between">
              <Link
                href="/answers"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-200 transition hover:text-white"
              >
                <ChevronLeft />
                정보성 가이드 목록
              </Link>
              <AdminEditButton slug={guide.slug} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-blue-200">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">{normalizeCategory(guide.category)}</span>
              {guide.publishedAt ? <span className="text-blue-300">작성 {formatDate(guide.publishedAt)}</span> : null}
              {guide.updatedAt && guide.updatedAt !== guide.publishedAt ? (
                <span className="text-blue-300">수정 {formatDate(guide.updatedAt)}</span>
              ) : null}
              <span className="text-blue-300">{guide.readTime}</span>
            </div>
            <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight md:text-5xl">
              {guide.title}
            </h1>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-blue-100 md:text-base">
              {guide.description}
            </p>
          </header>

          <div className="grid gap-8 px-6 py-8 md:px-10 md:py-10">
            {isRetired(path) ? <RetiredNotice to={getRetiredTarget(path)} /> : null}
            {guide.readerNeed && !isColumn ? (
              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 md:p-6" aria-labelledby="reader-need-title">
                <div className="grid gap-5 md:grid-cols-[1.4fr_0.6fr] md:items-start">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">이 글이 답하는 질문</p>
                    <h2 id="reader-need-title" className="mt-2 text-lg font-black leading-snug text-slate-950 md:text-xl">
                      {guide.readerNeed.question}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{guide.readerNeed.intent}</p>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm md:grid-cols-1">
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <dt className="text-[11px] font-semibold text-slate-500">확인 시점</dt>
                      <dd className="mt-1 font-bold text-slate-800">{guide.readerNeed.stage}</dd>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <dt className="text-[11px] font-semibold text-slate-500">결정 영향</dt>
                      <dd className="mt-1 font-bold text-slate-800">{guide.readerNeed.needLevel}</dd>
                    </div>
                  </dl>
                </div>
                {guide.keyPoints?.length ? (
                  <ul className="mt-5 grid gap-2 border-t border-slate-200 pt-5 md:grid-cols-3">
                    {guide.keyPoints.map((point) => (
                      <li key={point} className="text-sm font-semibold leading-6 text-slate-700">{point}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}

            {/* 목차 */}
            {!isColumn && !guide.contentHtml && guide.sections && guide.sections.length > 1 && (
              <nav className="rounded-2xl border border-slate-200 bg-slate-50 p-5" aria-label="목차">
                <p className="text-[11px] font-black uppercase tracking-[0.22em] text-slate-500 mb-3">목차</p>
                <ol className="space-y-2">
                  {guide.sections.map((section, i) => (
                    <li key={i}>
                      <a
                        href={`#section-${i}`}
                        className="flex items-center gap-2.5 text-sm text-slate-700 hover:text-blue-700 transition-colors group"
                      >
                        <span className="shrink-0 text-[11px] font-mono text-slate-500 group-hover:text-blue-400">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* 인아티클 계산기 CTA — 자동생성(sections) 글에만. 직접작성 글은 본문 우선 + 하단 CTA로 충분 */}
            {!isColumn && !guide.contentHtml && (
            <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-5">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-black text-white">
                  계산
                </div>
                <div>
                  <p className="text-sm font-bold text-blue-900">직접 계산해보세요</p>
                  <p className="text-xs text-blue-600">가이드 내용을 내 조건으로 확인</p>
                </div>
              </div>
              <Link
                href={calcCta.href}
                className="flex items-center justify-between p-3.5 bg-white border border-blue-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all group"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                    {calcCta.button}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{calcCta.desc}</p>
                </div>
                <ArrowRight />
              </Link>
            </div>
            )}

            {isColumn ? (
              <div className="mx-auto max-w-2xl space-y-6 text-[15px] leading-8 text-slate-700 md:text-[17px] md:leading-9">
                {(guide.columnParagraphs || []).map((paragraph, index) => (
                  <p
                    key={paragraph}
                    className={index === 0 ? "text-lg font-semibold leading-9 text-slate-900 md:text-xl md:leading-10" : undefined}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : guide.contentHtml ? (
              /* 관리자가 HTML 편집한 경우 */
              <div
                className="guide-html-content"
                dangerouslySetInnerHTML={{ __html: guide.contentHtml }}
              />
            ) : (
              <div className="grid gap-10">
                {guide.sections.map((section, index) => (
                  <section key={`${section.title}-${index}`} id={`section-${index}`} className="scroll-mt-20">
                    <div className="flex items-baseline gap-3">
                      <span className="shrink-0 font-black tabular-nums text-blue-600" style={{ fontSize: "11px", letterSpacing: "0.15em" }}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h2 className="text-xl font-black tracking-tight text-slate-950 md:text-2xl">{section.title}</h2>
                    </div>
                    <div className="mt-5 space-y-4 text-sm leading-8 text-slate-600 md:text-base">
                      {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                    {section.bullets ? (
                      <ul className="mt-5 space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-sm leading-7 text-slate-700 md:text-base">
                        {section.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-3">
                            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {section.table ? (
                      <div tabIndex={0} role="group" aria-label="표" className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-slate-950 text-white">
                              {section.table.headers.map((h) => (
                                <th key={h} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.1em]">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {section.table.rows.map((row, i) => (
                              <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                                {row.map((cell, j) => (
                                  <td key={j} className={`px-4 py-3 ${j === 0 ? "font-semibold text-slate-900" : "text-slate-600"}`}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                    {section.callout ? (
                      <div className="mt-5 rounded-2xl border-l-4 border-blue-500 bg-blue-50 p-5 text-sm leading-7 text-slate-700 md:text-base">
                        {section.callout}
                      </div>
                    ) : null}
                  </section>
                ))}
              </div>
            )}

            {guide.sources && guide.sources.length > 0 ? (
              <section className="border-t border-slate-100 pt-6">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">참고 출처</h2>
                <ul className="mt-3 space-y-2">
                  {guide.sources.map((source) => (
                    <li key={source.url} className="flex items-center gap-2 text-sm text-slate-500">
                      <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {source.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {relatedAnswers.length > 0 ? (
              <section className="border-t border-slate-100 pt-6">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">함께 확인할 구매 질문</h2>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {relatedAnswers.map((answer) => (
                    <Link
                      key={answer.slug}
                      href={`/answers/${answer.slug}`}
                      className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold leading-6 text-slate-800 transition hover:border-blue-300 hover:text-blue-700"
                    >
                      {answer.question}
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </article>

        <AuthorBio
          reviewedAt={getHumanReviewedAt(path) ?? guide.reviewedAt}
          sourceCount={(guide.sources || []).length}
        />

        <section className="rounded-[32px] bg-[linear-gradient(135deg,#0f172a_0%,#1e3a8a_100%)] p-8 text-white shadow-[0_20px_60px_rgba(15,23,42,0.15)] md:p-10">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-blue-200">
            {calcCta.shortLabel} 계산기
          </span>
          <h2 className="mt-4 text-2xl font-black tracking-tight md:text-3xl">
            {calcCta.title}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-200 md:text-base">
            {calcCta.desc}
          </p>
          <Link
            href={calcCta.href}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-blue-50"
          >
            {calcCta.button}
            <ArrowRight />
          </Link>
        </section>

        {relatedGuides.length > 0 && (
        <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] md:p-10">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-slate-500">
                다음 읽을 글
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950 md:text-3xl">
                함께 보면 연결되는 가이드
              </h2>
            </div>
            <Link
              href="/answers"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
            >
              전체 가이드 보기
              <ChevronRight />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {relatedGuides.map((item) => (
              <Link
                key={item.slug}
                href={`/guides/${item.slug}`}
                className="group rounded-2xl border border-slate-100 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:border-slate-200 hover:bg-white hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  {normalizeCategory(item.category)}
                </span>
                <h3 className="mt-2.5 text-base font-black leading-snug text-slate-950 transition group-hover:text-blue-700">{item.title}</h3>
                <p className="mt-2.5 text-xs leading-6 text-slate-500">{item.description}</p>
              </Link>
            ))}
          </div>
        </section>
        )}
      </div>{/* grid */}
      </div>{/* max-w-4xl */}
    </main>
  );
}
