// 12 Week Year scorecard. One source for Home, Weekly and Daily.
// Usage: await dv.view("00 System/Scripts/scorecard", { show: [...], week: "2026-W47" })
// Panels: header, nav, rate, goals, week, doing, locks, unclassified, hotkeys
// (rate also draws the 12-week grid when "boxes" is in the show list)
//
// KPI rules (revised 2026-11-23):
// 1. Only sprint tasks count: task.parent -> Project whose parent is the active Plan (or the Plan itself).
// 2. The denominator is the tasks committed when the week is locked (task.committed_weeks holds the week id;
//    plan.locked_weeks lists the locked week ids). A week is locked once, on any day of that week, from Home.
//    Sprint tasks finished without being committed are shown as "extra", never scored.
// 3. All or nothing: a task scores only when status is done and completedDate falls in that week.
// 4. An unfinished task scores 0 for its week and comes back as a "carried over" candidate the next week.
// 5. Equal weight. A period score is the mean of its finished weeks' rates. Target: plan.target_rate.
// 6. A sprint week that ended without being locked scores 0 (a skipped week is a zero, not a gap).
//    A week in plan.off_weeks is excluded from the mean and shown as off.
// 7. Week N = floor((monday of the week - sprint start) / 7) + 1. Only weeks 1 to 12 are scored.
//    The sprint start is the Monday of the week containing sprint_start.
// 8. With several active Plans: the one containing today, else the earliest future one, else the latest ended.
// 9. At most 2 off weeks per sprint.
//
// Home's week panel is the single entry for a sprint week; its state comes from sprintState():
// none, before, notStarted, locked, off, ended.

// <pure> No dv / app in here: the Node test loads this block as is.
const DAY = 864e5;
const OFF_MAX = 2;
const toMs = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const toIso = ms => new Date(ms).toISOString().slice(0, 10);
const addDays = (iso, n) => toIso(toMs(iso) + n * DAY);
const mondayOf = iso => addDays(iso, -((new Date(toMs(iso)).getUTCDay() + 6) % 7));
const isoWeek = iso => {
  const thu = addDays(mondayOf(iso), 3), y = thu.slice(0, 4);
  return `${y}-W${String(Math.floor((toMs(thu) - toMs(`${y}-01-01`)) / DAY / 7) + 1).padStart(2, "0")}`;
};
const weekNumber = (start, iso) => Math.floor((toMs(mondayOf(iso)) - toMs(start)) / DAY / 7) + 1;
const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const asList = arr => (arr == null ? [] : [].concat(arr)).map(String);
const addUnique = (arr, v) => { const a = asList(arr); return a.includes(v) ? a : [...a, v]; };
const removeValue = (arr, v) => asList(arr).filter(x => x !== v);
const pct = r => (r == null ? "—" : Math.round(r * 100) + "%");
// plans = [{ start (a Monday), end }]. Returns one of them or null.
const pickPlan = (plans, today) => {
  const byStart = [...plans].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  const current = byStart.filter(p => p.start <= today && today <= p.end && weekNumber(p.start, today) <= 12);
  return current.pop() ?? byStart.find(p => p.start > today) ?? byStart.pop() ?? null;
};
// p = null or { start, end, locked: [weekId], off: [weekId] }, all dates as YYYY-MM-DD.
const sprintState = (today, p) => {
  if (!p) return { kind: "none" };
  if (today < p.start) return { kind: "before", days: (toMs(p.start) - toMs(today)) / DAY };
  const n = weekNumber(p.start, today), id = isoWeek(today);
  if (today > p.end || n > 12) return { kind: "ended", n };
  if (p.off.includes(id)) return { kind: "off", n, id };
  if (p.locked.includes(id)) return { kind: "locked", n, id };
  return { kind: "notStarted", n, id };
};
// w = { finished, locked, off, committed, done }. Unlocked and finished scores 0; off or still running scores null.
const weekRate = w => (w.off ? null : !w.locked ? (w.finished ? 0 : null) : w.committed ? w.done / w.committed : null);
const periodRate = ws => mean(ws.filter(w => w.finished).map(weekRate).filter(r => r != null));
// tasks = [{ open, committed: [weekId] }]: open ones only. Carried over = committed in any earlier week; those come first.
const orderCandidates = (tasks, thisWeek) => {
  const c = tasks.filter(t => t.open).map(t => {
    const times = t.committed.filter(w => w < thisWeek).length;
    return { ...t, carried: times > 0, times };
  });
  return [...c.filter(t => t.carried), ...c.filter(t => !t.carried)];
};
const totalHours = minutes => minutes.reduce((a, m) => a + (m || 0), 0) / 60;
const hours = h => h.toFixed(1);
const hoursUp = h => (Math.ceil(h * 10 - 1e-9) / 10).toFixed(1); // never shows a total at or under the limit when it is over
const offControl = used => {
  const left = Math.max(0, OFF_MAX - used);
  return left ? { button: `本週休息 (off week, ${left} of ${OFF_MAX} left)`, line: null } : { button: null, line: `Off weeks used: ${OFF_MAX} of ${OFF_MAX}` };
};
// w = weekRate input plus { plannedMin, doneMin, noDate }.
const lastWeekText = (n, w) => w.off ? `Week ${n}: off`
  : `Last week: ${pct(weekRate(w))} (${w.done} / ${w.committed}) · planned ${hours(w.plannedMin / 60)} h, finished ${hours(w.doneMin / 60)} h`
    + (w.noDate ? ` · ${w.noDate} done, but no completion date: not counted` : "");
// minutes = timeEstimate of each selected task. Returns the reason the lock is blocked, or null.
const lockCheck = (minutes, capacityHours) => {
  if (!minutes.length) return "Nothing selected.";
  if (minutes.some(m => !(m > 0))) return "A selected task has no time estimate.";
  if (!(capacityHours > 0)) return "weekly_capacity_hours is empty on the Plan.";
  if (totalHours(minutes) > capacityHours) return `Selected ${hoursUp(totalHours(minutes))} h is over the ${hours(capacityHours)} h capacity.`;
  return null;
};
const PURE = { addDays, mondayOf, isoWeek, weekNumber, mean, asList, addUnique, removeValue, pct, pickPlan, sprintState, weekRate, periodRate, orderCandidates, totalHours, hours, hoursUp, offControl, lastWeekText, lockCheck };
// </pure>

const PLANS = '"20 North Star/Plans"';
const GOALS = '"20 North Star/Goals"';
const PROJECTS = '"30 Actions & CRM/Projects"';
const TASKS = '"30 Actions & CRM/Tasks"';
const PLAN_KEY = "Alt+P";
const HOTKEYS = [
  ["Alt+T", "新 Task"],
  ["Alt+D", "今日 Daily"],
  ["Alt+W", "本週 Weekly"],
  ["Alt+G", "新 Goal"],
  ["Alt+P", "新 Sprint"],
  ["Alt+M", "Meeting Transcript"],
  ["Alt+N", "新 Note"],
];

const show = input?.show ?? ["header", "rate", "boxes", "goals", "week", "hotkeys"];
const asDate = v => (v && typeof v.diff === "function" ? v : null);
const today = dv.date("today");
const weekId = d => isoWeek(d.toISODate());
const list = v => dv.array(v).array().filter(x => x != null);
const linkPaths = v => list(v).filter(l => l.path).map(l => l.path);
const weekIds = v => list(v).map(x => (asDate(x) ? weekId(x) : String(x)));
const isOpen = t => !["done", "cancelled"].includes(t.status);
const isoOf = v => (v && typeof v.toISODate === "function" ? v.toISODate() : null);

const activePlans = dv.pages(PLANS).where(p => p.type === "plan" && p.status === "active").array();
const candidates = activePlans.filter(p => isoOf(p.sprint_start)).map(p => {
  const start = mondayOf(isoOf(p.sprint_start));
  return { page: p, start, end: isoOf(p.sprint_end) ?? addDays(start, 83) };
});
const chosen = pickPlan(candidates, today.toISODate());
const plan = chosen?.page;
const badPlan = plan ? null : activePlans.find(p => !isoOf(p.sprint_start));
const target = plan?.target_rate ?? 0.85;
const allTasks = dv.pages(TASKS).array();

let sprintTasks = [], weeks = [], wk = [], curIdx = -1, state = { kind: "none" };
if (plan) {
  const scope = new Set(dv.pages(PROJECTS)
    .where(p => linkPaths(p.parent).includes(plan.file.path))
    .map(p => p.file.path).array());
  scope.add(plan.file.path);
  sprintTasks = allTasks.filter(t => linkPaths(t.parent).some(p => scope.has(p)));
  const { start, end } = chosen;
  state = sprintState(today.toISODate(), { start, end, locked: weekIds(plan.locked_weeks), off: weekIds(plan.off_weeks) });
  weeks = Array.from({ length: 12 }, (_, i) => isoWeek(addDays(start, 7 * i)));
  curIdx = weekNumber(start, today.toISODate()) - 1;
}

const committed = id => sprintTasks.filter(t => weekIds(t.committed_weeks).includes(id));
const doneIn = (t, id) => t.status === "done" && asDate(t.completedDate) && weekId(t.completedDate) === id;
const noDate = t => t.status === "done" && !asDate(t.completedDate);
const NO_DATE = "done, but no completion date: not counted";
const extra = id => sprintTasks.filter(t => doneIn(t, id) && !weekIds(t.committed_weeks).includes(id));
if (plan) {
  const locked = weekIds(plan.locked_weeks), off = weekIds(plan.off_weeks);
  wk = weeks.map((id, i) => {
    const c = committed(id);
    return { id, finished: i < curIdx, locked: locked.includes(id), off: off.includes(id), committed: c.length, done: c.filter(t => doneIn(t, id)).length };
  });
}
const rate = id => { const w = wk.find(x => x.id === id); return w ? weekRate(w) : null; };

const thisWeek = weekId(today);
const focusWeek = input?.week ? weekIds(input.week)[0] : thisWeek;

const root = dv.container.createDiv({ cls: "sc" });
root.createEl("style", { text: `
.sc{display:flex;flex-direction:column;gap:36px;margin:24px 0 48px}
.sc .split{display:flex;flex-wrap:wrap;align-items:center;gap:48px}
.sc .sub{font-size:.85em;color:var(--text-muted);margin-bottom:12px}
.sc .card{background:var(--background-secondary);border:1px solid var(--background-modifier-border);border-radius:14px;padding:32px 34px 36px}
.sc .head{color:var(--text-muted);font-size:1.05em}
.sc h4{margin:0 0 28px;font-size:1.3em;font-weight:700;color:var(--text-normal)}
.sc .muted{color:var(--text-muted);font-size:.85em}
.sc .center{display:flex;flex-direction:column;align-items:center;gap:22px}
.sc .seg{display:inline-flex;border:1px solid var(--background-modifier-border);border-radius:8px;overflow:hidden}
.sc .seg button{border:0;border-radius:0;box-shadow:none;background:transparent;padding:4px 16px;cursor:pointer;color:var(--text-muted)}
.sc .seg button.on{background:var(--interactive-accent);color:var(--text-on-accent)}
.sc .boxes{display:grid;grid-template-columns:repeat(12,22px);gap:8px}
.sc .box{width:22px;height:22px;border-radius:5px;border:1px solid var(--background-modifier-border);background:var(--background-primary);box-sizing:border-box}
.sc .box.hit{background:var(--color-green);border-color:var(--color-green)}
.sc .box.miss{background:var(--color-red);border-color:var(--color-red)}
.sc .box.off{background:repeating-linear-gradient(45deg,var(--background-modifier-border) 0 3px,transparent 3px 6px)}
.sc .box.none{background:var(--background-modifier-border)}
.sc .box.cur{outline:2px solid var(--text-normal);outline-offset:2px}
.sc .goal + .goal{margin-top:32px}
.sc .bar{height:14px;border-radius:7px;background:var(--background-modifier-border);overflow:hidden;margin:14px 0 12px}
.sc .bar i{display:block;height:100%;background:var(--interactive-accent)}
.sc .task{display:flex;gap:10px;align-items:baseline;padding:12px 0}
.sc .task + .task{border-top:1px solid var(--background-modifier-border)}
.sc .card button.mod-cta{margin-top:16px}
.sc .nav{display:flex;flex-wrap:wrap;gap:14px}
.sc .nav button{padding:10px 22px;font-size:1.05em;cursor:pointer}
.sc .task .muted{margin-left:auto;text-align:right}
.sc .keys{display:grid;grid-template-columns:auto 1fr;gap:18px 24px;align-items:center}
.sc kbd{font-size:.85em}
` });

const section = (title, parent = root) => {
  const el = parent.createDiv({ cls: "card" });
  if (title) el.createEl("h4", { text: title });
  return el;
};
const noteLink = (el, page) => {
  const a = el.createEl("a", { text: page.file.name, cls: "internal-link", href: page.file.path });
  a.dataset.href = page.file.path;
  a.addEventListener("click", e => { e.preventDefault(); app.workspace.openLinkText(page.file.path, "", e.ctrlKey || e.metaKey); });
  return a;
};
const circle = (r, sub) => {
  const R = 52, C = 2 * Math.PI * R, p = r == null ? 0 : Math.min(r, 1);
  const col = r != null && r >= target ? "var(--color-green)" : "var(--interactive-accent)";
  const a = (target * 360 - 90) * Math.PI / 180;
  const pt = d => `${(70 + d * Math.cos(a)).toFixed(1)}" y${d === R - 9 ? 1 : 2}="${(70 + d * Math.sin(a)).toFixed(1)}`;
  return `<svg viewBox="0 0 140 140" width="150" height="150">
<circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--background-modifier-border)" stroke-width="12"/>
<circle cx="70" cy="70" r="${R}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 70 70)"/>
<line x1="${pt(R - 9)}" x2="${pt(R + 9)}" stroke="var(--text-normal)" stroke-width="2.5"/>
<text x="70" y="70" text-anchor="middle" font-size="26" font-weight="600" fill="var(--text-normal)">${pct(r)}</text>
<text x="70" y="90" text-anchor="middle" font-size="11" fill="var(--text-muted)">${sub}</text>
</svg>`;
};

// One committed task: tick, link, and a plain flag when it is done but cannot be scored.
const checkRow = (el, t, id) => {
  const row = el.createDiv({ cls: "task" });
  row.createSpan({ text: doneIn(t, id) ? "✅" : "⬜" });
  noteLink(row, t);
  if (noDate(t)) row.createSpan({ cls: "muted", text: NO_DATE });
};

// Read-only view of one week: committed tasks with done / total, plus unscored extras.
const report = id => {
  const w = wk.find(x => x.id === id);
  if (!w) { section().createDiv({ cls: "muted", text: "Not a sprint week" }); return; }
  const el = section(`${id} 承諾`);
  if (w.off) { el.createDiv({ cls: "muted", text: "Off week." }); return; }
  const c = committed(id);
  if (!w.locked) el.createDiv({ cls: "muted", text: w.finished ? "Not locked: scores 0." : "Not locked yet." });
  else el.createDiv({ cls: "muted", text: `${w.done} / ${w.committed} done` });
  for (const t of c) checkRow(el, t, id);
  const x = extra(id);
  if (x.length) {
    const ex = section("額外完成（唔計分）");
    for (const t of x) noteLink(ex.createDiv({ cls: "task" }), t);
  }
};

// Week not started: pick candidates, check hours against capacity, lock (or mark the week off).
const startWeek = () => {
  const { n, id } = state;
  const el = section(`Start week ${n} of 12`);
  const write = (path, fn) => app.fileManager.processFrontMatter(app.vault.getAbstractFileByPath(path), fn);
  const offButton = () => {
    const ctl = offControl(weekIds(plan.off_weeks).length);
    if (ctl.line) { el.createDiv({ cls: "muted", text: ctl.line }); return; }
    const off = el.createEl("button", { text: ctl.button });
    off.addEventListener("click", async () => {
      if (!confirm(`Take ${id} off? It will not count towards the score.`)) return;
      off.disabled = true;
      try {
        await write(plan.file.path, fm => { fm.off_weeks = addUnique(fm.off_weeks, id); });
        new Notice(`${id} off`);
      } catch (e) {
        new Notice(`Off week failed: ${e.message}. Press again.`);
        off.disabled = false;
      }
    });
  };
  if (n > 1) {
    const prev = wk[n - 2], pc = committed(prev.id);
    const mins = ts => ts.reduce((a, t) => a + (Number(t.timeEstimate) || 0), 0);
    el.createDiv({ cls: "sub", text: lastWeekText(n - 1, { ...prev, plannedMin: mins(pc), doneMin: mins(pc.filter(t => doneIn(t, prev.id))), noDate: pc.filter(noDate).length }) });
  }
  if (!sprintTasks.length) {
    el.createDiv({ cls: "muted", text: `No sprint tasks yet. Create a Project with parent [[${plan.file.name}]] and tasks under it, then come back.` });
    offButton();
    return;
  }
  const capacity = Number(plan.weekly_capacity_hours) || 0;
  const cands = orderCandidates(
    sprintTasks.map(t => ({ t, open: isOpen(t), committed: weekIds(t.committed_weeks) })),
    id);
  const minutes = t => Number(t.timeEstimate) || null;
  const rows = cands.map(({ t, times }) => {
    const row = el.createDiv({ cls: "task" });
    const box = row.createEl("input", { type: "checkbox" });
    box.checked = times > 0 || weekIds(t.committed_weeks).includes(id); // already holding this week: a lock that half-failed
    noteLink(row, t);
    const m = minutes(t);
    row.createSpan({ cls: "muted", text: [times ? `carried over ×${times}` : "", m ? `${hours(m / 60)} h` : "no estimate"].filter(Boolean).join(" · ") });
    return { t, box };
  });
  if (!rows.length) el.createDiv({ cls: "muted", text: "No open sprint tasks." });
  const total = el.createDiv({ cls: "sub" });
  const reason = el.createDiv({ cls: "muted" });
  const btn = el.createEl("button", { text: "鎖定本週", cls: "mod-cta" });
  const picked = () => rows.filter(r => r.box.checked);
  const update = () => {
    const mins = picked().map(r => minutes(r.t));
    total.setText(`Selected: ${hoursUp(totalHours(mins))} h of ${capacity ? hours(capacity) : "—"} h capacity`);
    const why = lockCheck(mins, capacity);
    reason.setText(why ?? "");
    btn.disabled = !!why;
  };
  rows.forEach(r => r.box.addEventListener("change", update));
  update();
  // Unselected tasks drop this week first, then selected ones take it, the Plan last:
  // a partial failure leaves the week unlocked, and the next lock cleans up.
  btn.addEventListener("click", async () => {
    btn.disabled = true;
    let at = "";
    try {
      const sel = picked().map(r => r.t);
      for (const t of sprintTasks.filter(t => !sel.includes(t) && weekIds(t.committed_weeks).includes(id))) {
        at = t.file.name;
        await write(t.file.path, fm => { fm.committed_weeks = removeValue(fm.committed_weeks, id); });
      }
      for (const t of sel) {
        at = t.file.name;
        await write(t.file.path, fm => { fm.committed_weeks = addUnique(fm.committed_weeks, id); });
      }
      at = plan.file.name;
      await write(plan.file.path, fm => { fm.locked_weeks = addUnique(fm.locked_weeks, id); });
      new Notice(`${id} 已鎖定`);
    } catch (e) {
      new Notice(`Lock failed on ${at}: ${e.message}. ${id} is not locked yet; press lock again.`);
      update();
    }
  });
  offButton();
};

const panels = {
  header() {
    if (!plan) return;
    const el = root.createDiv({ cls: "head" });
    noteLink(el, plan);
    const k = state.kind;
    el.appendText(k === "before" ? " · 未開始" : k === "ended" ? " · 已完結" : ` · Week ${state.n} / 12`);
  },

  rate() {
    const card = section("執行率").createDiv({ cls: "split" });
    const el = card.createDiv({ cls: "center" });
    if (show.includes("boxes")) panels.grid(card.createDiv());
    if (!plan) { el.createDiv({ cls: "muted", text: "未有 active 嘅 Plan。" }); return; }
    const stat = id => { const w = wk.find(x => x.id === id); return w ? `${w.done} / ${w.committed}` : "—"; };
    if (input?.week) { el.createDiv().innerHTML = circle(rate(focusWeek), stat(focusWeek)); return; }
    const block = Math.max(0, Math.min(2, Math.floor(curIdx / 4)));
    const views = {
      week: { label: "週", get: () => [rate(thisWeek), stat(thisWeek)] },
      four: { label: "4 週", get: () => [periodRate(wk.slice(block * 4, block * 4 + 4)), `第 ${block * 4 + 1} 至 ${block * 4 + 4} 週`] },
      twelve: { label: "12 週", get: () => [periodRate(wk), "已過各週平均"] },
    };
    let mode = "week";
    try { mode = localStorage.getItem("scorecard-range") ?? "week"; } catch (e) {}
    if (!views[mode]) mode = "week";
    const seg = el.createDiv({ cls: "seg" });
    const ring = el.createDiv();
    const draw = () => {
      seg.empty();
      for (const [key, v] of Object.entries(views)) {
        const b = seg.createEl("button", { text: v.label, cls: key === mode ? "on" : "" });
        b.addEventListener("click", () => {
          mode = key;
          try { localStorage.setItem("scorecard-range", key); } catch (e) {}
          draw();
        });
      }
      ring.innerHTML = circle(...views[mode].get());
    };
    draw();
  },

  grid(el) {
    if (!plan) return;
    el.createDiv({ cls: "sub", text: "12 週" });
    const grid = el.createDiv({ cls: "boxes" });
    weeks.forEach((id, i) => {
      const r = rate(id);
      const cls = wk[i].off ? "off" : i >= curIdx ? "" : r == null ? "none" : r >= target ? "hit" : "miss";
      const box = grid.createDiv({ cls: `box ${cls} ${i === curIdx ? "cur" : ""}` });
      box.title = `Week ${i + 1} · ${id} · ${wk[i].off ? "off" : i > curIdx ? "未到" : pct(r)}`;
    });
  },

  goals() {
    const el = section("Goals");
    const goals = dv.pages(GOALS).where(g => g.type === "goal" && g.status === "active").sort(g => g.due, "asc").array();
    if (!goals.length) { el.createDiv({ cls: "muted", text: "未有 active 嘅 Goal。" }); return; }
    const plans = dv.pages(PLANS).array();
    for (const g of goals) {
      const ms = plans.filter(p => linkPaths(p.parent).includes(g.file.path))
        .flatMap(p => p.file.tasks.array())
        .filter(t => (t.section?.subpath ?? "").startsWith("Milestones") && t.text.trim());
      const done = ms.filter(t => t.completed).length;
      const row = el.createDiv({ cls: "goal" });
      noteLink(row, g);
      row.createDiv({ cls: "bar" }).createEl("i").style.width = (ms.length ? (done / ms.length) * 100 : 0) + "%";
      const due = asDate(g.due);
      const left = due ? ` · 仲有 ${Math.ceil(due.diff(today, "days").days)} 日` : "";
      row.createDiv({ cls: "muted", text: `${done} / ${ms.length} milestones${left}` });
    }
  },

  week() {
    if (input?.week) { if (plan) report(focusWeek); return; }
    const k = state.kind;
    if (k === "none") {
      section("Sprint").createDiv({ text: `No active sprint. Press ${PLAN_KEY} to start one.` });
    } else if (k === "before") {
      section("Sprint").createDiv({ text: `Sprint starts ${plan.sprint_start.toISODate()} (in ${state.days} days).` });
    } else if (k === "off") {
      section(`Week ${state.n}`).createDiv({ text: `Week ${state.n}: off` });
    } else if (k === "locked") {
      report(state.id);
    } else if (k === "ended") {
      const el = section("Sprint ended");
      el.createDiv({ text: `Final score: ${pct(periodRate(wk))} (target ${pct(target)})` });
      for (const step of [
        "1. Write the retro (Quarterly note)",
        "2. Set this Plan's status to done",
        `3. Press ${PLAN_KEY} to start the next sprint.`,
      ]) el.createDiv({ text: step });
    } else {
      startWeek();
    }
  },

  // Entry points from Home to today's and this week's notes.
  nav() {
    const el = root.createDiv({ cls: "nav" });
    const button = (text, command) => {
      const b = el.createEl("button", { text, cls: "mod-cta" });
      b.addEventListener("click", () => app.commands.executeCommandById(command));
    };
    button("今日 Daily", "daily-notes");
    button("本週 Weekly", "templater-obsidian:create-00 System/Templates/Weekly Template.md");
  },

  // Daily note: tasks in "doing". On the note's own day the list is live and every task seen in
  // "doing" is recorded in the note's `doing` frontmatter; on later days the record is shown as it was.
  doing() {
    const note = dv.current();
    const day = asDate(input?.day) ?? today;
    const live = +day.startOf("day") === +today.startOf("day");
    const recorded = linkPaths(note.doing);
    const now = allTasks.filter(t => t.status === "doing").map(t => t.file.path);
    const paths = live ? [...new Set([...recorded, ...now])] : recorded;
    const el = section("Doing");
    if (!paths.length) el.createDiv({ cls: "muted", text: live ? "而家冇 doing 嘅 task。" : "嗰日冇紀錄。" });
    for (const path of paths) {
      const t = dv.page(path);
      if (!t) continue;
      const row = el.createDiv({ cls: "task" });
      noteLink(row, t);
      const parent = list(t.parent).find(l => l.path);
      const state = t.status === "doing" ? "" : ` · 而家 ${t.status}`;
      row.createSpan({ cls: "muted", text: `${parent ? parent.fileName() : ""}${state}` });
    }
    if (live && paths.some(p => !recorded.includes(p))) {
      const file = app.vault.getAbstractFileByPath(note.file.path);
      const links = paths.map(p => `[[${p.split("/").pop().replace(/\.md$/, "")}]]`);
      app.fileManager.processFrontMatter(file, fm => { fm.doing = links; });
    }
  },

  // Every week of the sprint up to now: its state and what was committed.
  locks() {
    if (!plan) return;
    const el = section("每週鎖定紀錄");
    weeks.forEach((id, i) => {
      if (i > curIdx) return;
      const c = committed(id), w = wk[i];
      const block = el.createDiv({ cls: "goal" });
      block.createEl("strong", { text: `Week ${i + 1} · ${id}` });
      block.createDiv({
        cls: "muted",
        text: w.off ? "Off week" : w.locked ? `已鎖定 · ${w.done} / ${w.committed} · ${pct(rate(id))}` : w.finished ? "未鎖定 · 0%" : "未鎖定",
      });
      for (const t of c) checkRow(block, t, id);
    });
  },

  unclassified() {
    const el = section("Inbox Task");
    const loose = allTasks.filter(t => isOpen(t) && !linkPaths(t.parent).length);
    if (!loose.length) el.createDiv({ cls: "muted", text: "冇未分類嘅 task。" });
    for (const t of loose) noteLink(el.createDiv({ cls: "task" }), t);
  },

  hotkeys() {
    const el = section("熱鍵").createDiv({ cls: "keys" });
    for (const [key, what] of HOTKEYS) {
      el.createEl("kbd", { text: key });
      el.createSpan({ text: what });
    }
  },
};

if (badPlan) root.createDiv({ cls: "muted", text: `Plan ${badPlan.file.name}: sprint_start is not a valid date` });
else for (const name of show) panels[name]?.();
