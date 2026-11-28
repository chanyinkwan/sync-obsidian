---
type: deal
parent:               # "[[Goal]]" or "[[Project]]"
account: "[[Company]]"
contacts:             # ["[[Contact]]"]
stage: lead           # lead / qualified / proposal / won / lost
value:                # amount and currency
close_date:           # YYYY-MM-DD
status: active        # active / on-hold / closed
tags:
  - deal
---
# {Deal name}

## Situation
- 

## Next step
- 

## Meetings (auto)
```dataview
TABLE WITHOUT ID file.link AS "Meeting", date AS "Date"
FROM "30 Actions & CRM/Meetings"
WHERE contains(file.outlinks, this.file.link)
SORT date DESC
```

## Tasks (auto)
```dataview
TABLE WITHOUT ID file.link AS "Task", status AS "Status", due AS "Due"
FROM #task
WHERE contains(parent, this.file.link) AND status != "done"
SORT due ASC
```
