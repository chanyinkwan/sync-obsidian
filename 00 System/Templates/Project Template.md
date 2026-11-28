---
type: project
parent:               # "[[Plan]]" = sprint project; "[[Goal]]" or "[[Identity]]" = non-sprint
status: active        # active / on-hold / done
owner: me
stakeholders:         # ["[[Contact]]"]
domain:               # e.g. FWA / MBB / Sample Ops
due:
tags:
  - project
---
# {Project name}

## Done-line
One line an outsider could check.

## Goal / my scope
- 

## Source meetings
- 

## Materials and deliverables
- 


## Decision Log (auto)
```dataviewjs
await dv.view("00 System/Views/project-decision-log");
```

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

---
<!-- USAGE
- New task for this project: create a task note (TaskNotes) and set parent to ["[[this project]]"] (Alt+T). It auto-appears above.
- Primary task views come from the TaskNotes plugin; the Dataview tables here are a fallback.
-->
