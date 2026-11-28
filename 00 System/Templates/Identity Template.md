---
type: identity
status: active        # active / retired
tags:
  - identity
---
# {Identity, e.g. UK AI Solutions Architect}

## Who this is
One sentence: the role I am becoming or holding.

## Principles
- 

## Evidence I already have
- 

## Goals under this identity (auto)
```dataview
TABLE WITHOUT ID file.link AS "Goal", status AS "Status", due AS "Due"
FROM "20 North Star/Goals"
WHERE contains(parent, this.file.link)
SORT due ASC
```
