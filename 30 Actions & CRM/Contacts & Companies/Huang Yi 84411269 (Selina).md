---
type: contact
relation: colleague
category: internal
name: Huang Yi
english_name: Selina
employee_id: "84411269"
aka: 瑟琳娜
aliases: [Selina, 瑟琳娜, Huang Yi, "Huang Yi (84411269)", Huang Yi 84411269]
org: Huawei CBG — 大T
role: Account Manager / Demand Capture Lead
location:
languages:
email:
relationship: 4
status: active
last_contact: 2026-06-17
tags:
  - contact
---
# Huang Yi 84411269 (Selina)

> Same person: English name **Selina** / 瑟琳娜 = **Huang Yi** (84411269).

## At a glance
- **Role:** Account Manager / Demand Capture Lead — highest client interaction, aggregates requirements; also covers Hutchison account & customer event coordination.
- **What they care about / their stake:** Customer relationships, clean requirements into the team, and customer attendance at key events.
- **How to work with them:** Customer-facing — route sample write-off documents to her for customer signatures; coordinate on Hutchison and event logistics.

## Stakeholder read
- **Decides:** nothing on E6898 — she would be doing a favour, not a duty
- **Only influences:** 
- **Measured on:** 
- **Default stance:** 
- **What gets a yes:** asking early, and asking politely; she needs her flight city and date requested well before 8.18
- **Escalates to:** 
- **Observed pattern:** <!-- append-only, dated one-liners from real interactions -->

### Balls currently in their court
```dataview
TABLE WITHOUT ID file.link AS "Task", due AS "Due", nudged AS "Last nudged"
FROM #task
WHERE contains(waiting_on, this.file.link) AND status != "done"
SORT nudged ASC
```

## Background
Inner-circle account manager (Colleague S). Highest client-interaction role; aggregates customer requirements (demand capture). In the 17-Jun download she assessed customer attendance for the Sept 2 launch event (Hutchison likely unavailable; clash with IFA). In sample ops, she (or 程哥) takes documents to customers and brings back signatures for write-off.

2026-07-10 [[Ziyi Zhang 84434577|Ziyi]] 交接培訓補充:客戶分工 —— IOD 的 [[Agostino Ruberto]](手機/手錶)與 [[Mark Williams (Bristish)]](home broadband)**由 Selina 對接**;她與程哥每天都在和客戶溝通。她持有**最新版客戶關係圖**(Kess 待辦:向她要 —— **不可拍照,包括拍電腦屏幕**)及手機生態解決方案材料。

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
