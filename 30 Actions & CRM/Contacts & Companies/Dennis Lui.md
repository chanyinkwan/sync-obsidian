---
type: contact
relation: customer
category: customer
name: Dennis Lui
employee_id:
aka: 吕博闻
org: Hutchison(和記電訊)
role: 和記電訊 head(一號/最大客戶)
location: Hong Kong
languages: English
email:
relationship: 1
status: active
last_contact:
tags:
  - contact
---
# Dennis Lui（吕博闻）

## At a glance
- **Role:** 我們接觸得到的**最頂層**和記客戶 —— base 香港，實際掌管整個通信／網絡業務，「整個通信基本上都是他」，是我司電信業務最關鍵的高層客戶。業務上向 **Frank**（Frank John Sixt，集團聯席董事總經理兼集團財務董事）與 **Canning Fok**（[[Canning Fok 霍建寧|Canning Fok]]，集團副主席）匯報——這是 H3G 內部匯報線，接觸不到。
- **What they care about / their stake:** 集團層面的供應商方向判斷；歐洲業務決策支撐者、亞洲業務決策者；（終端）可直接向董事會匯報，有很強決策建議權。
- **How to work with them:** 華為側對接／上報：**何剛（[[He Gang 00866077 (Kevin)|Kevin]]）是歷年長期面對面接觸最多的人**（長期關係維繫者）；**[[Zeng Li 00798010|曾黎]] 或 [[Rong Tao 00948258 (Tony)|榮濤]]** 則是內部審核／上報權限的角色——兩者研判為並存分工，非互斥，仍待程哥口頭確認。程哥 [[Ding Cheng 00611102 (程哥or 丁程)]] 6/24 見過他，三個 follow-up（見 [[Dominique]]）。

## Background
Key Hutchison-side customer contact. Sits in the L5 客戶/渠道 layer of [[SCQA O2 - Org-to-Customer Relationship Map]] under Hutchison 客戶.

**在和記年資：** 1986 年加入和記傳訊有限公司，1993 年任董事總經理；2004–2010 和電國際執行董事及行政總裁；2009/03 起和記電信香港控股副主席；2010 年起兼任和記電信集團董事、和記亞洲電訊行政總裁；2018/08 起和記香港電訊聯席副主席；2024/12/11 增任和記香港電訊執行副主席。**至今近 40 年，幾乎整個職涯都在和記集團體系內，無「和記前」資歷可考。**

**對華為態度：** 長期高度支持——多次在關鍵項目中力挺華為：2025/11 香港 26–29 年 4 年 bundle 議標關閉（綁定無線／核心網／MS／CS 獨家）；2025 H1 香港無線／核心網／MS／CS 議標關閉；奧地利 IPCORE 議標關閉；2025 兰卡無線首都搬遷；2024 印尼 IOH 無線突破首都，IPCORE 突破思科封閉格局；2024 香港無線／核心網議標；2024 兰卡無線／MS 突破；2023 Q3 印尼核心網獨家議標。並在敏感國家支持華為長期存在。

**近年逐次會晤（節錄）：** 25/9、25/6、25/3（巴展）、25/2、25/1、24/9、24/5、24/4（訪深圳總部）、24/2（巴展）等，對接華為方多為胡總、汪涛、陳浩、何剛、李鹏、李杰、彭博。

2026-07-10 [[Ziyi Zhang 84434577|Ziyi]] 交接培訓補充:程哥會前初見 Dennis,他對華為手機**生態替代方案**(不能裝 Google Play 的解決方案)評價「聽起來還不錯」,要求拿給歐洲團隊試用 —— 觸發了那單緊急樣機需求(最終以 Mate X7 頂上;Pura 90 等 7/14 發布會後再發)。客戶鏈:Canning Fok → **Dennis Lui** → [[Joe Parker]] → [[Francesco Zampini]] → [[Marlene Fantini]] → [[Mark Williams (Bristish)]] / [[Agostino Ruberto]]。

## Strategic account intel (Relationship Map · 15-7-2026 + MWC接待策劃報告 · 2026-07-22)
> Source: [[Huawei_Strategic_Key_Account_Relationship_Mapping_v1 (15-7-2026)]] (§1.4 / §2.3.4 / §4)；《2026年3月和記集團客戶MWC接待策劃報告 V9》（華為機密，申請人丁程／審核人曾黎）——目前四人中來源最紮實的一位。
- **Position:** Executive Deputy Chairman, Hutchison Telecommunications HK Holdings · Group Managing Director, Hutchison Asia Telecommunications Ltd（涵蓋越南／斯里蘭卡／印尼）· Director, CK Hutchison Group Telecom Holdings Ltd.
- **Influence level:** Very High. · **Huawei relationship status:** Medium（策略地圖標註；與上方「長期高度支持」的具體戰績相比，此標籤可能偏保守，值得在會上一併提出）. · **Huawei sponsor:** [[He Gang 00866077 (Kevin)]]（見上方 How to work with them 的並存分工說明）.
- **Governance forum:** chairs the **Executive Committee** (2–3/year; scope: FWA market performance, innovative products, future device-collaboration alignment, range opportunities; **Huawei access ~50%**).
- **Ranking (§4):** Top-3 decision-maker **#1** for H3G.
- **年紀／生日：** 待補——不在已知生日名單內，需向 Ziyi／Selina 或 Companies House 確認。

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
