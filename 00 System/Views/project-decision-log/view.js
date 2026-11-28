// Read-only view of the shared active log and any manually verified Sprint archives.
const active = "00 System/Agent Context/Decision Log.md";
const archiveFolder = "00 System/Agent Context/Decision Log Archive";
const current = dv.current()?.file;
const project = input?.project ?? current?.name;
const projectPath = current?.path?.replace(/\.md$/, "");
const archives = dv.pages(`"${archiveFolder}"`).file.path.array();
const paths = [active, ...archives.filter(path => path.endsWith(".md")).sort()];
const rows = [];
const seen = new Set();
for (const path of paths) {
    const text = await dv.io.load(path);
    if (text == null) {
        if (path === active) dv.paragraph("Decision Log is unavailable.");
        continue;
    }
    for (const line of text.split(/\r?\n/)) {
        const fields = line.replace(/^- /, "").split(/\s+\|\s*/);
        if (fields.length < 6 || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(fields[0]) ||
            !["DECISION", "FACT", "OUTPUT", "NEXT"].includes(fields[3])) continue;
        const target = fields[1].replace(/^\[\[|\]\]$/g, "").split(/\\?\|/)[0].replace(/\.md$/, "");
        if (!project || (target !== project && target !== projectPath)) continue;
        const key = fields.join(" | ");
        if (seen.has(key)) continue;
        seen.add(key);
        rows.push([fields[0], fields[2], fields[3], fields[4], fields.slice(5).join(" | ")]);
    }
}
rows.sort((a, b) => b[0].localeCompare(a[0]));
if (rows.length) dv.table(["When", "Agent", "Type", "Entry", "Source / reason"], rows);
else dv.paragraph("No Decision Log entries for this project.");
