---
type: contact
relation: customer
category: customer
name: Aswin Sudhakaran
employee_id:
aka:
org: VodafoneThree UK（原 3UK 團隊）
role: Testing Manager
location: UK
languages: English
email:
relationship:
status: active
last_contact:
tags:
  - contact
---
# Aswin Sudhakaran

## At a glance
- **Role:** Testing Manager，向 [[Brendan Arndt]] 匯報（與 [[Nicholas Dixon]] 並列同職）。
- **What they care about / their stake:** 測試／認證流程——待補細節。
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
