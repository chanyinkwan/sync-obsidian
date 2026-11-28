<%*
const type = await tp.system.suggester(
  ["how-to", "lesson", "moc", "concept", "reference", "product-spec", "saa-note"],
  ["how-to", "lesson", "moc", "concept", "reference", "product-spec", "saa-note"],
  false, "Note type?");
if (!type) { new Notice("Cancelled"); return; }
-%>
---
type: <% type %>
source:
date: <% tp.date.now("YYYY-MM-DD") %>
status: draft
tags:
  - <% type %>
---
# <% tp.file.title %>

## Summary
<% tp.file.cursor() %>

## Details


## Source / links
- 
