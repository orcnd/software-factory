"""Tests for bin/factory. Run: python3 -m unittest discover -s tests"""
import importlib.machinery
import importlib.util
import io
import json
import shutil
import subprocess
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent


def load_factory(root):
    loader = importlib.machinery.SourceFileLoader("factory", str(HERE / "bin" / "factory"))
    spec = importlib.util.spec_from_loader("factory", loader)
    mod = importlib.util.module_from_spec(spec)
    loader.exec_module(mod)
    mod.ROOT = root
    mod.KIT = root / "templates" / "kit"
    mod.REGISTRY = root / "projects.json"
    mod.RUNS = root / "runs"
    return mod


HEADER = "| # | Item | Page / command | Status | Evidence |\n|---|---|---|---|---|\n"


class FactoryTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        shutil.copytree(HERE / "templates", self.tmp / "templates")
        self.f = load_factory(self.tmp)
        with redirect_stdout(io.StringIO()):
            self.f.add("demo", "Demo", "A demo product.", is_new=True)
        self.p = self.tmp / "demo"
        for name in ("SKILL.md", "status.md", "design.md"):
            path = self.p / ".claude/skills/demo" / name
            path.write_text(path.read_text().replace("TODO", "filled"))
        self.write_checklist("| 1 | Lint | `phpcs` | open | |\n| 2 | Readme | validator | open | |\n")
        self.git("add", "-A")
        self.git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "init")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def git(self, *args):
        subprocess.run(["git", "-C", str(self.p), *args], check=True, capture_output=True)

    def write_checklist(self, rows):
        (self.p / "checklist.md").write_text("# Checklist: 0.1.0\n\n" + HEADER + rows)

    def test_new_project_is_ignored_by_the_factory_repository(self):
        self.assertIn("/demo/", (self.tmp / ".gitignore").read_text().splitlines())

    def test_clean_project_has_no_problems(self):
        self.assertEqual(self.f.check("demo", self.f.projects()["demo"]), [])

    def test_closing_a_row_without_evidence_is_a_problem(self):
        self.write_checklist("| 1 | Lint | `phpcs` | done | |\n| 2 | Readme | validator | open | |\n")
        problems = self.f.check("demo", self.f.projects()["demo"])
        self.assertTrue(any("row 1" in p and "without evidence" in p for p in problems), problems)

    def test_closing_a_row_with_evidence_is_fine(self):
        self.write_checklist("| 1 | Lint | `phpcs` | done | 0 errors |\n| 2 | Readme | validator | open | |\n")
        self.assertEqual(self.f.check("demo", self.f.projects()["demo"]), [])

    def test_changing_a_row_definition_while_closing_it_is_a_problem(self):
        self.write_checklist("| 1 | Lint, only one file | `phpcs one.php` | done | 0 errors |\n| 2 | Readme | validator | open | |\n")
        problems = self.f.check("demo", self.f.projects()["demo"])
        self.assertTrue(any("row 1" in p and "definition" in p for p in problems), problems)

    def test_unknown_evidence_id_is_a_problem(self):
        self.write_checklist("| 1 | Lint | `phpcs` | done | ev-20990101-000000 |\n| 2 | Readme | validator | open | |\n")
        problems = self.f.check("demo", self.f.projects()["demo"])
        self.assertTrue(any("ev-20990101-000000" in p for p in problems), problems)

    def test_exec_records_evidence_that_check_accepts(self):
        with redirect_stdout(io.StringIO()) as out:
            code = self.f.run_exec("demo", ["echo hello"])
        self.assertEqual(code, 0)
        ev = json.loads((self.tmp / "runs" / "demo.jsonl").read_text().splitlines()[-1])
        self.assertEqual(ev["exit"], 0)
        self.assertIn(ev["id"], out.getvalue())
        self.assertIn("hello", (self.tmp / ev["path"]).read_text())
        self.write_checklist(f"| 1 | Lint | `phpcs` | done | {ev['id']} |\n| 2 | Readme | validator | open | |\n")
        self.assertEqual(self.f.check("demo", self.f.projects()["demo"]), [])

    def test_exec_passes_the_exit_code_through(self):
        with redirect_stdout(io.StringIO()):
            self.assertEqual(self.f.run_exec("demo", ["exit 3"]), 3)

    def test_claude_md_import_must_resolve(self):
        (self.p / ".claude/skills/demo/status.md").unlink()
        problems = self.f.check("demo", self.f.projects()["demo"])
        self.assertTrue(any("CLAUDE.md imports" in p for p in problems), problems)

    def test_status_json_lists_open_rows(self):
        data = self.f.status_data()
        self.assertEqual(data[0]["slug"], "demo")
        self.assertEqual(data[0]["open_rows"], 2)
        self.assertEqual(data[0]["kit_problems"], [])

    def test_stop_gate_blocks_once_when_a_dirty_project_has_problems(self):
        self.write_checklist("| 1 | Lint | `phpcs` | done | |\n| 2 | Readme | validator | open | |\n")
        out = self.f.stop_gate({"stop_hook_active": False})
        self.assertEqual(out["decision"], "block")
        self.assertIn("demo", out["reason"])
        self.assertIsNone(self.f.stop_gate({"stop_hook_active": True}))

    def test_stop_gate_is_quiet_when_all_is_well(self):
        self.assertIsNone(self.f.stop_gate({"stop_hook_active": False}))

    def test_ledger_sums_tokens_once_per_message(self):
        transcript = self.tmp / "t.jsonl"
        usage = {"input_tokens": 10, "output_tokens": 5, "cache_read_input_tokens": 100, "cache_creation_input_tokens": 1}
        lines = [
            {"type": "user", "timestamp": "2026-12-02T07:00:00Z"},
            {"type": "assistant", "timestamp": "2026-12-02T07:00:05Z", "message": {"id": "m1", "usage": usage}},
            {"type": "assistant", "timestamp": "2026-12-02T07:00:06Z", "message": {"id": "m1", "usage": usage}},
            {"type": "assistant", "timestamp": "2026-12-02T07:10:00Z", "message": {"id": "m2", "usage": usage}},
        ]
        transcript.write_text("\n".join(json.dumps(x) for x in lines) + "\n")
        self.f.record_session({"session_id": "s1", "transcript_path": str(transcript)})
        rec = json.loads((self.tmp / "runs" / "sessions.jsonl").read_text().splitlines()[-1])
        self.assertEqual(rec["tokens"]["output"], 10)
        self.assertEqual(rec["tokens"]["cache_read"], 200)
        self.assertEqual(rec["minutes"], 10.0)


if __name__ == "__main__":
    unittest.main()
