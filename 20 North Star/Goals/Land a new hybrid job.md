---
type: goal
parent:               # "[[Identity]]" (not set yet)
status: active        # active / achieved / dropped
due: 2027-02-07
tags:
  - goal
---
# Land a new hybrid job

## Done looks like
One line that an outsider could check.

## Why now
- 

## Plans under this goal (auto)
```dataview
TABLE WITHOUT ID file.link AS "Plan", sprint_start AS "Start", sprint_end AS "End", status AS "Status"
FROM "20 North Star/Plans"
WHERE contains(parent, this.file.link)
SORT sprint_start DESC
```

## Non-sprint projects under this goal (auto)
```dataview
TABLE WITHOUT ID file.link AS "Project", status AS "Status", due AS "Due"
FROM "30 Actions & CRM/Projects"
WHERE contains(parent, this.file.link)
SORT due ASC
```
