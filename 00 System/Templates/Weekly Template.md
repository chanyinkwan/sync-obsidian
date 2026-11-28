<%*
const week = tp.date.now("GGGG-[W]WW");
const path = `30 Actions & CRM/Periodic/Weekly/${week}`;
const existing = app.vault.getAbstractFileByPath(`${path}.md`);
const self = tp.config.target_file;
if (existing && existing !== self) {
  await app.workspace.getLeaf(false).openFile(existing);
  setTimeout(() => app.vault.trash(self, true), 500);
  return;
}
// Same rule as scorecard.js: the active Plan containing today, else the earliest future one, else the latest ended.
const todayIso = window.moment().format("YYYY-MM-DD");
const asMoment = v => window.moment(String(v ?? "").slice(0, 10), "YYYY-MM-DD", true);
const plans = app.vault.getMarkdownFiles()
  .filter(f => f.path.startsWith("20 North Star/Plans/"))
  .map(f => {
    const fm = app.metadataCache.getFileCache(f)?.frontmatter;
    const s = asMoment(fm?.sprint_start);
    if (fm?.status !== "active" || !s.isValid()) return null;
    const start = s.clone().isoWeekday(1);
    const e = asMoment(fm.sprint_end);
    return { f, start: start.format("YYYY-MM-DD"), end: (e.isValid() ? e : start.clone().add(83, "days")).format("YYYY-MM-DD") };
  })
  .filter(Boolean)
  .sort((a, b) => (a.start < b.start ? -1 : 1));
const plan = (plans.filter(p => p.start <= todayIso && todayIso <= p.end).pop() ?? plans.find(p => p.start > todayIso) ?? plans.pop())?.f;
const parent = plan ? `"[[${plan.basename}]]"` : "";
-%>
---
type: weekly
week: <% week %>
parent: <% parent %>
tags:
  - weekly
---
# <% week %>

```dataviewjs
await dv.view("00 System/Scripts/scorecard", { week: dv.current().week, show: ["rate", "week", "unclassified"] });
```

## Reflection
<% tp.file.cursor() %>
<%* await tp.file.move(`/${path}`); -%>
