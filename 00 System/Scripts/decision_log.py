"""Decision log hook, shared by Claude Code and Codex (ChatGPT).

Stop hook (async):   python -I decision_log.py --agent claude|chatgpt
    Reads the hook payload on stdin, hands it to a detached worker and exits.
    The worker reads the new part of the transcript, asks Haiku for log entries
    and appends them to the Decision Log. Nothing is printed to the conversation.

SessionStart hook:   python -I decision_log.py --session-start
    Prints the latest log entries so a new session starts with them in context.

What gets logged is defined in "00 System/Agent Context/Logging Rules.md".
The two transcript formats are internal to each product and can change with a release;
when one does, only its reader below needs updating.
"""
import json
import hashlib
from contextlib import contextmanager
import os
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

VAULT = Path(__file__).resolve().parents[2]
CONTEXT_DIR = VAULT / "00 System" / "Agent Context"
LOG = CONTEXT_DIR / "Decision Log.md"
RULES = CONTEXT_DIR / "Logging Rules.md"
PROJECTS_DIR = VAULT / "30 Actions & CRM" / "Projects"
PLANS_DIR = VAULT / "20 North Star" / "Plans"
TASKS_DIR = VAULT / "30 Actions & CRM" / "Tasks"
STATE = Path.home() / ".claude" / "decision-log"
GUARD = "DECISION_LOG_CHILD"

AGENTS = {"claude": "Claude", "chatgpt": "ChatGPT"}
TYPES = ("DECISION", "FACT", "OUTPUT", "NEXT")
RECENT_LINES = 40
NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)


def log_error(message):
    STATE.mkdir(parents=True, exist_ok=True)
    with open(STATE / "errors.log", "a", encoding="utf-8") as f:
        f.write(f"{datetime.now():%Y-%m-%d %H:%M:%S} {message}\n")


@contextmanager
def recording_lock():
    """OS-owned lock: released on crash; serializes append plus cursor commit."""
    STATE.mkdir(parents=True, exist_ok=True)
    with open(STATE / "recording.lock", "a+b") as handle:
        handle.seek(0, 2)
        if handle.tell() == 0:
            handle.write(b"0")
            handle.flush()
        handle.seek(0)
        if os.name == "nt":
            import msvcrt
            while True:
                try:
                    msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
                    break
                except OSError:
                    time.sleep(0.1)
        else:
            import fcntl
            fcntl.flock(handle, fcntl.LOCK_EX)
        try:
            yield
        finally:
            handle.seek(0)
            if os.name == "nt":
                msvcrt.locking(handle.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                fcntl.flock(handle, fcntl.LOCK_UN)


def parse_log(text):
    rows = []
    for line in text.splitlines():
        fields = re.split(r"\s+\|\s*", line.removeprefix("- "), maxsplit=5)
        if len(fields) != 6 or not re.fullmatch(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2}", fields[0]) or fields[3] not in TYPES:
            continue
        rows.append(dict(zip(("date", "project", "agent", "type", "content", "reason"), fields), line=line))
        rows[-1]["project"] = rows[-1]["project"].strip("[]")
    return rows


def recent_entries(n):
    if not LOG.exists():
        return []
    lines = [r["line"] for r in parse_log(LOG.read_text(encoding="utf-8"))]
    return lines[-n:]


def block_text(content):
    """Visible text of a transcript message; tool calls and tool results are skipped."""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "\n".join(b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text")
    return ""


def claude_turn(entry):
    """(role, text) of a Claude Code transcript line, or None."""
    if entry.get("isSidechain") or entry.get("isMeta") or entry.get("type") not in ("user", "assistant"):
        return None
    text = block_text((entry.get("message") or {}).get("content"))
    return entry["type"], re.sub(r"<system-reminder>.*?</system-reminder>", "", text, flags=re.S)


def codex_turn(entry):
    """(role, text) of a Codex rollout line, or None."""
    payload = entry.get("payload") or {}
    if entry.get("type") != "response_item" or payload.get("type") != "message":
        return None
    role = payload.get("role")
    if role not in ("user", "assistant"):
        return None
    text = "\n".join(b.get("text", "") for b in payload.get("content") or []
                     if isinstance(b, dict) and b.get("type") in ("input_text", "output_text"))
    if role == "user" and text.lstrip().startswith("<"):
        return None                     # injected context blocks, not something Kess typed
    return role, text


READERS = {"claude": claude_turn, "chatgpt": codex_turn}


def read_delta(transcript, offset, agent):
    size = transcript.stat().st_size
    if offset is None:
        offset = 0
    if offset > size:
        offset = 0
    with open(transcript, "rb") as f:
        f.seek(offset)
        raw = f.read()
    end = raw.rfind(b"\n") + 1          # only complete lines
    parts = []
    for line in raw[:end].splitlines():
        try:
            entry = json.loads(line)
        except ValueError as exc:
            raise ValueError("Malformed complete transcript record; cursor retained") from exc
        turn = READERS[agent](entry) if isinstance(entry, dict) else None
        if turn and turn[1].strip():
            parts.append(f"[{'Kess' if turn[0] == 'user' else AGENTS[agent]}]\n{turn[1].strip()}")
    return "\n\n".join(parts), offset + end


def note_names(folder):
    return sorted(p.stem for p in folder.glob("*.md")) if folder.exists() else []


def open_tasks():
    names = []
    for p in sorted(TASKS_DIR.glob("*.md")) if TASKS_DIR.exists() else []:
        m = re.search(r"^status:\s*(\S+)", p.read_text(encoding="utf-8", errors="replace")[:1500], re.M)
        if m and m.group(1) not in ("done", "cancelled"):
            names.append(p.stem)
    return names


def build_prompt(delta):
    bullets = lambda names: "\n".join(f"- {n}" for n in names) or "(none)"
    return "\n\n".join([
        RULES.read_text(encoding="utf-8"),
        "## Known plans and projects (allowed values for the project column)\n"
        + bullets(note_names(PLANS_DIR) + note_names(PROJECTS_DIR)),
        "## Open tasks (link one as [[exact name]] inside content when the entry is about it)\n" + bullets(open_tasks()),
        "## Entries already in the log (do not repeat these)\n" + ("\n".join(recent_entries(RECENT_LINES)) or "(none)"),
        "## Conversation excerpt\n" + delta,
        "## Your output\nOne entry per line in exactly this form, or the single word NONE:\n"
        "project | TYPE | content | reason\n"
        f"TYPE is one of {', '.join(TYPES)}. No other text.",
    ])


def ask_model(prompt):
    claude = shutil.which("claude")
    if not claude:
        raise RuntimeError("claude executable not found on PATH")
    STATE.mkdir(parents=True, exist_ok=True)
    settings = STATE / "child-settings.json"
    settings.write_text(json.dumps({"disableAllHooks": True}), encoding="utf-8")
    result = subprocess.run(
        [claude, "-p", "--model", "haiku", "--no-session-persistence",
         "--setting-sources", "user", "--settings", str(settings),
         "--system-prompt", "You extract decision-log entries from a conversation excerpt. "
                            "Output only the entries, or NONE.",
         "--output-format", "text", "--tools", ""],
        input=prompt.encode("utf-8"), capture_output=True, timeout=180,
        cwd=str(STATE), env={**os.environ, GUARD: "1"}, creationflags=NO_WINDOW,
    )
    if result.returncode != 0:
        raise RuntimeError(f"claude exited {result.returncode}: {result.stderr.decode('utf-8', 'replace')[:300]}")
    return result.stdout.decode("utf-8", "replace")


def append_entries(output, agent="claude"):
    if output.strip() == "NONE":
        return 0
    stamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    linkable = set(note_names(PLANS_DIR) + note_names(PROJECTS_DIR))
    known = linkable | set(note_names(TASKS_DIR))
    existing = LOG.read_text(encoding="utf-8") if LOG.exists() else ""
    seen = {(r["project"], r["type"], r["content"]) for r in parse_log(existing)}
    lines = []
    raw_lines = [line for line in output.splitlines() if line.strip()]
    if not raw_lines:
        raise ValueError("Empty extraction output; cursor retained")
    for line in raw_lines:
        fields = re.split(r"\s+\|\s*", line.strip().removeprefix("- "), maxsplit=3)
        if len(fields) != 4 or fields[1] not in TYPES or not fields[0].strip() or not fields[2].strip():
            raise ValueError("Invalid extraction output; cursor retained")
        project, kind, content, reason = (field.strip() for field in fields)
        project = project.strip("[]")
        content = re.sub(r"\[\[([^\]|#]+)[^\]]*\]\]",
                         lambda m: m.group(0) if m.group(1).strip() in known else m.group(1).strip(), content)
        key = (project, kind, content)
        if key in seen:
            continue
        seen.add(key)
        if project in linkable:
            project = f"[[{project}]]"
        lines.append(f"- {stamp} | {project} | {AGENTS[agent]} | {kind} | {content} | {reason}")
    if lines:
        with open(LOG, "a", encoding="utf-8", newline="\n") as f:
            if existing and not existing.endswith("\n"):
                f.write("\n")
            f.write("\n".join(lines) + "\n")
            f.flush()
            os.fsync(f.fileno())
    return len(lines)


def worker(payload_path, agent):
    payload = json.loads(Path(payload_path).read_text(encoding="utf-8"))
    Path(payload_path).unlink(missing_ok=True)
    transcript = Path(payload.get("transcript_path") or "")
    if not transcript.is_file():
        raise ValueError(f"{agent}: no transcript file")
    # Include transcript identity: missing/reused session IDs must not share a cursor.
    identity = str(transcript.resolve()) + "|" + str(payload.get("session_id", ""))
    session = agent + "-" + hashlib.sha256(identity.encode()).hexdigest()[:24]
    with recording_lock():
        state_file = STATE / f"{session}.json"
        offset = json.loads(state_file.read_text())["offset"] if state_file.exists() else None
        delta, new_offset = read_delta(transcript, offset, agent)
        if delta:
            # Do not drop old or short turns; consume only complete JSONL records.
            append_entries(ask_model(build_prompt(delta)), agent)
        temporary = state_file.with_suffix(".tmp")
        with open(temporary, "w", encoding="utf-8") as f:
            json.dump({"offset": new_offset}, f)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temporary, state_file)


def hook(agent):
    payload = sys.stdin.buffer.read().decode("utf-8", "replace")
    STATE.mkdir(parents=True, exist_ok=True)
    payload_path = STATE / f"payload-{os.getpid()}-{int(time.time() * 1000)}.json"
    payload_path.write_text(payload, encoding="utf-8")
    (STATE / f"last-run-{agent}.txt").write_text(f"{datetime.now():%Y-%m-%d %H:%M:%S}")   # proof the hook fired
    if agent == "chatgpt":
        print("{}")                     # Codex requires JSON on stdout from a Stop hook
    subprocess.Popen(
        [sys.executable, "-I", str(Path(__file__).resolve()), "--agent", agent, "--worker", str(payload_path)],
        stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        close_fds=True, cwd=str(STATE),
        env={**os.environ, GUARD: "1"},
        start_new_session=(os.name != "nt"),
        creationflags=NO_WINDOW | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0),
    )


def session_start():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    entries = recent_entries(25)
    print(f"Decision log: {LOG}")
    print("Format: date time | project | agent | type | content | reason. "
          "It is appended automatically after each response; do not write to it by hand unless asked.")
    print(f"Rules: {RULES}. Read Logging Rules before writing. Older entries may be superseded or unverified; verify sources before relying on them. No automatic promotion or carryover.")
    print("Read the full active log and relevant project note before project work; recent entries are only an orientation.")
    print("\n".join(entries) if entries else "(no entries yet)")


if __name__ == "__main__":
    if os.environ.get(GUARD) and "--worker" not in sys.argv:
        sys.exit(0)                     # never run inside the extraction call itself
    try:
        agent = sys.argv[sys.argv.index("--agent") + 1] if "--agent" in sys.argv else "claude"
        if agent not in AGENTS:
            raise ValueError(f"unknown agent {agent!r}")
        if "--session-start" in sys.argv:
            session_start()
        elif "--worker" in sys.argv:
            worker(sys.argv[sys.argv.index("--worker") + 1], agent)
        else:
            hook(agent)
    except Exception as exc:            # a logging failure must never disturb the session
        log_error(f"{type(exc).__name__}: {exc}")
    sys.exit(0)
