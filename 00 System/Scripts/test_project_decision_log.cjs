const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const root = path.resolve(__dirname, '../..');
const source = fs.readFileSync(path.join(root, '00 System/Views/project-decision-log/view.js'), 'utf8');
const activePath = '00 System/Agent Context/Decision Log.md';
async function render(project, files, archives = []) {
    const result = { rows: [], messages: [] };
    const dv = {
        current: () => ({file:{name:project,path:`30 Actions & CRM/Projects/${project}.md`}}),
        pages: () => ({file:{path:{array:()=>archives}}}),
        io: {load:async name=>files[name]},
        table: (headers, rows)=>{result.rows=rows;},
        paragraph: message=>result.messages.push(message)
    };
    await vm.runInNewContext(`(async()=>{${source}\n})()`, {dv, input: undefined});
    return result;
}
const row = (project, content='Fixture.', date='2026-11-18 12:00') => `- ${date} | ${project} | Claude | FACT | ${content} | fixture`;
test('filters existing linked, plain and full-path projects; preserves wikilinks in content', async()=>{
    const result=await render('Amazon GTM Management', {[activePath]:[
        row('[[Amazon GTM Management]]', 'See [[Task|alias]].'),
        row('Amazon GTM Management', 'Plain entry.'),
        row('[[30 Actions & CRM/Projects/Amazon GTM Management]]', 'Path entry.'),
        row('Vault', 'Not Amazon.'),row('General'),row('[[Other project]]')
    ].join('\n')});
    assert.equal(result.rows.length,3);
    assert.ok(result.rows.some(row=>row[3]==='See [[Task|alias]].'));
});
test('unmatched project renders a clear empty state', async()=>{
    const result=await render('Unmatched project', {[activePath]:row('[[Amazon GTM Management]]')});
    assert.equal(result.rows.length,0);
    assert.ok(result.messages.includes('No Decision Log entries for this project.'));
});
test('reads Sprint archives and hides exact duplicates without collapsing later corrections', async()=>{
    const archive='00 System/Agent Context/Decision Log Archive/Sprint fixture.md';
    const old=row('[[Amazon GTM Management]]','Old fact.','2026-11-17 12:00');
    const correction=row('[[Amazon GTM Management]]','Corrected fact.');
    const result=await render('Amazon GTM Management', {[activePath]:`${old}\n${correction}`,[archive]:old}, [archive]);
    assert.equal(result.rows.length,2);
    assert.equal(result.rows[0][3],'Corrected fact.');
});
test('actual existing log format renders all matching Amazon entries read-only', async()=>{
    const text=fs.readFileSync(path.join(root,activePath),'utf8');
    const expected=text.split(/\r?\n/).filter(line=>/^- \d{4}-\d{2}-\d{2} \d{2}:\d{2} \| \[\[Amazon GTM Management\]\] \|/.test(line));
    assert.ok(expected.length>0);
    const result=await render('Amazon GTM Management',{[activePath]:text});
    assert.equal(result.rows.length,new Set(expected).size);
});
test('missing active log is reported', async()=>{
    const result=await render('Amazon GTM Management',{});
    assert.ok(result.messages.includes('Decision Log is unavailable.'));
});
test('both requested project notes invoke the same shared view',()=>{
    for (const name of ['00 System/Templates/Project Template.md','30 Actions & CRM/Projects/Amazon GTM Management.md']) {
        const text=fs.readFileSync(path.join(root,name),'utf8');
        assert.equal(text.split('await dv.view("00 System/Views/project-decision-log");').length-1,1);
    }
});
