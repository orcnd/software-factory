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
    mod.LOCAL = root / "projects.local.json"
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

    def test_a_cloned_factory_keeps_product_names_out_of_the_tracked_gitignore(self):
        (self.tmp / ".git" / "info").mkdir(parents=True)
        self.f.add("lamp", "Lamp", "A lamp.", True)
        self.assertIn("/lamp/", (self.tmp / ".git" / "info" / "exclude").read_text().splitlines())
        tracked = self.tmp / ".gitignore"
        self.assertNotIn("/lamp/", tracked.read_text() if tracked.exists() else "")
        self.f.remove("lamp")
        self.assertNotIn("/lamp/", (self.tmp / ".git" / "info" / "exclude").read_text().splitlines())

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

    def test_status_counts_rows_and_names_the_commit(self):
        d = self.f.status_data()[0]
        self.assertEqual((d["done_rows"], d["total_rows"]), (0, 2))
        self.assertRegex(d["commit"], r"^[0-9a-f]{7,}$")
        self.assertIsNone(d["last_evidence"])

    def test_status_reports_the_last_evidence(self):
        with redirect_stdout(io.StringIO()):
            self.f.run_exec("demo", ["false"])
        ev = self.f.status_data()[0]["last_evidence"]
        self.assertEqual((ev["exit"], ev["command"]), (1, "false"))

    def test_phases_follow_the_project_state(self):
        d = self.f.status_data()[0]
        self.assertEqual(d["phases"], {"design": "ok", "code": "ok", "test": "cur", "ci": "na", "cd": "na"})
        with redirect_stdout(io.StringIO()):
            self.f.run_exec("demo", ["false"])
        self.assertEqual(self.f.status_data()[0]["phases"]["test"], "fail")
        (self.p / "x.php").write_text("<?php\n")
        self.assertEqual(self.f.status_data()[0]["phases"]["code"], "cur")

    def test_a_phase_line_in_status_md_marks_the_current_step(self):
        page = self.p / ".claude/skills/demo/status.md"
        page.write_text(page.read_text().replace("- Version:", "- Phase: design\n- Version:"))
        self.assertEqual(self.f.status_data()[0]["phases"]["design"], "cur")

    def env(self, folder=None):
        text = ((folder or self.p) / ".factory/project.env").read_text()
        return dict(line.split("=", 1) for line in text.splitlines() if "=" in line and not line.startswith("#"))

    def test_project_gets_a_private_factory_folder_that_git_ignores(self):
        self.assertTrue((self.p / ".factory/rules.md").exists())
        self.assertIn(".factory/", (self.p / ".gitignore").read_text().splitlines())
        self.assertEqual(self.f.git("demo", "check-ignore", "-q", ".factory/project.env").returncode, 0)
        env = self.env()
        self.assertEqual((env["FACTORY_SLUG"], env["FACTORY_NAME"], env["REPO_URL"]), ("demo", "Demo", ""))
        self.assertEqual(list(env)[:len(self.f.ENV_KEYS)], list(self.f.ENV_KEYS))

    def test_env_reads_the_repository_from_git_and_keeps_what_the_owner_wrote(self):
        self.git("remote", "add", "origin", "git@github.com:someone/demo-repo.git")
        path = self.p / ".factory/project.env"
        path.write_text(path.read_text().replace("SERVER_HOST=", "SERVER_HOST=example.test") + "EXTRA_KEY=kept\n")
        with redirect_stdout(io.StringIO()):
            self.f.sync("demo", self.f.projects()["demo"])
        env = self.env()
        self.assertEqual((env["REPO_URL"], env["REPO_OWNER"], env["REPO_NAME"], env["REPO_BRANCH"]), ("git@github.com:someone/demo-repo.git", "someone", "demo-repo", "main"))
        self.assertEqual((env["SERVER_HOST"], env["EXTRA_KEY"]), ("example.test", "kept"))

    def test_check_fails_when_the_factory_folder_could_reach_git(self):
        ignore = self.p / ".gitignore"
        ignore.write_text(ignore.read_text().replace(".factory/\n", ""))
        problems = self.f.check("demo", self.f.projects()["demo"])
        self.assertTrue(any(".factory" in p for p in problems), problems)

    def test_adopt_takes_a_folder_anywhere_and_keeps_its_path_out_of_the_public_registry(self):
        outside = Path(tempfile.mkdtemp()) / "Some Plugin"
        outside.mkdir()
        subprocess.run(["git", "init", "-q", "-b", "trunk", str(outside)], check=True)
        subprocess.run(["git", "-C", str(outside), "remote", "add", "origin", "https://github.com/acme/some-plugin.git"], check=True)
        with redirect_stdout(io.StringIO()):
            self.f.add("some-plugin", "Some Plugin", "A plugin.", is_new=False, path=str(outside))
        self.assertEqual(self.f.folder("some-plugin"), outside.resolve())
        self.assertNotIn(str(outside.parent), (self.tmp / "projects.json").read_text())
        self.assertIn("projects.local.json", (self.tmp / ".gitignore").read_text())
        self.assertTrue((outside / "CLAUDE.md").exists())
        env = self.env(outside)
        self.assertEqual((env["REPO_OWNER"], env["REPO_NAME"], env["REPO_BRANCH"], env["FACTORY_PATH"]), ("acme", "some-plugin", "trunk", str(outside.resolve())))
        self.assertIn("some-plugin", [d["slug"] for d in self.f.status_data()])
        shutil.rmtree(outside.parent)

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
