"""Ask ChatGPT (Codex CLI) one question non-interactively. Used by the debate skill.

    python -I ask_codex.py [--resume SESSION_ID] < prompt.txt

Prints one JSON object: {"session_id": ..., "reply": ..., "model": ...} or {"error": ...}.
Codex runs read-only, with hooks off, on the ChatGPT login already saved on this machine.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

TIMEOUT = 420
NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)


def run(codex, prompt, resume, model):
    out = Path(tempfile.gettempdir()) / f"ask_codex_{os.getpid()}.txt"
    out.unlink(missing_ok=True)
    cmd = [codex, "exec"]
    if resume:
        cmd += ["resume", resume]
    else:
        cmd += ["-s", "read-only", "--skip-git-repo-check"]
    cmd += ["--disable", "hooks", "--json", "-o", str(out)]
    if model:
        cmd += ["-m", model]
    cmd.append("-")                     # prompt comes from stdin
    proc = subprocess.run(cmd, input=prompt.encode("utf-8"), capture_output=True,
                          timeout=TIMEOUT, creationflags=NO_WINDOW)
    session, errors = resume, []
    for line in proc.stdout.decode("utf-8", "replace").splitlines():
        try:
            event = json.loads(line)
        except ValueError:
            continue
        if event.get("type") == "thread.started":
            session = event.get("thread_id")
        elif event.get("type") in ("error", "turn.failed"):
            errors.append(str(event.get("message") or event.get("error")))
    reply = out.read_text(encoding="utf-8", errors="replace").strip() if out.exists() else ""
    out.unlink(missing_ok=True)
    return session, reply, " ".join(errors)


def listed_models(codex):
    raw = subprocess.run([codex, "debug", "models"], capture_output=True, timeout=60,
                         creationflags=NO_WINDOW).stdout.decode("utf-8", "replace")
    data = json.loads(raw)
    models = data.get("models", data) if isinstance(data, dict) else data
    return [m["slug"] for m in models if isinstance(m, dict) and m.get("visibility") == "list" and m.get("slug")]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    codex = shutil.which("codex")
    if not codex:
        return {"error": "codex CLI not found on PATH"}
    resume = sys.argv[sys.argv.index("--resume") + 1] if "--resume" in sys.argv else None
    prompt = sys.stdin.buffer.read().decode("utf-8", "replace")
    if not prompt.strip():
        return {"error": "empty prompt"}
    model = None
    session, reply, error = run(codex, prompt, resume, model)
    if not reply and "model_not_found" in error:
        # The model in ~/.codex/config.toml is newer than this CLI knows; use the CLI's top listed model.
        model = listed_models(codex)[0]
        session, reply, error = run(codex, prompt, resume, model)
    if not reply:
        return {"error": error or "Codex returned no reply", "session_id": session}
    return {"session_id": session, "reply": reply, "model": model or "config default"}


if __name__ == "__main__":
    try:
        result = main()
    except Exception as exc:
        result = {"error": f"{type(exc).__name__}: {exc}"}
    print(json.dumps(result, ensure_ascii=False))
