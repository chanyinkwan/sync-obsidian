<%*
const raw = await tp.system.prompt("Goal（用結果寫）");
const name = (raw ?? "").replace(/[\/:*?"<>|#^\[\]]/g, " ").trim();
if (!name) {
  const self = tp.config.target_file;
  setTimeout(() => app.vault.trash(self, true), 500);
  return;
}
-%>
---
type: goal
parent:
status: active
due:
tags:
  - goal
---
# <% name %>

## Done looks like
<% tp.file.cursor() %>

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
<%* await tp.file.move(`/20 North Star/Goals/${name}`); -%>
