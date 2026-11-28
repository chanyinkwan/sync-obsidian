---
type: reference
tags:
  - agent-context
---
# Logging Rules

Rules for every agent (Claude, ChatGPT, Grok) that writes to [[Decision Log]]. Edit this file to change what gets logged. It takes effect on the next entry.

## Purpose
A new agent with no memory of earlier conversations must be able to continue a project by reading the log alone.

## What to log
Log only things that stay true and matter after this conversation ends.

- `DECISION`: something Kess decided or approved. Include the option that was rejected when there was one.
- `FACT`: a verified fact about the project that a new agent would otherwise have to ask for or look up again.
- `OUTPUT`: a file, note or deliverable that was created or materially changed. Name it.
- `NEXT`: the agreed next step, when one was agreed.

## What not to log
- Small talk, greetings, thanks.
- Process narration ("searched files", "ran a script"). Log the result, not the steps.
- Proposals, options or advice that Kess did not adopt.
- Guesses and anything unverified.
- Anything already in the log. If a fact changed, log the new fact and say it replaces the old one.
- Confidential figures from Huawei work: prices, volumes, margins, customer terms. Log the decision or state without the numbers.
- Personal information about other people beyond their role.

## How to write an entry
- One line per entry. One decision or fact per line.
- A reader with no context must understand it: name the thing, do not write "it" or "this".
- `project`: what the entry points to. Use the exact name of an existing Project note. Use the exact name of a Plan note (the sprint) when the entry is about the sprint as a whole and not one project. Use `Vault` for changes to the vault system itself and `General` for anything else. Project and Plan names become links, so the entry shows up in that note's backlinks.
- Task: when the entry is about one specific task, name it inside `content` as `[[exact task name]]`. Only link a task whose exact name you know.
- `reason`: why, or the source (for example "Kess, 2026-11-16" or "manager feedback"). Leave it empty when there is none.
- Write in English. Keep names of files, notes and people as they are written.
- When nothing in the conversation meets these rules, write nothing.

## Format
```
date time | project | agent | type | content | reason
```
The date, time and agent are added automatically for Claude. ChatGPT and Grok write the full line themselves.


## Active log and project views
- The only active local log is `00 System/Agent Context/Decision Log.md`. All agents use this file. Do not create another active log or export entries to Google Drive.
- Project notes use the shared read-only Dataview view `00 System/Views/project-decision-log`. It matches the exact Project name or full note path in the project column; it does not infer ownership from task links or general text. General/Vault/unmatched entries stay in the active log and do not appear under an unrelated Project.
- The hook implementation is `00 System/Scripts/decision_log.py`, shared by the existing agent launchers. Do not restore the obsolete `.claude/hooks/decision_log.py` path.
- Hook extraction must follow these rules; a model's classification is not independent verification. Never promote an assistant assertion, inference, proposal or test label to a verified fact. Preserve explicit uncertainty and source attribution. Corrections are new entries that identify what they supersede; never rewrite the old entry.
- Attribution correction: the earlier claim that two Google Doc lines both labelled ChatGPT prove Grok wrote one is unverified. Labels do not establish author identity. Do not rely on that claim; the historical entries are retained unchanged.

## Sprint rollover — manual only; not implemented as an automatic action
Current inspected Plan: [[Sprint 1 (2026-11-16 to 2027-02-07)]], `sprint_start: 2026-11-16`, `sprint_end: 2027-02-07`. These dates identify the Sprint, not permission to archive. No hook performs rollover, deletes entries, changes Sprint status, or invents carryover.

Once per completed Sprint, perform a reviewed closeout:
1. Confirm the Plan's actual close and date boundaries. Pause all log writers and wait for active workers to finish. Other agents writing directly must also be paused; the Python lock cannot coordinate unrelated writers.
2. Copy the complete active log byte-for-byte to `00 System/Agent Context/Decision Log Archive/<exact Plan name>.md`, without overwriting an existing archive. Record and compare SHA-256 hashes and entry counts. The archive is immutable evidence, not a second active log. Until these checks pass, leave the active log intact.
3. Review durable decisions/facts and unresolved agreed next steps with their original sources. Existing entries stay authoritative only to the extent their sources establish them; do not automatically treat FACT labels as verified or assistant statements as user approval. Identify superseded entries explicitly. Do not generate a summary or new carryover statements automatically.
4. Retain durable and unresolved entries verbatim in the active log, with their original dates, agent and reason. Any new durable-fact note or changed wording needs explicit review and source links. The active log must never be cleared merely because a Sprint ended.
5. Any removal of archived entries from the active log requires a separately reviewed exact change after archive verification and durable-fact review. No removal is authorized by the hook. Check that every original entry remains either active or archived and every durable/unresolved entry remains active. If uncertain, retain everything active and mark rollover pending.
6. Project views also read the archive folder and hide exact duplicate rows, so retained active entries do not appear twice. SessionStart loads recent active entries only; agents must read the relevant Project and full active log before project work.

Status: no archive or rollover has been performed by this implementation. Safe automatic durable-fact selection is not available. Archive-and-trim automation is deliberately absent; keeping all current entries active is the safe state.

## Hook operational limits
- Stop schedules a hidden detached worker. A process-wide child guard and disabled extraction hooks prevent recursion. SessionStart supplies the active log path, rules path and recent entries; it does not certify their claims.
- A shared OS lock serializes Python workers through extraction, append and cursor commit. Exact normalized project/type/content duplicates are suppressed across the full active log. This is not semantic deduplication and does not serialize unrelated manual writers.
- Cursor advances only after valid extraction plus durable append, or an explicit `NONE`. Malformed/empty output, extraction failure or write failure leaves the cursor for retry. A completed append followed by cursor failure is safe to retry because it deduplicates against recorded entries.
- Complete transcript records are processed without tail truncation or a minimum turn length. Incomplete final JSONL records wait for a later Stop event. Oversized excerpts may exceed the extraction model's limits; failures retain the cursor rather than silently dropping conversation. No automatic retry scheduler is installed.
- Automated verification uses synthetic fixtures and mocked extraction only. Live model classification and product-triggered hook invocation are separate from those checks.
