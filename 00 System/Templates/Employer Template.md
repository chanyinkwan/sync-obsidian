---
type: company
category: employer
parent:               # "[[Goal]]"
website:
hq:
work_model:           # hybrid / remote / onsite
status: watching      # watching / applied / interviewing / offer / closed
tags:
  - company
  - employer
---
# {Employer name}

## Why this company
- 

## Hybrid policy
- 

## Roles (auto)
```dataview
TABLE WITHOUT ID file.link AS "JD", stage AS "Stage", applied_date AS "Applied"
FROM "30 Actions & CRM/Deals & JDs"
WHERE contains(company, this.file.link)
SORT applied_date DESC
```

## People (auto)
```dataview
TABLE WITHOUT ID file.link AS "Contact", role AS "Role"
FROM "30 Actions & CRM/Contacts & Companies"
WHERE type = "contact" AND (contains(org, this.file.link) OR contains(company, this.file.link) OR org = this.file.name)
SORT file.name ASC
```

## Interviews and calls (auto)
```dataview
TABLE WITHOUT ID file.link AS "Meeting", date AS "Date"
FROM "30 Actions & CRM/Meetings"
WHERE contains(file.outlinks, this.file.link)
SORT date DESC
```
