---
type: plan
parent: "[[Land a new hybrid job]]"
status: active        # active / done
sprint_start: 2026-11-30
sprint_end: 2027-02-21
weekly_capacity_hours: 3
locked_weeks: []
off_weeks: []
target_rate: 0.85
tags:
  - plan
---
# Sprint 2

## 12-week outcome
One sentence. What is true on the last day that is not true today.

## Milestones (3 at most)
Tick a box when the milestone is done. Each tick moves the Goal bar on Home.
- [ ] apply for 3 jobs at least
- [ ] place the sync-obsidian folder to github
- [ ] start portfolio project 1

## Weekly rhythm
- Start the week on Home: pick tasks, check hours, lock.
- During the week: Daily holds the Doing list; Home shows the score.
- The week closes itself on Sunday night: unfinished tasks score 0 and come back as candidates.

## Weekly locks (auto)
```dataviewjs
await dv.view("00 System/Scripts/scorecard", { show: ["locks"] });
```

## Sprint projects (auto)
```dataview
TABLE WITHOUT ID file.link AS "Project", status AS "Status", due AS "Due"
FROM "30 Actions & CRM/Projects"
WHERE contains(parent, this.file.link)
SORT due ASC
```
