---
name: transfer-freestyle-page
about: Use when the owner says a freestyle design (a page of your own, or one brought in from a plain chat) is final and wants it as a standard design option. Rebuild it from the page's own lists with project_edit, close the usual gaps with the Library, and read the findings for what is left.
---
# Transfer a freestyle page

A freestyle page keeps its design as lists (rooms, walls with their openings, furniture, heights) and its own script draws them. A transfer is those lists rebuilt in the Studio's model: exact, fast (the OM City clubhouse took about 70 seconds for its shell) and checked by the Studio's own rules. An IFC transfer (do model, then transfer) is automatic but carries only walls, doors, windows, columns and rooms; a page is rebuilt by you.

## 1. Before you draw

1. **Make the standard option**: project_freestyle `do: transfer` on the freestyle option. From a page nothing is built; the answer names the new option (`made`). An untouched standard option of the same programme option is built into.
2. **Set its template first** (set_project `template`): the typology's uses are what rooms are named with, the construction puts the walls, floors, slabs, beams, parapets and railings on the room lines by itself. Pick by what the building is for: a house `villa`, a clubhouse `clubhouse`, a sales office `sales-office`, an office one of the `workplace-*`. Set `north` (Vastu and the compass read it).
3. **Read the page's lists**: files_get the page. Note its units (feet: × 304.8; metres: × 1000), its axes (a page's y often runs south, down the screen; the Studio's runs north: y = depth − y) and whether its rooms are given on wall centre lines (then add_room with `sizes: centre`) or as clear sizes.

## 2. Draw in three steps, checking each

1. **Levels and rooms**: add_level (elevation, height: the storey to the next floor), then add_room for every room with its name and use from the template's list. Rooms beside each other share their walls. The construction builds the walls (230 outside, 115 inside on rcc-frame-brick), beams, floors and the slab under each floor.
2. **Doors and windows**: put_in with level and at (the opening's centre on its wall), width, and the Library's own Door (`door.single-leaf`) and Window (`window.casement`) with their parameters (type, height, sill), not the generic ones. Openings wider than an Object takes are a finding: see 3.
3. **Read the findings**: project_look on the level with `only: [rooms, findings]`. They are the gap list.

## 3. The usual gaps and how they close

| Finding | What to do |
|---|---|
| A window wider than 4 m (a strip of glass) | Split it into windows of 4 m or less at the same sill and head, as the page's mullions would; take_out the wide one first. |
| Full-height glass, a glass wall | take_out the window, split_segment the wall at the glass's ends, and edit_placement that piece to `wall.glazed-facade-150`. |
| A door wider than 1.5 m | The Door as `type: double` (glass leaf for a café or a lobby), up to 2.4 m; up to 3.6 m from door.single-leaf 1.6.0; sliding or folding for a wide opening to a deck. |
| A room with no use | Its use from the template; if the template has none that fits, the building wants its own typology (the Clubhouse came from this). |
| Double height (a hall, a gym, a living room) | A level above at the next floor with the room's outline drawn as `void` (no slab goes there) and a terrace or rooms round it; a level above that with the roof over the void (a terrace use: slab and parapets). The rules put a railing and parapets on the void's edges: edit_placement those to the wall (brick-230) so the walls rise round the void; set by hand, the rules leave them. |
| A slab wider than a span wants (Structure it) | script_start `structure-it` (maxSpan 6000 for a public building, column 300 × 450): its layouts wait for the owner's pick. A hall over 9 m wants beams across: draw them on lines that divide nothing (draw_lines `as` a beam) on the level under the roof. |
| No roof | The roof is the floor of a level above: a terrace level with parapets. A one-level model has none. |
| Pool, entrance canopy, rooftop solar, trees | `structure.pool` on the deck (a pool-deck room), `structure.canopy` at the entrance, `electrical.solar-array` on the roof (z: the slab), `landscape.tree` on the plot. |
| No plot | draw_lines round the site `as` `fence.compound-wall`, faces_from_lines it as the plot, set_label its road edge `front`, place `plot.setbacks` on its ring, put_in a `gate.swing` on the path. |
| Furniture | From the Library by the page's furniture list: a sofa, tables, the reception desk, the kitchen counter; `furniture.gym-equipment`, `furniture.table-tennis`, `furniture.sun-lounger`, `furniture.stage` for a clubhouse. |

## 4. Tell the owner

Say in a few lines how long it took, what came across, what the findings were and how each closed, and what waits for him (a column layout to pick, a Library piece missing). Keep the project's note (project_note) with his words. What the Library lacked is a request (or a Library proposal), never invented in the model.
