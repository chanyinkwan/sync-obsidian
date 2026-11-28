---
type: contact
relation: colleague
category: internal
name: Jin Xiaofeng
employee_id: "00621357"
aka:
org: Huawei — Service
role: Service 對口
location: 
languages: Mandarin
email:
relationship:
status: active
last_contact:
tags:
  - contact
---
# Jin Xiaofeng · 00621357

## At a glance
- **Role:** Service(服務)側對口。
- **What they care about / their stake:** 售後政策、退換貨與服務承諾。
- **How to work with them:** Amazon 退貨率/售後爭議、保修政策問題找他。

## Background
2026-08-21 由 Amazon GTM 對口組織表建卡(來源:[[Amazon GTM Management]] §Materials 組織圖 / [[Amazon GTM Org Map]])。尚未實際接觸,先建卡佔位,接觸後補 Stakeholder read。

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
