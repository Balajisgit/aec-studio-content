---
title: The Library plan: found by the drawing's words, placed without guessing, nothing dropped or swapped (for the platform)
audience: platform
order: 4
about: How the Library is reorganised after the freestyle checks: audit, names and labels, variants and presets, placement rules, the gaps filled, room sets, the misses loop and retiring look-alikes.
---
# The Library plan

From the freestyle checks (session 60; see *Drawing to model*). **Goal:** every item in a drawing is found by its own words, placed right without guessing, and nothing is quietly dropped or swapped.

| Phase | What | Changes | Request | Done when |
|---|---|---|---|---|
| **L1 Audit** (no changes) | All Objects listed by kind. Look-alikes marked (two single doors, several partitions, floors). Misses from the traces gathered (double door, ventilator, console, bedside table, dresser, lamp, post, gate). Size limits compared with real-world sizes | A report | R228 | One audit sheet: keep, merge into variants, retire, widen limits |
| **L2 Names and labels** | Each Object carries the labels drawings use (D, MD, PD, W, V, LW, FR, MG) and its other names (pooja/puja, ventilator/louvre, sit-out, loft); `library_find` searches them | Content, plus a small search change in the app | R228 | Every item in the replayed drawings comes back "all words" |
| **L3 Variants and presets** | One door Object (single, double, sliding, French, glass); one window Object (casement, sliding, louvre/ventilator, fixed); bed presets (single, double, queen, king); standard door widths; real-world size ranges | Content | R227, R228 | No size pulled back on the replayed drawings |
| **L4 Placement rules** | Each Object says how it stands: back to a wall, which way it faces, clearance, a door's hinge side, whether it can be mirrored; trace-plan follows them | Content, plus the kernel's mirror (R224) | R228, R224 | Furniture and doors placed with no rotation given in the plan file |
| **L5 Fill the gaps** | The usual Indian house: double door, ventilator, sliding door, French window, grill, console, bedside table, dresser, lamp, pooja unit, loft, portico post, gate, compound wall, sump, overhead tank | Content | R227 | Nothing on the replayed drawings is left unplaced |
| **L6 Room sets** | Toilet, master bedroom, kitchen L-run, living, home theatre, pooja: each placed by one line of the plan file | Content | R228 | The plan file of freestyle check new 4 is about a third shorter |
| **L7 Misses loop** | Every "none" from `library_find` is kept with a count, the commonest filled first; a project-only Object used again is offered for the Library | App | R229 | The Library's to-do list fills itself from use |
| **L8 Retire look-alikes** | Once the variants exist, the old look-alikes are marked retired and projects move over with `swap_object` | Content | R228 | One Object per thing |

## Rules for the Library from here on

- Add a variant before adding a new Object.
- Every Object carries labels, other names, real-world ranges and placement rules.
- Every Library change is tried with `library_find` on the replayed drawings' item lists.

## How it connects to the firm knowledge plan

- L2 to L4 (names, variants, placement rules) feed F5 there: the script follows them.
- F7 there (the replayed drawings) measures both plans.
