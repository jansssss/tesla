/**
 * 서버 전용 Supabase REST 유틸
 * anon key로 공개 데이터 조회
 *
 * 공개 모델: status='published'이면서 reviewed=true인 글만 노출한다.
 * 조회가 실패하거나 컬럼이 없으면 빈 결과를 돌려준다. 다른 조건으로 다시 조회하지 않는다.
 */

import { PUBLIC_GUIDE_FILTER } from "./guidePublishing.js";

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function authHeaders() {
  return { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` };
}

/**
 * 공개 글만 조회.
 * @param {string} query  select/order/limit 등 ? 뒤 쿼리 문자열 (공개 필터는 내부에서 부착)
 */
async function fetchPublishedGuides(query) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/guides?${query}&${PUBLIC_GUIDE_FILTER}`, {
      headers: authHeaders(),
      next: { revalidate: 3600 },
    });
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
}

/**
 * slug로 공개 가이드 + 섹션 조회 → 정적 guides.js 포맷으로 변환
 * 초안이거나 검수하지 않은 글은 null.
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function fetchGuideBySlug(slug) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;

  try {
    const headers = authHeaders();

    const [g] = await fetchPublishedGuides(`slug=eq.${encodeURIComponent(slug)}&select=*&limit=1`);
    if (!g) return null;

    // 섹션 조회
    const secRes = await fetch(
      `${SUPABASE_URL}/rest/v1/guide_sections?guide_id=eq.${g.id}&order=order_index.asc`,
      { headers, next: { revalidate: 3600 } }
    );
    const secRows = secRes.ok ? await secRes.json() : [];

    // 정적 guides.js 포맷으로 변환
    return {
      slug: g.slug,
      category: g.category,
      title: g.title,
      description: g.description,
      publishedAt: g.published_at,
      updatedAt: (g.updated_at || g.published_at || "").slice(0, 10),
      readTime: g.read_time,
      keyPoints: g.key_points ?? [],
      sources: g.sources ?? [],
      contentHtml: g.content_html ?? null,
      reviewedAt: g.reviewed_at ?? null,
      sections: secRows.map((s) => ({
        title: s.title,
        paragraphs: s.paragraphs ?? [],
        bullets: s.bullets ?? null,
        callout: s.callout ?? null,
        table: s.section_table ?? null,
      })),
    };
  } catch {
    return null;
  }
}

/**
 * sitemap용 published 가이드 slug + 날짜 목록
 * @returns {Promise<Array<{slug, published_at, updated_at}>>}
 */
export async function fetchAllGuidesMeta() {
  return fetchPublishedGuides(
    "select=slug,published_at,updated_at&order=published_at.desc"
  );
}

/**
 * /guides 목록용 published 가이드 (카드 포맷)
 * @returns {Promise<Array<{slug,category,title,description,readTime,publishedAt,updatedAt}>>}
 */
export async function fetchAllGuidesForList() {
  const rows = await fetchPublishedGuides(
    "select=slug,category,title,description,read_time,published_at,updated_at&order=published_at.desc"
  );
  return rows.map((g) => ({
    slug: g.slug,
    category: g.category,
    title: g.title,
    description: g.description,
    readTime: g.read_time || "5분",
    publishedAt: (g.published_at || "").slice(0, 10),
    updatedAt: (g.updated_at || g.published_at || "").slice(0, 10),
  }));
}

/**
 * 홈 '최근 게시물'용 published 가이드
 * @param {number} limit
 */
export async function fetchRecentGuides(limit = 6) {
  return fetchPublishedGuides(
    `select=slug,category,title,description,read_time,published_at&order=published_at.desc&limit=${limit}`
  );
}
