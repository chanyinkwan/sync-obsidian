---
type: project
status: active
owner: me
stakeholders:
domain: Career / Certification
due: 2026-12-13
updated: 2026-11-10
tags:
  - project
---
# AWS SAA-C03

## Goal / my scope
Pass the AWS Certified Solutions Architect – Associate (SAA-C03) exam, and turn the study run into reusable assets: an atomic knowledge base, a question/error log, and public content that supports the AI Solutions Engineer positioning.

Exam date: see [[SA 03 - Book AWS SAA Exam]].

Parent sprint: SA Presales Transition — this project carries the knowledge hub and study notes. The July–September 2026 sprint schedule stays in the parent note as history; it is not the current exam plan.

## Knowledge hub
Everything lives in `Knowledge/Professionals/AWS SAA-C03/`:
- [[AWS SAA-C03 Home]] — dashboard (current focus, recent study)
- [[Active Unknowns]] — open blind spots + parking lot
- `02 Notes` / `03 Questions` / `04 Journey` / `05 Content` — filled via the four SAA templates in `Template/`

## Working loop
1. Study session → log with SAA Study Session Template into `04 Journey`.
2. Wrong / guessed / slow questions → SAA Question Note Template into `03 Questions`.
3. Each question traces to (or creates) an atomic note → SAA Knowledge Note Template into `02 Notes`.
4. Blind spots escalate to [[Active Unknowns]] (max 3); one next-action updates the Home page.
5. Reusable arguments become drafts via SAA Content Idea Template in `05 Content`.

## Materials and deliverables
- Exam: [[SA 03 - Book AWS SAA Exam]]
- Post-exam artifact (historical W7 item in the parent sprint): lab-based artifact per SA Presales Transition 行動10

## Tasks in this project (auto)
```dataview
TABLE WITHOUT ID file.link AS "Task", status AS "Status", priority AS "Priority", due AS "Due"
FROM #task
WHERE contains(parent, this.file.link) AND status != "done"
SORT due ASC
```

## Done
```dataview
TABLE WITHOUT ID file.link AS "Task", due AS "Closed"
FROM #task
WHERE contains(parent, this.file.link) AND status = "done"
SORT due DESC
```
