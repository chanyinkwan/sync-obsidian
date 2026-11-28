---
type: company
category: customer
region:
status: active        # active / dormant
tags:
  - company
  - customer
---
# {Customer name}

## What they buy from us
- 

## How they decide
- 

## People (auto)
```dataview
TABLE WITHOUT ID file.link AS "Contact", role AS "Role"
FROM "30 Actions & CRM/Contacts & Companies"
WHERE type = "contact" AND (contains(org, this.file.link) OR contains(company, this.file.link) OR org = this.file.name)
SORT file.name ASC
```

## Deals (auto)
```dataview
TABLE WITHOUT ID file.link AS "Deal", stage AS "Stage", close_date AS "Close"
FROM "30 Actions & CRM/Deals & JDs"
WHERE type = "deal" AND contains(account, this.file.link)
SORT close_date ASC
```

## Meetings (auto)
```dataview
TABLE WITHOUT ID file.link AS "Meeting", date AS "Date"
FROM "30 Actions & CRM/Meetings"
WHERE contains(file.outlinks, this.file.link)
SORT date DESC
```
