<%*
const clean = v => (v ?? "").replace(/[\/:*?"<>|#^\[\]]/g, " ").trim();
const self = tp.config.target_file;
const bail = msg => { new Notice(msg); setTimeout(() => app.vault.trash(self, true), 500); };
const taken = n => !!app.vault.getAbstractFileByPath(`20 North Star/Plans/${n}.md`);
let next = 1;
while (taken(`Sprint ${next}`)) next++;
const name = clean(await tp.system.prompt("Sprint name", `Sprint ${next}`));
if (!name) return bail("Sprint name is empty. Nothing created.");
if (taken(name)) return bail(`${name} already exists. Nothing created.`);
const goals = app.vault.getMarkdownFiles()
  .filter(f => f.path.startsWith("20 North Star/Goals/") && app.metadataCache.getFileCache(f)?.frontmatter?.status === "active")
  .map(f => f.basename);
const goal = goals.length ? await tp.system.suggester(goals, goals, false, "Parent Goal") : "";
if (goal == null) return bail("No Goal chosen. Nothing created.");
const cap = Number(((await tp.system.prompt("Weekly capacity hours", "")) ?? "").trim());
if (!(cap > 0)) return bail("Capacity must be a positive number. Nothing created.");
const now = window.moment();
const monday = now.isoWeekday() === 1 ? now : now.clone().add(8 - now.isoWeekday(), "days");
const start = ((await tp.system.prompt("Start date (a Monday)", monday.format("YYYY-MM-DD"))) ?? "").trim();
const startM = window.moment(start, "YYYY-MM-DD", true);
if (!startM.isValid() || startM.isoWeekday() !== 1) return bail("Start date must be a Monday in YYYY-MM-DD. Nothing created.");
const end = startM.clone().add(83, "days").format("YYYY-MM-DD");
-%>
---
type: plan
parent: <% goal ? `"[[${goal}]]"` : "" %>
status: active        # active / done
sprint_start: <% start %>
sprint_end: <% end %>
weekly_capacity_hours: <% cap %>
locked_weeks: []
off_weeks: []
target_rate: 0.85
tags:
  - plan
---
# <% name %>

## 12-week outcome
One sentence. What is true on the last day that is not true today.

## Milestones (3 at most)
Tick a box when the milestone is done. Each tick moves the Goal bar on Home.
- [ ] 
- [ ] 
- [ ] 

## Weekly rhythm
- Start the week on Home: pick tasks, check hours, lock.
- During the week: Daily holds the Doing list; Home shows the score.
- The week closes itself on Sunday night: unfinished tasks score 0 and come back as candidates.

## Weekly locks (auto)
```dataviewjs
await dv.view("00 System/Scripts/scorecard", { show: ["locks"] });
```

## Sprint projects (auto)
```dataview
TABLE WITHOUT ID file.link AS "Project", status AS "Status", due AS "Due"
FROM "30 Actions & CRM/Projects"
WHERE contains(parent, this.file.link)
SORT due ASC
```
<%* await tp.file.move(`/20 North Star/Plans/${name}`); -%>
