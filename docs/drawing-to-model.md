---
title: Drawing to model: the tracing method, how to fix what goes wrong, and how the Library should be organised (for the platform)
audience: platform
order: 3
about: How a drawn floor plan becomes a model fast and exactly (plan file, Library lookup, script), what was learned on four test houses, the methods for fixing speed, accuracy and Library placement, and how organising the Library helps all three.
---
# Drawing to model: the tracing method, how to fix what goes wrong, and how the Library should be organised

For BuilderPluss's own people and for Claude or Innowa doing the work. It records what was learned in session 60 (December 2026) on the freestyle checks:
- how a drawn plan (an image or a PDF) becomes a model in about five minutes;
- the methods for fixing what goes wrong, sorted by the goal each serves.

Owner's words that set the direction:
- "Trace the lines, form spaces as it is, place the doors and windows, walls as same."
- "Let claude trace it."
- "Let's go 2 ND way" (a plan file by Claude, a script converts it).

## 1. The method: plan file, Library lookup, script

1. **Read the drawing.** Claude or Innowa reads the dimension lines, the walls, the openings and their labels (D, D1, MD, PD, W, W1, V, LW, O, MG), the rooms with their sizes, and the furniture.
2. **Look up every item at once.** `library_find` takes up to 80 names and gives each its best Library items, and whether all, some or none of its words matched. Do this while writing the plan file.
3. **Write the plan file.** This is a short JSON file, about 6 KB for a two-storey house. It is in drawing terms, not model terms:

   | Part | What it holds |
   |---|---|
   | `objects` | Short names for the Library ids used; a missing item is given whole as a project-only item |
   | `uses` | The room uses, when the project has no typology |
   | `sizes`, `thickness` | How room sizes are measured (clear or centre) and each wall's thickness, so written sizes can be checked |
   | `levels[]` | `id`, `name`, `elevation`, `height`, and the `floor` and `slab` items |
   | `walls` | Runs of points, each with the item on it, or none for a bare line (an opening with nothing in it) |
   | `openings` | A point on the wall, a width, the item and its settings; for a door, `opensInto` (the room it swings into) and, when shown, `hingeAt` |
   | `spaces` | A name, a use, a point inside and the `size` written on the drawing; `void: true` for a shaft or a stair well |
   | `items` | An item at a point. Furniture that stands against a wall needs no rotation. A stair is given by its `start`, the way `up` and its `turn`. `mirror: true` flips an item |
   | `sets` | A room set (Toilet set, Master bedroom, Dining for 6…) placed by one line: its origin, rotation and mirror |
   | `counts`, `dims` | What was counted on the drawing (doors, windows, items) and the dimensions written on it, for the script to check itself against |

   The full format, with the symbol key and how to read a drawing, is the skill `trace-a-drawing`.

4. **Run the script.** `solvers/trace-plan` takes the plan file and does the rest, with no tokens:
   - splits the lines where they meet;
   - puts the walls on and the doors and windows in, each door swinging into its room;
   - names the spaces;
   - lays a floor on every space that is not a void, and a slab under it on the levels above the lowest;
   - stands the items: furniture with its back to the wall it is drawn at, a stair from its first step, a room set as its items;
   - reports what it could not place, counts that differ from the drawing, any written size more than 50 mm off, and any size pulled back to an item's limits.

   It gives one candidate. Run it as a plan with an app step (`script: trace-plan`, `settings.plan`) followed by an owner step with `form: pick-candidate`. A confirm step with `places: draft` places nothing here, because the candidate is never put on the draft.
5. **Check, then place.** Read the script's report until it is clean. Lay the drawing under the plan (`underlay_put`, by the two ends of the overall dimension line), so the owner sees the model over the drawing. Once he picks it, the whole house goes in as one step that can be undone.

**Start the project** with its template and `building: false` (`project_create`): it has the template's uses and rules, and builds nothing by rule, so an open plan stays open.

**After a merge,** call `studio_follow`. The Studio otherwise picks up a merge only at its 10-minute check.

### What was measured

| Check | Method | Time | What it showed |
|---|---|---|---|
| freestyle check new 1 | Villa template with automatic walls | not timed | Stair opening bugs, open plan walled, missing furniture |
| freestyle check new 2 | Edit steps written by hand | 18½ min | About 60 KB of edit steps, plus reading line ids back for every floor and slab |
| freestyle check new 3 | Plan file + trace-plan (same house) | About 2 min in the Studio | Same model as the hand build, 334 operations in about 3 s |
| freestyle check new 4 | Plan file + `library_find` + script (new drawing, with furniture) | 5 min 7 s in all | About 3 min reading and writing, 1½ min in the Studio; 236 operations, none refused |

## 2. Model actions that made it fast

| Fix | Model action | What it replaced | Gain |
|---|---|---|---|
| R219 | `remove_room`, `remove_in` | Removing lines, walls, doors and points one by one | Many steps → 1 |
| R219 | `project_look` with `only` / `room` | Reading a whole floor to find one part | Smaller reads |
| R221 | An `objectRef` naming a Library id is pinned by itself | The full entry sent with `pin_object` in every edit | About 60 KB → a few words per item |
| R221 | Library read once per change of its files | Every search re-reading and re-checking the Library and replaying every project | 230 s timeouts → under 1 s |
| R221 | `library_find` | One search per item | 22 items in one call |
| R220 | trace-plan sets its own point and line ids | Reading the model back for line ids | No round trips |
| R220 | trace-plan splits lines, puts walls and openings, names spaces, adds floors and slabs | Writing every piece by hand | 60 KB → 6 KB |
| R220 | The house placed as one step | Five or more edit steps | One step, one undo |
| R222 | `studio_follow` | Waiting up to 10 minutes after a merge | Immediate |

Already there before, and the best route for small edits:
- `draw_lines` with `as`;
- `put_in` with a point;
- `faces_from_lines` with a point;
- several operations in one step.

## 3. Methods for fixing what goes wrong

Ten methods, each marked with the goal it serves. ✓✓ means it serves that goal strongly.

| # | Method | What it is | Speed | Accuracy | Library placement |
|---|---|---|---|---|---|
| 1 | Richer plan file | The tracer writes more of what the drawing says: door swings, stair direction, sizes, counts | ✓ | ✓✓ | ✓ |
| 2 | Script (no tokens) | trace-plan turns the plan file into the model and works out the hard parts | ✓✓ | ✓ | ✓ |
| 3 | Model actions | New or stronger operations in the model engine | ✓✓ | ✓ | ✓ |
| 4 | Library content | New items and real-world size ranges | — | ✓ | ✓✓ |
| 5 | Studio speed-ups | Caching, lookups in batches, picking up a merge at once | ✓✓ | — | ✓ |
| 6 | Checks (numbers) | Counts and sizes compared with the drawing, with the gaps reported | — | ✓✓ | ✓ |
| 7 | Visual check | The model against the drawing: overlay, pictures, room names in clear space | — | ✓✓ | ✓ |
| 8 | Know-how | A "trace a drawing" skill with the symbol key | ✓ | ✓✓ | ✓ |
| 9 | Tests | Past drawings kept as test cases with expected results | — | ✓✓ (keeps it fixed) | ✓ |
| 10 | Workflow | How the steps run and who approves | ✓✓ | ✓ | — |

Which methods to reach for first:

| Goal | Strongest methods |
|---|---|
| Speed | 2, 3, 5, 10 |
| Accuracy | 1, 6, 7, 8, 9 |
| Library placement | 4, 1 (project-only items in the plan file), 5 (batch lookup) |

**Rule of thumb:** fix a bug where it starts. A wrong swing is missing input (method 1) that the script should turn into settings (method 2). It is not something to correct by hand after placing. Every bug fixed also becomes a test (method 9), so it cannot come back.

## 4. Library organisation

Method 4 has two halves:
- **what** is in the Library: new items and kits;
- **how it is organised:** names, variants, presets, placement rules, sets.

The organisation multiplies the other methods:
- Names make `library_find` sharper.
- Placement rules let the script stand an item right without more detail in the plan file.
- Room sets shorten the plan file.
- The list of misses tells the Library batch what to make first.

| # | Library organisation | What it adds | Speed | Accuracy | Placement |
|---|---|---|---|---|---|
| 1 | **Drawing labels and other names on each item** (D, MD, PD, W, V, LW, FR, MG; pooja/puja, ventilator/louvre, sit-out, loft) | `library_find` matches the drawing's own labels; fewer "some words" guesses | ✓ | ✓✓ | ✓✓ |
| 2 | **One item with variants, not many look-alikes** (one door: single, double, sliding, French; one window: casement, sliding, louvre) | Fewer misses; changing a variant is a setting, not a swap | ✓ | ✓ | ✓✓ |
| 3 | **Standard sizes as presets** (beds: single, double, queen, king; doors 750, 900, 1000, 1200) within real-world ranges | The drawing's size fits without being forced up | — | ✓✓ | ✓ |
| 4 | **Placement rules in the item** (back to a wall, which way it faces, clearance, a door's hinge side, whether it can be mirrored) | The script stands items against the nearest wall, facing the right way, with no guessed rotations | ✓ | ✓✓ | ✓✓ |
| 5 | **Room sets** (toilet: WC, basin, faucet; master bedroom: bed, bedside tables, wardrobe; kitchen L-run; living set; theatre set) | One line in the plan file places a room's whole set, already arranged | ✓✓ | ✓ | ✓✓ |
| 6 | **Regional kits by building kind** (the usual Indian house: openings, pooja unit, loft, sump, overhead tank, compound wall, gate, portico post) | The drawing's whole vocabulary is in the Library before tracing starts | ✓ | ✓ | ✓✓ |
| 7 | **Links between items and room uses** (partly there) | `library_find` ranks by the room an item is in: a counter in the kitchen, a console in the hall | ✓ | ✓ | ✓ |
| 8 | **Plan symbols drawn the way drawings usually draw them** | The model's plan reads like the drawing, so the visual check is quicker | — | ✓ | — |
| 9 | **A list of misses, kept automatically** | Every "none" from a trace goes onto the Library's to-do list, and the commonest gaps are filled first | — | — | ✓✓ |
| 10 | **Stable ids and versions** (there) | Old plan files keep working when items get new versions | ✓ | ✓ | — |

The biggest gains for the least work are drawing labels and other names (1), placement rules (4) and room sets (5). Together they would have caught most of the misses and wrong turns on freestyle check new 4.

## 5. Bugs seen on freestyle check new 4, and the fixes for them

| Bug | Fix | Methods | Where | Size |
|---|---|---|---|---|
| Doors swing the wrong way (main door opens out, toilet doors into the bedroom) | Each door says which room it opens into; the script sets hinge and swing | 1 + 2 | Content: plan file, trace-plan | Small |
| Stair turns the other way | A mirror setting for any item at a point; the stair says where it starts and which way is up | 1 + 2 + 3 | App: model engine; content: script | Medium |
| Items left out (lamps, dresser, rug, console, god-idols shelf, side counter, posts, gate) | Skill with the symbol key; the plan file carries counts; the script lists gaps | 8 + 6 | Content: skill, script | Small |
| Sizes off by up to about 100 mm (read by pixel scale) | The plan file carries the dimension chains and room sizes; the script checks within 50 mm | 1 + 6 | Content: plan file, script | Small |
| Bugs coming back | Both drawings kept as test cases with expected rooms, swings, stair direction and counts | 9 | Content (the app runs them) | Medium |
| Double door, ventilator, console and others missing | One Library batch: double door, ventilator/louvre, sliding door, French window, grill, console, bedside table, dresser, lamp, pooja unit, loft, post, gate, compound wall. A "none" or "some words" match becomes a project-only item or goes on an "unplaced" list, never quietly swapped | 4 + 1 | Content: Library | Large |
| Bed larger than drawn (smallest length 1950) | Real-world size ranges; the script reports any size it pulled back | 4 + 2 | Content: Library, script | Small |
| Room names on walls or under furniture | Names placed in the largest clear area of the room | 7 | App: canvas | Medium |
| Differences seen only after placing | The drawing kept with the project and drawn under the plan at the place step; pictures saved by upload link | 7 + 10 | App: files, runs, picture | Large |

Order to build in:
1. swings and mirror;
2. the skill and the count and size checks;
3. the tests;
4. the Library batch and the size ranges;
5. name placement and the overlay.

## 6. Other bugs still open from the freestyle checks

- A stair's opening in the floor above adds two loose lines, and its outline can form a space that gets walls.
- The opening is not redone when a stair is replaced.
- The template's model defaults can go back and forth within one step.
- Room names sit outside the building or on furniture.
- Edit replies are long.

## 7. What this teaches about our firm knowledge

Claude did best with the raw tools and exact scripts. Firm knowledge helped only where it was exact, fast and optional.

| Area | What we have | What the freestyle checks showed | What it suggests |
|---|---|---|---|
| **Playbooks** | Fixed routes with stages, agents and gates | Not needed to do the work. The useful shape was a plan with one script step and one approval. Their value is the approval, the record and the one undo step, not the how. They are easy to wire wrongly (a confirm instead of a pick placed nothing) | Keep playbooks thin: approvals, record, limits. The how lives in scripts and skills. Catch bad wiring before a run |
| **Scripts** | A few solvers | The real speed-up: trace-plan did in 3 s, exactly, what took Claude 10 minutes of typing | The most valuable firm knowledge is exact work written once as a script. Claude reads and judges; the script builds |
| **Library** | About 80 Objects, versions, checks, catalogue, search | The bottleneck was finding items (slow search), missing everyday items and limits that forced wrong sizes, not the number of Objects | Organisation (section 4) over item count. A miss becomes a project-only item, never a quiet swap |
| **Templates** | Villa and workplace: uses, automatic walls, floors, slabs, parapets | When reproducing a drawing the automatic building got in the way (it walled the open plan and went back and forth). With no template, the uses had to be given by hand | Two parts that can be taken apart: the vocabulary (uses, rules) and the automatic building |
| **Skills** | Stage skills, standards, guides | The tracing know-how lived only in Claude's head; every gap on new 4 came from there | Write know-how as a skill. Know-how that keeps coming back becomes a script rule |
| **Lessons** | Lessons from corrections, a drill | A lesson as text does not stop a bug recurring | A lesson travels: correction → lesson → script rule or Library setting → test case |
| **Standards and checks** | Model and Library checks, replayed briefs | The model check passed while doors swung wrongly and items were missing: nothing compared the model with the drawing | Checks against the source (counts, sizes, swings) and replayed drawings beside replayed briefs |
| **Model actions and tools** | Kernel operations, project tools | Large actions made it fast; one item at a time made it slow | Prefer large actions and batch tools; small ones for touch-ups |
| **Docs** | Platform and firm guides | This work would have been lost without a doc | One short doc per method, like this one |

**The lesson in three lines**
1. Claude reads and judges; scripts build; the owner approves. Each kind of firm knowledge serves one of these.
2. Exact beats elaborate. A script, a well-organised Library item or a test pays off every time; a long playbook or a lesson as prose mostly does not.
3. Knowledge is optional and comes in layers: vocabulary without automatic building, playbooks as approvals without a set route, Library items found by the drawing's own words.

## 8. The plan: fix, retire, promote, add

Each line names its request.

**Fix: what is there but wrong**
| What | How | Request |
|---|---|---|
| Door swings | The plan file says which room a door opens into; trace-plan sets hinge and swing | R223 |
| Stair direction | A mirror setting for any point Object; a stair placed by its start and which way is up | R224 |
| Library size limits | Real-world ranges; trace-plan reports any size pulled back | R227 |
| Room names on walls or furniture | Names in the room's largest clear area | R230 |
| Stair openings above | No loose lines, no space or walls round them, redone when the stair changes | R236 |
| Template going back and forth | The model defaults settle within one step | R237 |
| Plan wiring | plan_propose refuses a candidates step without a pick | R233 |
| Long edit answers | Counts and the ids that matter; full list on request | R238 |

**Retire: stop using as the default (kept as examples, not deleted)**
| What | Why | Instead | Request |
|---|---|---|---|
| Playbooks as the how | The how ages and duplicates scripts; the gates are what count | Thin playbooks: approvals, record, limits | R233 |
| A template's automatic building for tracing | It fights a drawing | Vocabulary only | R232 |
| Lessons that end as text | They do not stop bugs recurring | Lesson → rule → test | R234 |
| One library_search per item | Slow, and misses go unseen | library_find, with misses listed | R221 (done), R229 |
| Look-alike Library Objects | Many near-duplicates make misses and swaps | One Object with variants; the look-alikes retired once their variants exist | R228 |

**Promote: make what worked the standard**
| What | Becomes | Request |
|---|---|---|
| trace-plan with a plan file and a pick | The route for "model this drawing", in Innowa's instructions | R235 |
| Claude reads, scripts build, owner approves | The rule in the agents' instructions and the platform guide | R235 |
| The freestyle drawings | Replayed drawings, scored by code | R226 |
| Project-only items made in traces | Library proposals when used again | R229 |
| This doc | Linked from the platform guide | R235 |

**Add: what is missing**
| What | Request |
|---|---|
| Tracing skill with the symbol key; count and size checks in trace-plan | R225 |
| The usual Indian house batch in the Library | R227 |
| Library organisation: labels and other names, variants, presets, placement rules, room sets | R228 |
| List of Library misses | R229 |
| Drawing under the plan at the place step; pictures saved by upload link | R231 |
| Template in two parts | R232 |
| Lesson → rule → test | R234 |

**Order**
1. **First (content only, no restart):** R223 door swings, R225 skill and checks, R226 replayed drawings, R235 instructions. These stop most of what freestyle check new 4 showed and make it repeatable.
2. **Next (app):** R224 mirror, R233 plan wiring, R236 stair openings, R238 shorter answers.
3. **Then (Library):** R227 batch, R228 organisation, R229 misses list.
4. **Last (app, larger):** R230 names, R231 drawing underlay, R232 template in two parts, R234 lessons to rules, R237 template back and forth.

Measure each round on the replayed drawings: time, counts placed against counts drawn, swings and sizes within 50 mm.

Two plans carry this on in detail:
- *The Library plan* (`docs/library-plan.md`): phases L1 to L8.
- *The firm knowledge plan* (`docs/firm-knowledge-plan.md`): phases F1 to F8.
