"""
paytesla.kr 가이드 초안 생성 파이프라인

결과는 항상 초안으로만 저장한다. 공개는 운영자가 직접 검수한 뒤에만 할 수 있다.

저장 위치:
  1. SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY 환경변수가 있으면 → Supabase에 초안(status=draft, reviewed=false)
  2. 없으면 → content-drafts/<slug>.json

Usage:
  python -m scripts.main                    # 오늘 이슈 1개 초안 생성
  python -m scripts.main --dry-run          # 저장 없이 미리보기
  python -m scripts.main --file             # Supabase가 설정되어 있어도 파일에 초안 저장
  python -m scripts.main --model gpt-4o     # 모델 직접 지정
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from scripts.pipeline.config import load_config
from scripts.pipeline.researcher import TavilyResearcher
from scripts.pipeline.writer import GuideWriter
from scripts.pipeline.publisher import FileDraftStore, SupabaseDraftStore
from scripts.pipeline.quality import validate_guide


def load_gsc_query_hints(project_root: Path, limit: int = 8) -> list[str]:
    """최근 GSC 리포트의 실제 검색어를 주제 후보 판단에만 사용한다."""
    report_path = project_root / "reports" / "gsc" / "latest.json"
    if not report_path.exists():
        return []
    try:
        report = json.loads(report_path.read_text(encoding="utf-8"))
        rows = report.get("rising_queries") or report.get("top_queries") or []
        return [row.get("query", "").strip() for row in rows if row.get("query")][:limit]
    except (OSError, json.JSONDecodeError):
        return []


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="paytesla.kr 가이드 초안 생성 파이프라인")
    p.add_argument("--count", type=int, default=None,
                   help="생성할 가이드 수 (기본: 환경변수 GUIDES_PER_RUN 또는 1)")
    p.add_argument("--dry-run", action="store_true",
                   help="저장 없이 미리보기만 출력")
    p.add_argument("--file", action="store_true",
                   help="Supabase가 설정되어 있어도 파일(content-drafts/)에 초안 저장")
    p.add_argument("--model", type=str, default=None,
                   help="OpenAI 모델 지정 (예: gpt-4o-mini, gpt-4o)")
    return p


def main() -> None:
    args = build_parser().parse_args()
    config = load_config()

    # 대량 자동생성을 막는다. 한 실행은 한 편만 분석·작성·검증한다.
    requested_count = args.count or config.guides_per_run
    count = min(max(requested_count, 1), 1)
    model = args.model or config.openai_model

    # ── 환경변수 검증 ──────────────────────────────
    missing = []
    if not config.openai_api_key:
        missing.append("OPENAI_API_KEY")
    if not config.tavily_api_key:
        missing.append("TAVILY_API_KEY")
    if missing:
        print(f"[ERROR] 필수 환경변수 누락: {', '.join(missing)}", flush=True)
        sys.exit(1)

    # ── 초안 저장 위치 결정 ────────────────────────
    use_supabase = (
        not args.dry_run
        and not args.file
        and bool(config.supabase_url)
        and bool(config.supabase_service_role_key)
    )

    if args.dry_run:
        store = None
        store_label = "dry-run"
    elif use_supabase:
        store = SupabaseDraftStore(config.supabase_url, config.supabase_service_role_key)
        store_label = "Supabase 초안"
    else:
        store = FileDraftStore(config.guides_js_path, config.drafts_dir)
        store_label = f"파일 초안 ({config.drafts_dir.name}/)"

    # ── 파이프라인 초기화 ──────────────────────────
    researcher = TavilyResearcher(config.tavily_api_key, config.openai_api_key, model)
    writer = GuideWriter(
        api_key=config.openai_api_key,
        model=model,
        prompt_path=config.prompt_path,
    )

    print(f"[PIPELINE] 모델: {model} | 생성 수: {count}개 | 저장: {store_label}", flush=True)

    # ── 발행 이력 조회 ───────────────────────────────
    published_titles: list[str] = []
    recent_categories: list[str] = []
    query_hints = load_gsc_query_hints(config.project_root)
    if store:
        print("[PIPELINE] 발행 이력 조회 중...", flush=True)
        published_titles = store.fetch_published_titles()
        recent_categories = store.fetch_recent_categories(limit=10)
        print(f"[PIPELINE] 기발행 가이드 {len(published_titles)}개 로드 완료", flush=True)
        print(f"[PIPELINE] 최근 카테고리: {recent_categories[:5]}", flush=True)

    # ── 실행 ────────────────────────────────────────
    for i in range(count):
        print(f"\n{'='*50}", flush=True)
        print(f"[PIPELINE] {i+1}/{count}번째 가이드 생성 시작", flush=True)

        # STEP 1: Tavily 리서치
        print("[STEP 1] Tavily 리서치 중...", flush=True)
        try:
            research = researcher.research_today(
                published_topics=published_titles,
                recent_categories=recent_categories,
                query_hints=query_hints,
            )
            print(f"[STEP 1] 완료 - 주제: {research['topic']}", flush=True)
        except Exception as exc:
            print(f"[STEP 1] 실패: {exc}", flush=True)
            sys.exit(1)

        # STEP 2: OpenAI 가이드 작성 + 보수적 품질 게이트
        print("[STEP 2] OpenAI 가이드 작성 및 품질 검사 중...", flush=True)
        try:
            quality_issues: list[str] = []
            guide = None
            for attempt in range(3):
                guide = writer.write(research, feedback=quality_issues or None)
                quality_issues = validate_guide(guide)
                if not quality_issues:
                    break
                print(
                    f"[QUALITY] {attempt + 1}/3차 초안 보류: " + "; ".join(quality_issues),
                    flush=True,
                )
            if quality_issues:
                raise RuntimeError("품질 게이트 미통과: " + "; ".join(quality_issues))
            print(f"[STEP 2] 품질 통과 - 제목: {guide.title}", flush=True)
        except Exception as exc:
            print(f"[STEP 2] 실패: {exc}", flush=True)
            sys.exit(1)

        # STEP 3: dry-run이면 출력만
        if args.dry_run:
            print(f"\n[DRY-RUN] slug      : {guide.slug}", flush=True)
            print(f"[DRY-RUN] category  : {guide.category}", flush=True)
            print(f"[DRY-RUN] title     : {guide.title}", flush=True)
            print(f"[DRY-RUN] readTime  : {guide.read_time}", flush=True)
            print(f"[DRY-RUN] keyPoints : {guide.key_points}", flush=True)
            for j, section in enumerate(guide.sections, 1):
                print(f"[DRY-RUN] 섹션 {j}    : {section.title}", flush=True)
            published_titles.append(guide.title)
            continue

        # STEP 3: 초안 저장
        print(f"[STEP 3] {store_label} 저장 중...", flush=True)
        try:
            slug = store.save_draft(guide)
            print(f"[STEP 3] 초안 저장 완료 (비공개) slug={slug}", flush=True)
            published_titles.append(guide.title)
        except Exception as exc:
            print(f"[STEP 3] 실패: {exc}", flush=True)
            sys.exit(1)

    print(f"\n[PIPELINE] 전체 완료! {count}개 가이드 생성됨", flush=True)


if __name__ == "__main__":
    main()
