---
type: contact
relation: customer
category: customer
name: Francesco Zampini
employee_id:
aka:
org: Hutchison IOD (base London)
role: 核心選型 decision maker(管供應商)
location: London
languages: English
email:
relationship:
status: active
last_contact:
birthday: "10-15"
tags:
  - contact
---
# Francesco Zampini

## At a glance
- **Role:** IOD 內核心管供應商、管選型的人 —— **選不選華為,他說了算**,最核心的 decision maker。Base 在英國，負責全球終端、Digital 等消費者相關業務。
- **What they care about / their stake:** 供應商選型；終端業務直接向 [[Dennis Lui]] 匯報，**同時**負責部分 IOD 領域工作，向 [[Joe Parker]] 匯報——雙重匯報，已由《MWC接待策劃報告》正式文字核實，非單純「虛線」關係。
- **How to work with them:** **程哥([[Ding Cheng 00611102 (程哥or 丁程)|丁程]])對接**。談判/壓價由他底下的 [[Marlene Fantini|Marlene Fantini]] 執行。與 [[Agostino Ruberto]] 為同層（均向 Joe Parker 匯報），不是他的下屬。生日 **10 月 15 日**。

## Background
2008–2017 年在 Accenture 咨詢擔任高管，2017 年 7 月加入和記集團 IOD 部門，負責全球終端、Digital 等消費者相關業務——在和記約 9 年（至 2026）。

對我司態度：與華為有多年合作，受制於和記高層對合規問題的擔憂，合作態度較為謹慎；但在恢復 XG 合作一事上，積極協助推動內部匯報決策（比單純「中立」更具體）。

2026-07-10 [[Ziyi Zhang 84434577|Ziyi]] 交接培訓:客戶鏈 Canning Fok → Dennis Lui → Joe Parker → **Francesco Zampini** → Marlene Fantini → Mark Williams。與他同層合作的技術方向負責人是 [[Agostino Ruberto]]（意大利，Global Technical Director，Ziyi 7 月送樣機對象）——先前記為「名字待補」的 CTO 即是他，已確認補上。

## Strategic account intel (Relationship Map · 15-7-2026 + MWC接待策劃報告 · 2026-07-22)
> Source: [[Huawei_Strategic_Key_Account_Relationship_Mapping_v1 (15-7-2026)]] (§1.4 / §2.1.4 / §2.2.4 / §2.3.4 / §4)；《2026年3月和記集團客戶MWC接待策劃報告 V9》（華為機密，申請人丁程／審核人曾黎）。
- **Position:** Global Director of Digital Consumer Product & Service, CKH-IOD.
- **Influence level:** Very High. · **Huawei relationship status:** Medium. · **Huawei sponsor:** [[Ding Cheng 00611102 (程哥or 丁程)]].
- **Role in decision chain (L1):** price negotiation, ranging & procurement decision-maker (stance: Neutral，但實際態度為「審慎但積極協助」，見上方 Background). **Domain ownership:** owns strategy AND signs final approval for Smartphones / Devices / Procurement.
- **Governance forum:** chairs the **Commercial / Procurement Board** (1–2/month; product roadmap, range opportunities, pricing negotiation, supply timeline; **Huawei access ~70%**).
- **接觸史（節錄）：** 2025/11 攜各歐洲子網 CEO 訪問深圳總部；2025/10 攜其他集團高層客戶訪問深圳總部；2025/9 巴黎發布會與榮涛總交流；2025/6 與曾黎總交流確定回復 XG 項目合作；2025/3 巴展隨 Dennis 參加座談會議；2024/10、2024/6 訪問深圳總部；2024/2 隨 Dennis 參加與何總交流。
- **Ranking (§4):** Top-3 decision-maker **#2** for H3G.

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
