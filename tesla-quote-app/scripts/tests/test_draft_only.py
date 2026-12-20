"""파이프라인 결과가 항상 초안으로만 저장되는지 확인한다. 네트워크를 쓰지 않는다.

실행: python -m unittest discover -s scripts/tests -t .
"""
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from scripts.pipeline import publisher
from scripts.pipeline.writer import CANONICAL_RELATED, Guide, GuideSection

APP_ROOT = Path(__file__).resolve().parents[2]


def make_guide() -> Guide:
    return Guide(
        topic="주제",
        category="보조금",
        slug_en="draft-test",
        title="초안 테스트",
        description="설명",
        read_time="5분",
        key_points=["하나"],
        sources=[],
        sections=[GuideSection(title="섹션", paragraphs=["문단"])],
    )


class FakeResponse(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


class DraftOnlyTest(unittest.TestCase):
    def test_file_store_writes_draft_and_leaves_guides_js_alone(self):
        with tempfile.TemporaryDirectory() as tmp:
            guides_js = Path(tmp) / "guides.js"
            guides_js.write_text("const guides = [\n];\n", encoding="utf-8")
            drafts = Path(tmp) / "content-drafts"
            store = publisher.FileDraftStore(guides_js, drafts)
            first = store.save_draft(make_guide())
            second = store.save_draft(make_guide())

            self.assertNotEqual(first, second)
            self.assertEqual(guides_js.read_text(encoding="utf-8"), "const guides = [\n];\n")
            draft = json.loads((drafts / f"{first}.json").read_text(encoding="utf-8"))
            self.assertEqual(draft["status"], "draft")
            self.assertIs(draft["reviewed"], False)
            self.assertEqual(draft["title"], "초안 테스트")

    def test_supabase_store_inserts_draft(self):
        sent = []

        def fake_urlopen(req, timeout=None):
            if req.data is None:
                return FakeResponse(b"[]")
            sent.append((req.full_url, json.loads(req.data.decode("utf-8"))))
            return FakeResponse(b'[{"id": "1"}]')

        with mock.patch.object(publisher.request, "urlopen", fake_urlopen):
            publisher.SupabaseDraftStore("https://example.invalid", "key").save_draft(make_guide())

        guide_rows = [body for url, body in sent if url.endswith("/guides")]
        self.assertEqual(len(guide_rows), 1)
        self.assertEqual(guide_rows[0]["status"], "draft")
        self.assertIs(guide_rows[0]["reviewed"], False)
        self.assertEqual(guide_rows[0]["source"], "automated_pipeline")

    def test_real_guides_js_is_readable_for_topic_dedup(self):
        store = publisher.FileDraftStore(APP_ROOT / "lib" / "guides.js", APP_ROOT / "content-drafts")
        self.assertGreater(len(store.fetch_published_titles()), 10)

    def test_related_guides_are_listed(self):
        status = (APP_ROOT / "lib" / "contentStatus.js").read_text(encoding="utf-8")
        listed = status[status.index("HUMAN_REVIEWED = "):status.index("export const RETIRED_CONTENT")]
        for slugs in CANONICAL_RELATED.values():
            self.assertEqual(len(slugs), 3)
            for slug in slugs:
                self.assertIn(f'"/guides/{slug}"', listed)


if __name__ == "__main__":
    unittest.main()
