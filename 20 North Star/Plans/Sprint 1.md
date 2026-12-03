---
type: plan
parent: "[[Land a new hybrid job]]"
status: active
sprint_start: 2026-11-23
sprint_end: 2027-02-14
weekly_capacity_hours: "6"
locked_weeks: []
off_weeks: []
target_rate: 0.85
tags:
  - plan
---
# Sprint 1

## 12-week outcome
Land a new job that works hybrid. (Kess, 2026-11-16)

## Milestones (3 at most)
Tick a box when the milestone is done. Each tick moves the Goal bar on Home.
- [ ] apply for 3 jobs, start a conversation loop each JD bullet, set questions to ask and answer, then ask AI to write the CV
- [ ] from previous JDs decide 1 mini projects that shows cloud technology, sql; this will be the only project practising for interview; the topic might not be very well at first but we will do it better each version

## Weekly rhythm
- Start the week on Home: pick tasks, check hours, lock.
- During the week: Daily holds the Doing list; Home shows the score.
- The week closes itself on Sunday night: unfinished tasks score 0 and come back as candidates.

### Failed
Why??
Consultation section used up all energy
Too much AI Short videos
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
