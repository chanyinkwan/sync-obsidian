---
type: contact
relation:   # colleague | customer | recruiter | hiring-team | network
org: "[[Company]]"
role:
tags:
  - contact
---
# {Name}

上次聯絡：`$= (() => { const me = dv.current().file.link; const t = dv.pages('"30 Actions & CRM/Periodic" or "30 Actions & CRM/Meetings"').where(p => p.file.outlinks.some(l => l.path === me.path)).map(p => { const d = p.date ?? p.file.day; const x = d && d.toMillis ? d : (d ? dv.date(String(d)) : null); return x && x.isValid ? x.toMillis() : null; }).filter(v => v !== null); return t.length ? dv.date(Math.max(...t)).toFormat("yyyy-MM-dd") : "—"; })()`

## Remarks


## 聯絡紀錄
```dataview
LIST
FROM "30 Actions & CRM/Periodic" OR "30 Actions & CRM/Meetings"
WHERE contains(file.outlinks, this.file.link) AND file.name != this.file.name
SORT file.mtime DESC
```
