---
name: discipline-models
about: Use when the owner wants structure, electrical, plumbing, HVAC, landscape or interiors worked on apart from the architecture (a structural model, an MEP model), wants variants of one (two column layouts), or a script's layouts kept as such. How design options, discipline models and variants fit together, and how to work them with project_disciplines and project_discipline_set.
---
# Discipline models (R342)

A **design option** is the architecture. Beside it, it may have **discipline models**: Structure, Electrical, HVAC, Plumbing, Landscape, Interiors, and any discipline a firm adds in `library/disciplines/`. Each is a model of its own (its own log and undo), read and changed with its id like any project.

Owner's words: "lets use structural design as separate - designated as structural model, mep model etc."; "let slabs be there - can federated with other models if needed"; "each design option has its own discipline models - firms can add n no disciplines".

## What each owns

- A discipline owns Library Objects by their ids (`structure.column*`, `electrical.*`). The most specific pattern wins: HVAC's `electrical.ac-unit*` over Electrical's `electrical.*`, Landscape's `furniture.sun-lounger*` over Interiors' `furniture.*`.
- Architecture owns everything else: walls, floors, **slabs**, roofs, doors, windows, stairs, rooms.
- Ownership is in force only in a design option that has a model of that discipline. Without one, everything stays in the architecture, as before.
- A hand step that puts an Object in the wrong model is refused, and the refusal names the model it belongs in.

## The rule for variants

- A change to the **architecture** is a new **design option** (`project_design_copy`).
- A change **inside one discipline** is a **variant** of its model, for example 63 columns against 43, or RCC against steel. One variant per discipline is **chosen**. The combined view and the exports use the chosen ones.
- There are no variants of variants.

## Working them

1. **Read**: `project_disciplines` on the design option lists each discipline, what it owns and sees, its variants, the chosen one, and whether the architecture changed since each was made (`architectureChanged`).
2. **Add** (only when the owner asks): `project_discipline_set do: add, discipline: structure` on the design option.
   - The first model of a discipline takes over what the architecture held of it. For Structure, its columns, beams and footings are carried there, a beam on a wall going onto that wall's line.
   - The architecture's rules that placed them are turned off, so no new beams appear on its walls.
   - The answer says how many were carried (`carried`) and which rules were turned off (`rulesOff`).
3. **Draw in it**: `project_edit` on the discipline model's id.
   - It has the architecture's levels. Its lines are reference lines that divide nothing.
   - In it, the template places only what its discipline owns, for example a footing under each column.
   - Put a column on a point the architecture has (a wall corner): the Studio brings that point across when a script's layout is kept. By hand, add the point at the same x, y.
4. **Variants**:
   - `do: variant` on a discipline model copies it as another variant.
   - `do: choose` makes one the variant in force.
   - `do: rename` renames it.
   - `do: remove` takes a variant off, but never the last one of its discipline.
5. **The architecture moved on**: read what changed, then `do: seen` on the discipline model. This brings its levels in line and clears the warning. Never move its things to follow without asking.
6. **Show** with `project_show` on the design option: the 3D view has the architecture with each chosen model beside it. On a discipline model, it shows that model with the architecture. In the Studio, the project page's Disciplines panel and the canvas's model picker open each model. The canvas draws the other models faint under the plan and together in 3D (R344).

## Who may change which model (R347)

A project's lead and editors change every model, as before. A consultant gets a role type whose grant `discipline:<id>:edit` lets them change that discipline's models of the design options shared with them, and nothing else. The Library has four:

- **Structural engineer:** Structure.
- **MEP engineer:** Electrical, HVAC and Plumbing.
- **Landscape designer:** Landscape.
- **Interior designer:** Interiors.

These consultants see the architecture and comment on it, but a change to it is refused. A discipline model is shared when its design option is.

## Clashes between the models (R346)

`project_clashes` on the design option (or any of its models) reads the combined model: the architecture with each discipline's chosen model. It lists every pair of Objects from different disciplines that run into each other by more than 20 mm, in plan and in height, deepest first. Examples: a column in a doorway, a beam through a window's lintel, a light inside a beam, a column through a sofa.

- What a discipline's Objects sit inside by design is not a clash. A discipline's `embeds` lists those kinds: Structure's columns in walls, slabs and floors; Electrical's switches in walls.
- A door's or window's wall above and below counts as wall.
- Each clash names both Objects, their models and their own ids. To fix one, change it with `project_edit` in its own model.
- Never move the other discipline's Object without asking.
- The project page's Disciplines panel shows the count and the list.
- Read clashes after a discipline model changes, and before an export goes out.

## A script's layouts as variants

Run the script on the **design option** (structure-it reads its walls), after its discipline model is made, so the run sees the project as it is. At the pick, the owner may keep several layouts as variants of the discipline: `run_decide` with `candidates: [0, 2]`, `into: "discipline"` (and `discipline: "structure"`, or left out to use the one the layout's Objects belong to).

- Each layout becomes a variant: a **copy of the design option's chosen model of the discipline** with the layout in it. A structural variant therefore keeps the beams the Structure model took over, plus its own columns and their footings (R343).
- If the design option had no model of that discipline, one is made first and is the chosen one.
- The chosen model stays chosen. Choosing among the variants is the owner's: never choose for him.
- If a layout can't go in, nothing from that pick is kept.

## IFC out and back (R348)

- **Out to a consultant:** `project_export` with `what: ifc-combined` on the design option. This exports the architecture with each chosen discipline model as one IFC4, and each element says its discipline in its BuilderPluss property set. Use `ifc` on one discipline model for that model alone. The project page's Disciplines panel has **Export with the disciplines**.
- **Back from the consultant:**
  1. Add their IFC to the project's files.
  2. Call `project_discipline_set do: import, discipline, file` (or use **Bring back an IFC as a variant** on the panel).
- **What comes back:** a new variant of that discipline. It is not chosen.
  - Only what the discipline owns is taken; the architecture in the file is counted and left alone.
  - The Studio's own export comes back exactly, with its Objects and parameters from the property set.
  - Other software's file goes by the IFC map: IfcColumn becomes a column at its middle, and IfcBeam a beam on a reference line between its ends.
  - Footings follow the columns by the template's rules.
- **Gaps:** what can't come across is listed with why, for example a storey the architecture has no level for. Tell the owner.
