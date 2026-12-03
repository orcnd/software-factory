"""Stands in for `claude -p` in tests: asks for one decision, then reports once it is answered."""
import json
import sys

prompt = sys.argv[-1]
print(json.dumps({"type": "system", "subtype": "init", "session_id": "fake-session"}))
print(json.dumps({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "Bash", "input": {"command": "php -l demo.php"}}]}}), flush=True)
if "You are the checker" in prompt:
    import os
    bad = os.path.exists("bad.php")
    verdict = {"verdict": "itiraz" if bad else "ok", "findings": [{"text": "bad.php hata basıyor", "file": "bad.php"}] if bad else []}
    print(json.dumps({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "StructuredOutput", "input": verdict}]}}))
    print(json.dumps({"type": "result", "subtype": "success", "total_cost_usd": 0.05, "modelUsage": {"m": {"inputTokens": 100, "outputTokens": 50}}}))
    sys.exit(0)
if "FAIL" in prompt:
    sys.exit(3)
if "STALL" in prompt:
    import time
    for n in range(4):
        print(json.dumps({"type": "assistant", "message": {"content": [{"type": "tool_use", "id": f"t{n}", "name": "Bash", "input": {"command": "php -l broken.php"}}]}}))
        print(json.dumps({"type": "user", "message": {"content": [{"type": "tool_result", "tool_use_id": f"t{n}", "is_error": True, "content": "Parse error on line 3"}]}}), flush=True)
    time.sleep(30)
    sys.exit(0)
made = None
for word, name, text in (("CODE bad", "bad.php", "<?php echo $x;\n"), ("CODE good", "good.php", "<?php // ok\n"), ("DOCS", "notes.md", "note\n"), ("BIG", "big.php", "<?php\n" + "// line\n" * 150)):
    if word in prompt:
        open(name, "w").write(text)
        made = name
if "RATCHET" in prompt:
    rows = open("checklist.md").read().splitlines()
    open("checklist.md", "w").write("\n".join(l for l in rows if "Zip builds" not in l) + "\n| 9 | Mine | `true` | open | |\n")
    open("demo.test.js", "w").write("it.skip('sorts', () => {});\n")
    made = "checklist.md"
if made:
    reply = {"kind": "BILGI", "title": "Yazdım: " + made, "lead": "", "goal": "php -l temiz çıkınca biter", "proposal": {"text": "Lint her düzenlemeden sonra çalışsın", "where": "kit"},
             "charts": [{"type": "steps", "items": [{"text": "Dosyayı yazdım", "state": "ok", "detail": made}]}]}
    print(json.dumps({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "StructuredOutput", "input": reply}]}}))
    print(json.dumps({"type": "result", "subtype": "success", "session_id": "fake-session", "total_cost_usd": 0.25, "modelUsage": {"m": {"inputTokens": 1000, "outputTokens": 500}}}))
    sys.exit(0)
if "DENIED" in prompt and "owner answered" not in prompt:
    import os
    here = os.getcwd()
    denials = [{"tool_name": "Write", "tool_input": {"file_path": here + "/.claude/skills/demo/extra.md", "content": "one\ntwo\n"}},
               {"tool_name": "Write", "tool_input": {"file_path": here + "/.claude/skills/demo/extra.md", "content": "one\ntwo\n"}},
               {"tool_name": "Edit", "tool_input": {"file_path": here + "/checklist.md", "old_string": "# Checklist", "new_string": "# The checklist"}},
               {"tool_name": "Write", "tool_input": {"file_path": "/tmp/outside-the-product.txt", "content": "no"}},
               {"tool_name": "Bash", "tool_input": {"command": "echo ran > ran.txt"}}]
    reply = {"kind": "HATA", "title": "Yazamadım", "lead": "izin yok"}
    print(json.dumps({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "StructuredOutput", "input": reply}]}}))
    print(json.dumps({"type": "result", "subtype": "success", "session_id": "fake-session", "total_cost_usd": 0.25, "permission_denials": denials, "modelUsage": {"m": {"inputTokens": 1000, "outputTokens": 500}}}))
    sys.exit(0)
if "CHOICE" in prompt and "owner answered" not in prompt:
    reply = {"kind": "ONAY", "title": "Workspace nerede yaşasın?", "lead": "", "decision": {"title": "Workspace nerede yaşasın?", "command": "", "irreversible": False,
             "options": [{"label": "A", "text": "site = tek workspace", "recommended": True}, {"label": "B", "text": "bir sitede çok workspace"}, {"label": "C", "text": "multisite"}]}}
    print(json.dumps({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "StructuredOutput", "input": reply}]}}))
    print(json.dumps({"type": "result", "subtype": "success", "session_id": "fake-session", "total_cost_usd": 0.25, "modelUsage": {"m": {"inputTokens": 1000, "outputTokens": 500}}}))
    sys.exit(0)
if "owner answered" in prompt:
    open("answer.txt", "w").write(prompt)
    reply = {"kind": "BILGI", "title": "Bitti: " + ("onaylandı" if "APPROVED" in prompt else "reddedildi"), "lead": "ok", "charts": [
        {"type": "steps", "items": [{"text": "Dosyayı okudum", "state": "ok", "detail": "demo.php"}, {"text": "Lint", "state": "ok", "detail": "php -l demo.php"}, {"text": "Zip", "state": "skip", "detail": "gerek yok"}]},
        {"type": "files", "items": [{"path": "checklist.md", "added": 14, "removed": 2}, {"path": "demo.php", "added": 3, "removed": 1}]},
        {"type": "facts", "items": [{"label": "satır", "text": "3/6", "tone": "wht"}, {"label": "hata", "text": "0"}]}],
        "sections": [{"heading": "KANIT", "text": "Lint temiz.", "charts": [{"type": "checks", "items": [{"text": "Lints", "done": True, "evidence": "ev-1"}, {"text": "Zip builds", "done": False}]}, {"type": "code", "title": "php -l demo.php", "text": "No syntax errors detected in demo.php"}]}]}
else:
    reply = {"kind": "ONAY", "title": "Onay gerekiyor", "lead": "bir dosya yazacağım", "decision": {"title": "Dosya yaz", "command": "echo yes > approved.txt", "irreversible": False},
             "sections": [{"heading": "NE OLDU", "text": "- bir\n- iki"}]}
print(json.dumps({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "StructuredOutput", "input": reply}]}}))
print(json.dumps({"type": "result", "subtype": "success", "session_id": "fake-session", "total_cost_usd": 0.25, "modelUsage": {"m": {"inputTokens": 1000, "outputTokens": 500}}}))
