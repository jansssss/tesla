"""
생성한 가이드를 초안으로 저장한다. 이 모듈은 글을 공개하지 않는다.
- Supabase: guides + guide_sections에 status='draft', reviewed=false로 저장
- 파일: content-drafts/<slug>.json (사이트 빌드에 포함되지 않음)
공개는 운영자가 관리자 화면에서 직접 검수한 뒤에만 할 수 있다.
"""
from __future__ import annotations

import json
import re
from dataclasses import asdict
from pathlib import Path
from urllib import request
from urllib.error import HTTPError

from .writer import Guide


# 초안 표시. 두 저장 방식이 같은 값을 쓴다.
DRAFT_FIELDS = {
    "source": "automated_pipeline",
    "status": "draft",
    "reviewed": False,
}


# ─────────────────────────────────────────────
# Supabase 초안 저장
# ─────────────────────────────────────────────

class SupabaseDraftStore:
    def __init__(self, supabase_url: str, service_role_key: str) -> None:
        self.base_url = supabase_url.rstrip("/")
        self._headers = {
            "apikey": service_role_key,
            "Authorization": f"Bearer {service_role_key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }

    def fetch_published_titles(self, limit: int = 60) -> list[str]:
        """기발행 가이드 제목 목록 반환 (중복 주제 회피용)"""
        url = f"{self.base_url}/rest/v1/guides?select=title&order=published_at.desc&limit={limit}"
        req = request.Request(url, headers=self._headers)
        try:
            with request.urlopen(req, timeout=10) as resp:
                rows = json.loads(resp.read().decode("utf-8"))
                return [row["title"] for row in rows]
        except Exception:
            return []

    def fetch_recent_categories(self, limit: int = 10) -> list[str]:
        """최근 발행된 카테고리 목록 반환 (카테고리 편중 방지용)"""
        url = f"{self.base_url}/rest/v1/guides?select=category&order=published_at.desc&limit={limit}"
        req = request.Request(url, headers=self._headers)
        try:
            with request.urlopen(req, timeout=10) as resp:
                rows = json.loads(resp.read().decode("utf-8"))
                return [row["category"] for row in rows]
        except Exception:
            return []

    def _slug_is_unique(self, slug: str) -> bool:
        url = f"{self.base_url}/rest/v1/guides?slug=eq.{slug}&select=id&limit=1"
        req = request.Request(url, headers=self._headers)
        with request.urlopen(req, timeout=10) as resp:
            rows = json.loads(resp.read().decode("utf-8"))
            return len(rows) == 0

    def _unique_slug(self, base_slug: str) -> str:
        slug = base_slug
        suffix = 1
        while not self._slug_is_unique(slug):
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        return slug

    def save_draft(self, guide: Guide) -> str:
        """guides + guide_sections 테이블에 초안으로 insert, slug 반환"""
        slug = self._unique_slug(guide.slug)

        # 1. guides 테이블 insert
        guide_row = {
            "slug": slug,
            "category": guide.category,
            "title": guide.title,
            "description": guide.description,
            "read_time": guide.read_time,
            "key_points": guide.key_points,
            "sources": guide.sources,
            "published_at": guide.published_at,
            **DRAFT_FIELDS,
        }
        raw_body = json.dumps(guide_row).encode("utf-8")
        req = request.Request(
            f"{self.base_url}/rest/v1/guides",
            data=raw_body,
            headers=self._headers,
            method="POST",
        )
        try:
            with request.urlopen(req, timeout=15) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                guide_record = result[0] if isinstance(result, list) else result
                guide_id = guide_record["id"]
        except HTTPError as e:
            body = e.read().decode("utf-8")
            raise RuntimeError(f"guides insert 실패 ({e.code}): {body}") from e

        # 2. guide_sections 테이블 bulk insert
        sections_rows = []
        for idx, sec in enumerate(guide.sections):
            row = {
                "guide_id": guide_id,
                "order_index": idx + 1,
                "title": sec.title,
                "paragraphs": sec.paragraphs,
                "bullets": sec.bullets,
                "callout": sec.callout,
                "section_table": sec.table,
            }
            sections_rows.append(row)

        raw_body = json.dumps(sections_rows).encode("utf-8")
        req = request.Request(
            f"{self.base_url}/rest/v1/guide_sections",
            data=raw_body,
            headers={**self._headers, "Prefer": "return=minimal"},
            method="POST",
        )
        try:
            with request.urlopen(req, timeout=15) as resp:
                resp.read()
        except HTTPError as e:
            body = e.read().decode("utf-8")
            raise RuntimeError(f"guide_sections insert 실패 ({e.code}): {body}") from e

        return slug


# ─────────────────────────────────────────────
# 파일 초안 저장
# ─────────────────────────────────────────────

class FileDraftStore:
    def __init__(self, guides_js_path: Path, drafts_dir: Path) -> None:
        self.guides_js_path = guides_js_path  # 중복 주제 확인용으로 읽기만 한다
        self.drafts_dir = drafts_dir

    def fetch_published_titles(self, limit: int = 60) -> list[str]:
        """slug: 다음에 오는 title: 만 추출 (섹션 title 제외)"""
        text = self.guides_js_path.read_text(encoding="utf-8")
        titles = re.findall(
            r'slug:\s*"[^"]+",\s*\n(?:\s+\w+:[^\n]+\n)*?\s+title:\s*"([^"]+)"',
            text,
        )
        return titles[:limit]

    def fetch_recent_categories(self, limit: int = 10) -> list[str]:
        """guides.js에서 최근 category 목록 추출"""
        text = self.guides_js_path.read_text(encoding="utf-8")
        categories = re.findall(r'category:\s*"([^"]+)"', text)
        return categories[:limit]

    def _slug_exists(self, slug: str) -> bool:
        if (self.drafts_dir / f"{slug}.json").exists():
            return True
        return f'slug: "{slug}"' in self.guides_js_path.read_text(encoding="utf-8")

    def _unique_slug(self, base_slug: str) -> str:
        slug = base_slug
        suffix = 1
        while self._slug_exists(slug):
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        return slug

    def save_draft(self, guide: Guide) -> str:
        slug = self._unique_slug(guide.slug)
        draft = {**asdict(guide), "slug": slug, "created_at": guide.published_at, **DRAFT_FIELDS}
        self.drafts_dir.mkdir(parents=True, exist_ok=True)
        (self.drafts_dir / f"{slug}.json").write_text(
            json.dumps(draft, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        return slug
