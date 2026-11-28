---
status: done
priority: high
scheduled: 2026-11-02
due: 2026-11-02
parent:
  - "[[Amazon GTM Management]]"
timeEstimate: 600
dateCreated: 2026-10-28T17:30:00.000+00:00
dateModified: 2026-11-17T16:58:25.676+00:00
tags:
  - task
eisenhower: q1
assigned_by: 碧斐
source: "[[28-10-2026 Amazon 2B 定價模型、PSI 與 SMR 對齊 with 碧斐 - Transcript]]"
stakeholders:
  - 碧斐
  - 丁程
  - Ziyi
completedDate: 2026-11-17
---

## Ask as received
碧斐 28/10 會議五個要求，Monday 2/11 同 丁程、碧斐 walkthrough：
1. 每個產品、Amazon、量同價要配對
2. 2026 全年實際 SO 對應 2026 價
3. 2027 量同價分開列，加價嘅產品要減量-
4. 量加權平均價 − RP = 臨時激勵 → 渠道返點 → NIC
5. 物流同商務因子明確延後

## Output
- `AMZ\Amazon GTM Management\2027 BP\AMZ MBB量价模拟 2027 V2.xlsx`（交付版，無圖表）
  - `27 predict SO`：2027 月度量，合計 73.4K（不含日落）
  - 10 張產品 sheet：V1 價格體系表 + V2 一月建議價格表（Run / Promo / 大促 三檔，銷毛、銷量分佈、加權銷毛）
  - `iPrice粘贴块 v2`：7 個 V2 產品嘅 iPrice 貼入塊（生命週期 + 臨時激勵 + 4 國拆分）
- `AMZ MBB量价模拟 2027 V1.xlsx`：工作版（Overview 方法說明、by月SO模拟、iPrice粘贴块）
- iPrice export：`2027 BP\Sales Data\iPrice Sales Margin\`

## Method（一句話）
2027 月量 ＝ 2026 同月 × 價格因子（冇加價 1、加價 0.8）。11、12 月用 2026 年 10 月 × 2025 全組合季節比例。H173（2026 年 7 月新品）用 7–10 月平均 × 2025 全組合季節比例。E5783 / E5785 日落留空另計。銷毛三檔 ＝ iPrice 月度銷毛按 R/P/B 月份分組、量加權。

## Things to fix
| Who | What | Done? | Date |
| --- | --- | --- | --- |
| Kess | 27 predict SO 公式 + 因子 | done | 1/11 |
| Kess | V1 價格 iPrice 跑數、產品表填銷毛 | done | 1/11 |
| Kess | V2 交付版格式統一、H173 隱藏欄修復 | done | 2/11 |
| Kess | Monday walkthrough | done | 2/11 |
| Kess | V2 建議價：差價 >5%、銷毛 >23% 檢查 | done | 2/11 |
| Kess | V2 iPrice 重跑：H173、E6888、B636、B530、E5586、B320 填表 | done | 2/11 |
| Kess | H153 V2 iPrice export（只 1–6 月）+ 填表 | todo |  |
| Kess | H173（→199.99）同 B636（→109.99）V2 加價，因子 1 定 0.8 要決定 | todo |  |
| Kess | E5783 / E5785 日落量另計 | todo | 低優先 |
| Amazon | PD1 月份確認（7 月定 6 月） | todo |  |
| 德華 | 定價匯率 1.1576 定 1.1195 | todo |  |
| 碧斐 | iPrice 窗口起點（2027-01 定 2026-12） | todo |  |

## Open risk
- Rule 2 銷毛門檻（平銷 >33%、Promo >30%、大促 >26%）V1 價只有 H165 全過；V2 價後 E6888 同 E5586 大促檔仍低過 23%。
- H173 係 2027 第二大 SKU，但基準只有 4 個月真數。

## Next move
1. iPrice 重貼 H153（`iPrice粘贴块 v2` 第 22–29 行），export 後填表
2. 決定 H173 / B636 因子，改 `27 predict SO` P36、P43、P50
3. 兩樣做完改 status → done


then talk about the work what i am currently working on: these are arranged in priority:
1. 2027 BP w/ [[Amazon 2027 BP 2B 量價表 (27 predict SO + 價格體系)]]  [[2027 BP 請教 (SCQA)__raw__20261104-153429]]
2. stacked long time, in and out record for sample management, what's stuck: 