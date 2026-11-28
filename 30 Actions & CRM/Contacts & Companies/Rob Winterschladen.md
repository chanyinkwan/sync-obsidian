---
type: contact
relation: customer
category: customer
name: Rob Winterschladen
employee_id:
aka:
org: VodafoneThree UK（原 VDF UK 團隊）
role: Consumer（原 VDF UK Consumer Director）
location: UK
languages: English
email:
relationship:
status: active
last_contact:
tags:
  - contact
---
# Rob Winterschladen

## At a glance
- **Role:** Consumer 業務負責人，向 [[Max Taylor (VodafoneThree)|Max Taylor]] 匯報，原為 VDF UK Consumer Director。
- **What they care about / their stake:** 待補。
- **How to work with them:** 待補。

## Background
2026-07-22 首次建卡，來源：[[0 VodafoneThree UK Org Map]]（《和記集團＆VDF3 客戶權利地圖 2026.07》）。除組織位置與匯報線外，對華為態度、歷史事件、生日、年資——全數待補。

## Last meeting / interaction
```dataview
TABLE WITHOUT ID file.link AS "Note", date AS "Date"
FROM #meeting
WHERE contains(file.outlinks, this.file.link)
SORT date DESC
LIMIT 5
```

## Open action items involving them
```dataview
TASK
FROM "30 Actions & CRM/Periodic" OR "30 Actions & CRM/Meetings"
WHERE !completed AND contains(text, this.file.name)
```

## All linked notes (every mention)
```dataview
LIST
WHERE contains(file.outlinks, this.file.link) AND file.name != this.file.name
SORT file.mtime DESC
```
