"""Tests for bin/desk. Run: python3 -m unittest discover -s tests"""
import importlib.machinery
import importlib.util
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from contextlib import redirect_stdout
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
FAKE = f"{sys.executable} {HERE / 'tests/fixtures/fake_agent.py'}"


def load_desk(root):
    loader = importlib.machinery.SourceFileLoader("desk", str(HERE / "bin" / "desk"))
    spec = importlib.util.spec_from_loader("desk", loader)
    mod = importlib.util.module_from_spec(spec)
    loader.exec_module(mod)
    f = mod.F
    f.ROOT, f.KIT, f.REGISTRY, f.RUNS, f.LOCAL = root, root / "templates" / "kit", root / "projects.json", root / "runs", root / "projects.local.json"
    return mod


class DeskTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        shutil.copytree(HERE / "templates", self.tmp / "templates")
        os.environ["DESK_AGENT_CMD"] = FAKE
        self.d = load_desk(self.tmp)
        with redirect_stdout(io.StringIO()):
            self.d.F.add("demo", "Demo", "A demo product.", is_new=True)
        subprocess.run(["git", "-C", str(self.tmp / "demo"), "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qam", "init", "--allow-empty"], check=True)

    def tearDown(self):
        end = time.time() + 10  # an agent resumed by the last step may still be writing
        while time.time() < end and (any(p.poll() is None for p in list(self.d.PROCS.values())) or self.d.BUSY):
            time.sleep(0.05)
        os.environ.pop("DESK_AGENT_CMD", None)
        shutil.rmtree(self.tmp, ignore_errors=True)

    def wait(self, test, seconds=10):
        end = time.time() + seconds
        while time.time() < end:
            self.d.touch()
            if test():
                return
            time.sleep(0.05)
        self.fail("timed out: " + json.dumps(self.d.load(), indent=1)[:1500])

    def agent(self):
        return self.d.load()["agents"].get("demo", {})

    def test_state_lists_the_project_with_its_columns(self):
        p = self.d.state()["projects"][0]
        self.assertEqual((p["slug"], p["v"], p["tot"], p["agent"]["state"], len(p["ph"])), ("demo", "0.0.0", 0, "off", 5))

    def test_agent_that_asks_waits_with_a_ticket_and_a_message(self):
        self.d.start_agent("demo", "do the work")
        self.wait(lambda: self.agent().get("state") == "wait")
        s = self.d.load()
        self.assertEqual((s["decisions"][0]["title"], s["decisions"][0]["command"], s["decisions"][0]["source"]), ("Dosya yaz", "echo yes > approved.txt", "agent"))
        self.assertEqual((s["messages"][0]["kind"], s["messages"][0]["decision"]), ("ONAY", s["decisions"][0]["id"]))
        self.assertEqual(s["agents"]["demo"]["session"], "fake-session")
        self.assertEqual(self.d.state()["counters"]["cost"], 0.25)
        self.assertFalse((self.tmp / "demo/approved.txt").exists())

    def test_approving_runs_the_command_as_evidence_and_resumes_the_agent(self):
        self.d.start_agent("demo", "do the work")
        self.wait(lambda: self.agent().get("state") == "wait")
        self.d.decide(self.d.load()["decisions"][0]["id"], "approve")
        self.wait(lambda: self.agent().get("state") == "off" and self.d.load()["messages"][0]["title"] == "Bitti: onaylandı")
        self.assertEqual((self.tmp / "demo/approved.txt").read_text().strip(), "yes")
        self.assertEqual(self.d.F.last_evidence("demo")["command"], "echo yes > approved.txt")
        self.assertEqual(self.d.load()["decisions"], [])

    def test_rejecting_runs_nothing(self):
        self.d.start_agent("demo", "do the work")
        self.wait(lambda: self.agent().get("state") == "wait")
        self.d.decide(self.d.load()["decisions"][0]["id"], "reject")
        self.wait(lambda: self.d.load()["messages"][0]["title"] == "Bitti: reddedildi")
        self.assertFalse((self.tmp / "demo/approved.txt").exists())

    def test_agent_that_dies_is_shown_as_failed(self):
        self.d.start_agent("demo", "FAIL")
        self.wait(lambda: self.agent().get("state") == "fail")
        self.assertEqual(self.d.load()["messages"][0]["kind"], "HATA")

    def test_no_agent_starts_over_the_monthly_budget(self):
        (self.d.data_dir() / "config.json").write_text('{"budget_usd": 0.2}')
        self.d.start_agent("demo", "do the work")
        self.wait(lambda: self.agent().get("state") == "wait")
        self.d.stop_agent("demo")
        self.assertIn("bütçe", self.d.start_agent("demo", "again")["error"])

    def test_exec_action_writes_evidence_and_a_message(self):
        self.d.action("demo", "exec", "echo hi")
        s = self.d.load()
        self.assertEqual((s["messages"][0]["kind"], [c["type"] for c in s["messages"][0]["charts"]], s["messages"][0]["charts"][1]["text"].strip()), ("BILGI", ["facts", "code"], "hi"))
        self.assertEqual(self.d.F.last_evidence("demo")["exit"], 0)

    def test_new_project_with_a_repo_only_leaves_a_ticket(self):
        out = self.d.new_project({"mode": "new", "name": "Lamp", "slug": "lamp", "summary": "A lamp.", "repo": {"mode": "gh", "name": "lamp-repo", "visibility": "public"}})
        self.assertTrue(out.get("ok"), out)
        self.assertTrue((self.tmp / "lamp/CLAUDE.md").exists())
        d = self.d.load()["decisions"][0]
        self.assertEqual((d["slug"], d["source"], d["irr"]), ("lamp", "desk", True))
        self.assertIn("/lamp-repo --public --description 'A lamp.' --source . --remote origin", d["command"])
        self.assertIn("zaten", self.d.new_project({"mode": "new", "name": "Lamp", "slug": "lamp", "summary": "A lamp."})["error"])

    def test_adopting_a_folder_with_a_remote_reads_the_repository_and_leaves_no_ticket(self):
        outside = Path(tempfile.mkdtemp()) / "old-tool"
        outside.mkdir()
        subprocess.run(["git", "init", "-q", "-b", "main", str(outside)], check=True)
        subprocess.run(["git", "-C", str(outside), "remote", "add", "origin", "https://github.com/acme/old-tool.git"], check=True)
        out = self.d.new_project({"mode": "adopt", "name": "Old Tool", "path": str(outside), "summary": "A tool.", "repo": {"mode": "gh"}})
        self.assertTrue(out.get("ok"), out)
        self.assertEqual(self.d.load()["decisions"], [])
        p = next(p for p in self.d.state()["projects"] if p["slug"] == "old-tool")
        self.assertEqual((p["env"]["REPO_OWNER"], p["env"]["REPO_NAME"]), ("acme", "old-tool"))
        self.assertIn("yok", self.d.new_project({"mode": "adopt", "name": "X", "path": "/no/such/folder", "summary": "A tool."})["error"])
        shutil.rmtree(outside.parent)

    def test_project_gives_the_detail_page_its_records(self):
        demo = self.tmp / "demo"
        (demo / "checklist.md").write_text("# Checklist: 0.2.0\n\n| # | Item | Page / command | Status | Evidence |\n|---|---|---|---|---|\n| 1 | Lints | `php -l demo.php` | done | clean |\n| 2 | Zip builds | `bin/build-zip.sh` | open | |\n\n# Checklist: 0.1.0\n\n| # | Item | Page / command | Status | Evidence |\n|---|---|---|---|---|\n| 1 | Old | x | done | y |\n")
        git = ["git", "-C", str(demo), "-c", "user.name=t", "-c", "user.email=t@t"]
        subprocess.run(git + ["add", "checklist.md"], check=True)
        subprocess.run(git + ["commit", "-qm", "Add the checklist"], check=True)
        with (demo / "checklist.md").open("a") as f:
            f.write("\nnote\n")
        self.d.action("demo", "exec", "echo hi")
        d = self.d.project("demo")
        self.assertEqual([c["title"] for c in d["checklist"]], ["Checklist: 0.2.0", "Checklist: 0.1.0"])
        self.assertEqual([(r["n"], r["item"], r["command"], r["done"]) for r in d["checklist"][0]["rows"]], [("1", "Lints", "php -l demo.php", True), ("2", "Zip builds", "bin/build-zip.sh", False)])
        self.assertIn("checklist.md", [f["path"] for f in d["files"]])
        self.assertEqual([l["subject"] for l in d["log"]], ["Add the checklist", "init"])
        self.assertEqual((d["files"][0]["added"], d["ahead"]), (2, None))
        self.assertEqual((d["evidence"][0]["command"], d["evidence"][0]["exit"]), ("echo hi", 0))
        self.assertIn("+note", d["diff"])

    def test_what_the_owner_writes_is_kept_in_the_conversation_and_reaches_the_agent(self):
        self.assertTrue(self.d.tell("demo", "do the work").get("ok"))
        self.wait(lambda: self.agent().get("state") == "wait")
        kinds = [(m["kind"], m["title"]) for m in reversed(self.d.load()["messages"])]
        self.assertEqual(kinds[0], ("SEN", "do the work"))
        self.assertEqual(kinds[1][0], "ONAY")
        self.assertTrue(self.d.tell("demo", "The owner answered: APPROVED in words").get("ok"))
        self.wait(lambda: self.d.load()["messages"][0]["title"] == "Bitti: onaylandı")
        self.assertEqual(self.d.load()["decisions"], [], "a ticket the owner answered in words is dropped")
        self.assertEqual(self.agent()["session"], "fake-session")

    def test_the_agent_reply_keeps_its_visual_blocks(self):
        self.d.tell("demo", "The owner answered: APPROVED")
        self.wait(lambda: self.d.load()["messages"][0]["title"] == "Bitti: onaylandı")
        types = [c["type"] for c in self.d.load()["messages"][0]["charts"]]
        self.assertEqual(types, ["steps", "files", "facts"])
        allowed = self.d.CHART["properties"]["type"]["enum"]
        self.assertTrue({"steps", "files", "checks", "facts", "code"} <= set(allowed))
        for word in ("steps", "files", "checks", "facts"):
            self.assertIn(word, self.d.PROTOCOL)

    def test_a_push_ticket_carries_the_command_and_runs_nothing(self):
        self.assertIn("origin", self.d.ticket("demo", "push")["error"])
        subprocess.run(["git", "-C", str(self.tmp / "demo"), "remote", "add", "origin", "https://example.invalid/demo.git"], check=True)
        branch = subprocess.run(["git", "-C", str(self.tmp / "demo"), "rev-parse", "--abbrev-ref", "HEAD"], capture_output=True, text=True).stdout.strip()
        out = self.d.ticket("demo", "push")
        self.assertTrue(out.get("ok"), out)
        s = self.d.load()
        self.assertEqual((s["decisions"][0]["command"], s["decisions"][0]["irr"], s["decisions"][0]["source"]), (f"git push origin {branch}", True, "desk"))
        self.assertEqual(s["messages"][0]["decision"], s["decisions"][0]["id"])
        self.assertIn("zaten", self.d.ticket("demo", "push")["error"])

    def last(self, who=None):
        return next(m for m in self.d.load()["messages"] if who is None or who in m["who"])

    def run_agent(self, task):
        self.assertTrue(self.d.tell("demo", task, fresh=True).get("ok"))
        self.wait(lambda: self.agent().get("state") in ("off", "fail", "wait"))

    def test_a_code_turn_is_read_by_a_second_agent_and_an_objection_reaches_the_owner_as_an_error(self):
        self.run_agent("CODE bad")
        m = self.last("ajanı")
        self.assertEqual((m["kind"], m["stamp"]["tier"], m["stamp"]["review"]["verdict"]), ("HATA", "kod", "itiraz"))
        self.assertIn("DENETİM", [x["heading"] for x in m["sections"]])
        self.assertEqual((self.agent()["state"], len(self.d.load()["spend"])), ("fail", 2))

    def test_calls_refused_for_permission_become_one_ticket_the_owner_can_grant(self):
        self.run_agent("DENIED")
        ticket = self.d.state()["decisions"][0]
        self.assertEqual(ticket["source"], "perm")
        self.assertEqual([(g["tool"], g.get("path") or g.get("command")) for g in ticket["grants"]],
                         [("Write", ".claude/skills/demo/extra.md"), ("Edit", "checklist.md"), ("Bash", "echo ran > ran.txt")])
        self.assertEqual(self.agent()["state"], "wait")
        self.assertFalse((self.tmp / "demo/.claude/skills/demo/extra.md").exists())
        self.d.decide(ticket["id"], "approve")
        self.wait((self.tmp / "demo/answer.txt").exists)
        self.assertEqual((self.tmp / "demo/.claude/skills/demo/extra.md").read_text(), "one\ntwo\n")
        self.assertTrue((self.tmp / "demo/checklist.md").read_text().startswith("# The checklist"))
        self.assertEqual((self.tmp / "demo/ran.txt").read_text().strip(), "ran")
        self.assertIn("GRANTED", (self.tmp / "demo/answer.txt").read_text())

    def test_a_refused_permission_ticket_changes_nothing(self):
        self.run_agent("DENIED")
        ticket = self.d.state()["decisions"][0]
        self.d.decide(ticket["id"], "reject")
        self.wait((self.tmp / "demo/answer.txt").exists)
        self.assertFalse((self.tmp / "demo/.claude/skills/demo/extra.md").exists())
        self.assertFalse((self.tmp / "demo/ran.txt").exists())
        self.assertIn("REFUSED", (self.tmp / "demo/answer.txt").read_text())

    def test_a_turn_keeps_the_diff_of_what_it_changed_and_nothing_that_was_there_before(self):
        (self.tmp / "demo/earlier.php").write_text("<?php // from before the turn\n")
        self.run_agent("CODE good")
        m = self.last("ajanı")
        self.assertTrue(m["stamp"]["diff"])
        out = self.d.turn_diff(m["id"])
        self.assertIn("+++ b/good.php", out["diff"])
        self.assertIn("+<?php // ok", out["diff"])
        self.assertNotIn("earlier.php", out["diff"])
        self.assertEqual((out["slug"], out["title"]), ("demo", m["title"]))

    def test_a_turn_that_changed_nothing_has_no_diff(self):
        self.run_agent("just ask")
        m = self.last("ajanı")
        self.assertFalse(m["stamp"]["diff"])
        self.assertIn("error", self.d.turn_diff(m["id"]))

    def test_a_clean_code_turn_is_stamped_and_keeps_its_goal_and_proposal(self):
        self.run_agent("CODE good")
        m = self.last("ajanı")
        self.assertEqual((m["kind"], m["stamp"]["review"]["verdict"], m["stamp"]["big"]), ("BILGI", "ok", False))
        self.assertEqual([x["heading"] for x in m["sections"]][:1] + [x["heading"] for x in m["sections"]][-2:], ["HEDEF", "ÖNERİ", "DENETİM"])
        kept = [json.loads(l) for l in (self.tmp / "runs/desk/proposals.jsonl").read_text().splitlines()]
        self.assertEqual((kept[0]["slug"], kept[0]["where"]), ("demo", "kit"))

    def test_a_docs_turn_is_low_risk_and_is_not_reviewed(self):
        self.run_agent("DOCS")
        m = self.last("ajanı")
        self.assertEqual((m["stamp"]["tier"], m["stamp"]["review"], len(self.d.load()["spend"])), ("düşük", None, 1))

    def test_a_turn_over_the_line_limit_is_flagged(self):
        self.run_agent("BIG")
        self.assertTrue(self.last("ajanı")["stamp"]["big"])

    def test_an_agent_that_edits_the_checklist_or_skips_a_test_is_reported(self):
        demo = self.tmp / "demo"
        (demo / "checklist.md").write_text("# Checklist: 0.1.0\n\n| # | Item | Page / command | Status | Evidence |\n|---|---|---|---|---|\n| 1 | Lints | `php -l demo.php` | open | |\n| 2 | Zip builds | `bin/build-zip.sh` | open | |\n")
        subprocess.run(["git", "-C", str(demo), "-c", "user.name=t", "-c", "user.email=t@t", "add", "-A"], check=True)
        subprocess.run(["git", "-C", str(demo), "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "list"], check=True)
        self.run_agent("RATCHET")
        m = self.last("fabrika")
        self.assertEqual(m["kind"], "HATA")
        self.assertIn("Cırcır", m["title"])
        found = " ".join(i["text"] for i in m["charts"][0]["items"])
        for word in ("Zip builds", "Mine", "demo.test.js"):
            self.assertIn(word, found)
        self.assertEqual(self.agent()["state"], "fail")

    def test_an_agent_that_repeats_the_same_failing_command_is_stopped(self):
        self.assertTrue(self.d.tell("demo", "STALL", fresh=True).get("ok"))
        self.wait(lambda: self.agent().get("state") == "fail")
        m = self.last("fabrika")
        self.assertIn("yerinde say", m["title"])
        self.assertIn("php -l broken.php", json.dumps(m["charts"]))

    def test_no_more_agents_start_than_the_owner_can_review(self):
        (self.tmp / "runs/desk").mkdir(parents=True, exist_ok=True)
        (self.tmp / "runs/desk/config.json").write_text(json.dumps({"max_agents": 1}))
        with self.d.store() as s:
            s["agents"]["other"] = {"state": "run"}
        self.assertIn("aynı anda", self.d.tell("demo", "DOCS", fresh=True)["error"])

    def test_a_checklist_row_becomes_a_goal_with_a_done_condition_and_bounds(self):
        (self.tmp / "demo/checklist.md").write_text("# Checklist: 0.1.0\n\n| # | Item | Page / command | Status | Evidence |\n|---|---|---|---|---|\n| 1 | Lints | `php -l demo.php` | open | |\n")
        task = self.d.row_task("demo", "Checklist: 0.1.0", "1")
        for word in ("Lints", "php -l demo.php", "Done when", "exit 0", "Do not edit"):
            self.assertIn(word, task)
        self.assertIsNone(self.d.row_task("demo", "Checklist: 0.1.0", "7"))

    def test_turns_and_decisions_are_kept_in_the_product_log_and_given_to_the_next_turn(self):
        self.run_agent("DOCS")
        log = [json.loads(l) for l in (self.tmp / "runs/demo.jsonl").read_text().splitlines()]
        self.assertEqual([(e["type"], e.get("phase")) for e in log], [("turn", "start"), ("turn", "end")])
        self.assertIn("Yazdım: notes.md", self.d.briefed("demo", "next task"))
        self.assertTrue(self.d.briefed("demo", "next task").endswith("next task"))

    def test_an_approved_step_that_cannot_be_undone_is_written_into_the_product(self):
        with self.d.store() as s:
            number = self.d.add_decision(s, "demo", "Etiket at", "echo tagged", True, "desk")["id"]
        self.d.decide(number, "approve")
        page = self.tmp / "demo/.claude/skills/demo/decisions.md"
        self.wait(page.exists)
        self.assertRegex(page.read_text(), r"- \d{4}-\d\d-\d\d · Etiket at · `echo tagged` · exit 0 · ev-")
        self.assertIn("decision", [json.loads(l)["type"] for l in (self.tmp / "runs/demo.jsonl").read_text().splitlines()])

    def starts(self, slug="demo"):
        path = self.tmp / f"runs/{slug}.jsonl"
        return [json.loads(l).get("task", "") for l in (path.read_text().splitlines() if path.exists() else []) if '"phase": "start"' in l]

    def idle(self, slug="demo"):
        self.wait(lambda: self.d.load()["agents"].get(slug, {}).get("state") in ("off", "fail", "wait"))

    def test_the_format_agent_is_told_where_the_current_format_is_and_what_is_already_known_to_be_missing(self):
        self.assertTrue(self.d.format_check("demo").get("ok"))
        self.idle()
        task = self.starts()[-1]
        self.assertIn("factory's current format", task)
        self.assertIn(str(self.tmp / "templates" / "kit"), task)
        self.assertIn("SKILL.md still has TODO", self.d.FORMAT_TASK.format(kit="k", factory="f", slug="demo", gaps=self.d.format_gaps("demo")))
        self.assertEqual(self.d.load()["format"]["demo"]["kit"], self.d.kit_stamp())

    def test_a_format_round_checks_a_project_once_and_again_only_when_the_format_changes_or_the_interval_passes(self):
        self.d.format_round()
        self.idle()
        self.assertEqual(len(self.starts()), 1)
        self.d.format_round()
        self.assertEqual(len(self.starts()), 1)
        (self.tmp / "templates/kit/verification.md").write_text("# Verification\n\nA new rule.\n")
        self.d.format_round()
        self.idle()
        self.assertEqual(len(self.starts()), 2)
        with self.d.store() as s:
            s["format"]["demo"]["at"] = "2020-01-01T00:00:00"
        self.d.format_round()
        self.idle()
        self.assertEqual(len(self.starts()), 3)

    def test_format_rounds_can_be_turned_off(self):
        (self.tmp / "runs/desk").mkdir(parents=True, exist_ok=True)
        (self.tmp / "runs/desk/config.json").write_text(json.dumps({"format_days": 0}))
        self.d.format_round()
        self.assertEqual(self.starts(), [])

    def test_an_adopted_folder_is_brought_to_the_format_when_it_is_added(self):
        outside = Path(tempfile.mkdtemp()) / "old-tool"
        outside.mkdir()
        self.addCleanup(shutil.rmtree, outside.parent)
        out = self.d.new_project({"mode": "adopt", "name": "Old Tool", "path": str(outside), "summary": "A tool.", "agent": True})
        self.assertTrue(out.get("ok"), out)
        self.idle("old-tool")
        self.assertIn("factory's current format", self.starts("old-tool")[-1])
        self.assertIn("old-tool", self.d.load()["format"])

    def test_a_question_with_choices_becomes_a_ticket_with_those_choices_and_the_pick_reaches_the_agent(self):
        self.run_agent("CHOICE")
        ticket = self.d.state()["decisions"][0]
        self.assertEqual([(o["label"], o["text"], o["rec"]) for o in ticket["options"]], [("A", "site = tek workspace", True), ("B", "bir sitede çok workspace", False), ("C", "multisite", False)])
        self.d.decide(ticket["id"], "choose", "B")
        self.wait((self.tmp / "demo/answer.txt").exists)
        self.assertIn("CHOSEN B: bir sitede çok workspace", (self.tmp / "demo/answer.txt").read_text())
        self.assertIn("Seçim B: bir sitede çok workspace", [m["title"] for m in self.d.load()["messages"] if m["kind"] == "SEN"][0])

    def test_choices_written_into_the_title_of_an_older_ticket_are_still_offered(self):
        with self.d.store() as s:
            self.d.add_decision(s, "demo", "Workspace WordPress içinde ne olsun: A (site = tek workspace, rol ve yetkiler), B (bir sitede çok workspace) veya C (multisite)? Önerim A.", "", False, "agent")
            self.d.add_decision(s, "demo", "Push: origin main (A) ve etiket", "git push origin main", True, "desk")
        push, ask = self.d.state()["decisions"][:2]
        self.assertEqual([(o["label"], o["text"], o["rec"]) for o in ask["options"]], [("A", "site = tek workspace, rol ve yetkiler", True), ("B", "bir sitede çok workspace", False), ("C", "multisite", False)])
        self.assertEqual(ask["question"], "Workspace WordPress içinde ne olsun?")
        self.assertEqual(push["options"], [])

    def test_a_pick_that_is_not_on_the_ticket_is_refused(self):
        self.run_agent("CHOICE")
        ticket = self.d.state()["decisions"][0]
        self.assertIn("error", self.d.decide(ticket["id"], "choose", "Z"))
        self.assertEqual(len(self.d.load()["decisions"]), 1)

    def test_the_pulse_reports_a_new_finding_once(self):
        self.d.wporg = lambda slug, refresh=False: {"version": "9.9.9", "tested": "6.0", "installs": 10, "open_support": 2, "core": "7.1"}
        self.d.pulse()
        m = self.last("nabız")
        found = " ".join(i["text"] for i in m["charts"][0]["items"])
        for word in ("2 yanıtsız", "Tested up to 6.0", "9.9.9"):
            self.assertIn(word, found)
        count = len(self.d.load()["messages"])
        self.d.pulse()
        self.assertEqual(len(self.d.load()["messages"]), count)

    def test_the_owner_is_warned_before_the_monthly_budget_runs_out(self):
        (self.tmp / "runs/desk").mkdir(parents=True, exist_ok=True)
        (self.tmp / "runs/desk/config.json").write_text(json.dumps({"budget_usd": 0.28}))
        self.run_agent("DOCS")
        self.assertIn("Bütçe", self.last("fabrika")["title"])

    def test_the_audit_lists_rule_files_and_waiting_proposals(self):
        self.run_agent("CODE good")
        out = self.d.F.audit()
        self.assertIn("working-rules.md", [r["file"] for r in out["files"]])
        self.assertEqual((out["proposals"][0]["text"], out["due"]), ("Lint her düzenlemeden sonra çalışsın", True))
        self.d.F.audit(done=True)
        self.assertEqual((self.d.F.audit()["due"], self.d.F.audit()["proposals"]), (False, []))

    def test_the_detail_page_knows_whether_the_product_has_one_verify_command(self):
        self.assertFalse(self.d.project("demo")["verify_run"])
        (self.tmp / "demo/verify").mkdir(exist_ok=True)
        (self.tmp / "demo/verify/run").write_text("#!/bin/sh\n")
        self.assertTrue(self.d.project("demo")["verify_run"])

    def test_removing_a_project_takes_it_off_the_desk_and_moves_its_folder_to_the_trash(self):
        self.run_agent("DOCS")
        self.assertIn("slug", self.d.remove_project("demo", "wrong")["error"])
        out = self.d.remove_project("demo", "demo")
        self.assertTrue(out.get("ok"), out)
        self.assertEqual((self.d.F.projects(), (self.tmp / "demo").exists(), self.d.state()["projects"]), ({}, False, []))
        self.assertTrue((Path(out["trash"]) / "checklist.md").is_file())
        self.assertEqual(Path(out["trash"]).parent, self.tmp / "runs" / "trash")
        s = self.d.load()
        self.assertEqual((s["agents"], [m for m in s["messages"] if m["slug"] == "demo"], len(s["spend"])), ({}, [], 1))
        self.assertNotIn("/demo/", (self.tmp / ".gitignore").read_text())

    def test_removing_a_project_that_lives_elsewhere_leaves_its_folder_alone(self):
        outside = Path(tempfile.mkdtemp())
        with redirect_stdout(io.StringIO()):
            self.d.F.add("far", "Far", "Lives elsewhere.", is_new=False, path=str(outside))
        out = self.d.remove_project("far", "far")
        self.assertEqual((out.get("trash"), outside.is_dir(), "far" in self.d.F.projects(), "far" in (self.tmp / "projects.local.json").read_text()), (None, True, False, False))
        shutil.rmtree(outside)

    def test_a_project_with_a_running_agent_is_not_removed(self):
        with self.d.store() as s:
            s["agents"]["demo"] = {"state": "run"}
        self.assertIn("ajan", self.d.remove_project("demo", "demo")["error"])
        self.assertIn("demo", self.d.F.projects())

    def test_the_form_reads_an_existing_github_repository(self):
        seen = []
        def view(full):
            seen.append(full)
            return 0, json.dumps({"name": "lantern", "description": "Offline translator", "visibility": "PUBLIC", "url": "https://github.com/acme/lantern", "defaultBranchRef": {"name": "main"}, "primaryLanguage": {"name": "Kotlin"}, "isEmpty": False}), ""
        self.d.gh_view = view
        self.d.owner = lambda: "acme"
        for typed in ("https://github.com/acme/lantern.git", "git@github.com:acme/lantern.git", "acme/lantern", "lantern"):
            out = self.d.github(typed)
            self.assertEqual((out["exists"], out["full"], out["name"], out["description"], out["visibility"], out["branch"], out["language"]), (True, "acme/lantern", "lantern", "Offline translator", "public", "main", "Kotlin"), typed)
        self.assertEqual(seen, ["acme/lantern"] * 4)
        self.d.gh_view = lambda full: (1, "", "GraphQL: Could not resolve to a Repository with the name 'acme/nope'.")
        self.assertEqual(self.d.github("nope"), {"exists": False, "full": "acme/nope", "name": "nope"})
        self.d.gh_view = lambda full: (4, "", "To get started with GitHub CLI, please run:  gh auth login")
        self.assertIn("gh", self.d.github("nope")["error"])
        self.assertIn("error", self.d.github("a b"))

    def test_a_new_project_for_a_repository_that_exists_is_linked_not_created(self):
        self.d.gh_view = lambda full: (0, json.dumps({"name": "lantern", "description": "x", "visibility": "PRIVATE", "url": "https://github.com/acme/lantern", "defaultBranchRef": None, "primaryLanguage": None, "isEmpty": True}), "")
        out = self.d.new_project({"mode": "new", "name": "Lamp", "slug": "lamp", "summary": "A lamp.", "repo": {"mode": "gh", "name": "acme/lantern", "exists": True}})
        self.assertTrue(out.get("ok"), out)
        ticket = self.d.load()["decisions"][0]
        self.assertEqual((ticket["command"], ticket["irr"]), ("git remote add origin https://github.com/acme/lantern.git", False))

    def test_posts_from_another_page_are_refused(self):
        server = self.d.ThreadingHTTPServer(("127.0.0.1", 0), self.d.Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_address[1]}"
        try:
            self.assertEqual(json.load(urllib.request.urlopen(url + "/api/state"))["projects"][0]["slug"], "demo")
            self.assertEqual(json.load(urllib.request.urlopen(url + "/api/project?slug=demo"))["slug"], "demo")
            with self.assertRaises(urllib.error.HTTPError) as missing:
                urllib.request.urlopen(url + "/api/project?slug=nope")
            self.assertEqual(missing.exception.code, 404)
            post = lambda headers: urllib.request.urlopen(urllib.request.Request(url + "/api/action", data=b'{"slug":"demo","act":"check"}', headers=headers))
            with self.assertRaises(urllib.error.HTTPError) as refused:
                post({"Content-Type": "text/plain"})
            self.assertEqual(refused.exception.code, 403)
            self.assertTrue(json.load(post({"X-Desk": "1"}))["ok"])
            self.wait(lambda: self.d.load()["messages"])
        finally:
            server.shutdown()
            server.server_close()


if __name__ == "__main__":
    unittest.main()
