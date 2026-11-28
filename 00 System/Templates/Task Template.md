---
type: task
title:
status: todo            # configure in TaskNotes: todo / doing / blocked / done (done = completed)
priority: med           # high / med / low
due:                    # YYYY-MM-DD  (deadline)
scheduled:              # leave empty on capture; set when you plan the day
parent:                 # "[[Project name]]"  leave blank in the inbox; classify when starting the week on Home
committed_weeks: []     # e.g. [2026-W47]; one entry per week this task was committed to
timeEstimate:           # minutes (optional, feeds Pomodoro)
assigned_by:            # "[[Contact]]"  (custom field)
source:                 # "[[Meeting note]]"  (custom field)
tags: []                # leave empty here; TaskNotes adds the "task" tag when you create a real task
---
# {Task title}

## Deliverable (what "done" looks like)
- 

## Materials
- 

## Sub-steps
- [ ] 

## Working notes / draft


---
<!-- USAGE
- Managed by the TaskNotes plugin. Create / edit via the TaskNotes UI (command palette), not by hand-editing YAML.
- parent links the task to its Project; leave blank for an unclassified inbox task. committed_weeks records each week it was committed to (KPI denominator).
- due = hard deadline; scheduled = the day you plan to actually do it.
- View tasks in TaskNotes: Task List / Kanban / Calendar / Agenda.
- This template carries no "task" tag so it is NOT indexed as a task. For extra safety, exclude the 00 System/Templates folder in TaskNotes settings.
-->
