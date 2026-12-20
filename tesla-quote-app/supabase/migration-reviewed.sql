-- ================================================
-- guides 검수 표시(reviewed) 도입
-- Supabase SQL Editor에 붙여넣고 1회 실행. migration-source-status.sql을 먼저 실행해야 한다.
-- 원칙: 사람이 검수한 글(reviewed = true)만 공개할 수 있다.
-- ================================================

BEGIN;

-- 1) 컬럼 추가 — 기존 글은 모두 미검수로 시작한다
ALTER TABLE guides
  ADD COLUMN IF NOT EXISTS reviewed    BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reviewed_at DATE;

COMMENT ON COLUMN guides.reviewed    IS '운영자가 직접 검수했는지. false이면 공개할 수 없다';
COMMENT ON COLUMN guides.reviewed_at IS '운영자가 직접 검수한 날짜';

-- 2) 검수하지 않은 공개 글은 초안으로 되돌린다 (글은 지우지 않는다)
UPDATE guides SET status = 'draft' WHERE status = 'published' AND NOT reviewed;

-- 3) 미검수 글의 공개를 DB에서 막는다
ALTER TABLE guides DROP CONSTRAINT IF EXISTS guides_published_requires_review;
ALTER TABLE guides ADD CONSTRAINT guides_published_requires_review
  CHECK (status <> 'published' OR (reviewed AND reviewed_at IS NOT NULL));

-- 4) 익명 조회는 공개 글만 — 초안 본문이 공개 키로 읽히지 않게 한다
DROP POLICY IF EXISTS "public read guides" ON guides;
CREATE POLICY "public read guides"
  ON guides FOR SELECT USING (status = 'published' AND reviewed);

DROP POLICY IF EXISTS "public read guide_sections" ON guide_sections;
CREATE POLICY "public read guide_sections"
  ON guide_sections FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM guides g
      WHERE g.id = guide_sections.guide_id AND g.status = 'published' AND g.reviewed
    )
  );

COMMIT;

-- 실행 후 확인
-- SELECT status, reviewed, source, COUNT(*) FROM guides GROUP BY 1, 2, 3 ORDER BY 1, 2, 3;
