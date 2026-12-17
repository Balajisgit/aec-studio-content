---
name: transfer-freestyle-page
about: Use when the owner says a freestyle design (a page of your own, or one brought in from a plain chat) is final and wants it as a standard design option. Rebuild it from the page's own lists with project_edit, close the usual gaps with the Library, and read the findings for what is left.
---
# Transfer a freestyle page

A freestyle page keeps its design as lists (rooms, walls with their openings, furniture, heights) and its own script draws them. A transfer is those lists rebuilt in the Studio's model: exact, fast (the OM City clubhouse took about 70 seconds for its shell) and checked by the Studio's own rules. An IFC transfer (do model, then transfer) is automatic but carries only walls, doors, windows, columns and rooms; a page is rebuilt by you.

## The page is the brief (R373)

The owner made the freestyle page so that he would not have to be asked again. **Copy it exactly**: every room where it is and as big, every wall, door and window, every piece of furniture where it stands, the roof (its form, pitch, overhang and tiles), the posts, the plinth, the site (trees, the car, the pool, the compound wall) and the looks.

- Do not improve on it, re-plan it, or move what it placed (a kitchen counter stays on the wall the page put it on).
- Change something only where it **cannot be built** as drawn (a stair that does not fit its room), and say so in the project note with why. Never ask.
- The rules' notes (a room under the typology's size, Vastu) are **recorded** in the project note, not asked: the page is his design.
- His word is asked once, at the end: does it match well enough?

## 1. Before you draw

**Where it goes (R357).** Read `project_freestyle do targets` first: the empty standard options of its programme option, the one made from it before, and whether a new one can be made. Transfer with `into` as the owner says: an empty option's id, `new` (with a name if he gives one), or the one made before, which is then **updated** by the loop (compare, fill, compare again) rather than made again. With a choice and no word from him, ask which. A design option with a drawing is never drawn over.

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
| No roof | As the page has it (R369: its `roofs`). A pitched roof is a roof Object on the floor plate it covers (`roof.mangalore-hipped`: pitch and overhang as the page's); a form no Library roof makes (gablets) is a Library proposal, and meanwhile the nearest form, said in the note. A flat roof is the floor of a level above: a terrace level with parapets. |
| Posts, pillars, columns | Each where the page has it: `structure.column` (round or square, its size from the page) on a point, under the balcony or the verandah roof they hold. |
| Pool, umbrellas, skylight, entrance canopy, rooftop solar, trees | `structure.pool` in a Pool space in the deck (a pool-deck room), `furniture.umbrella` on the deck, `structure.skylight` on the roof over the room it lights, `structure.canopy` at the entrance, `electrical.solar-array` on the roof (z: the slab), `landscape.tree` on the plot. |
| Ground, lawn, neighbours (site context) | A presentation look, not every project's: make a layer "Site context" (add_layer), put `landscape.ground` (grass, sized past the plot) and any trees, roads or neighbours from the Library on its points (set_layer), so the layer's eye hides it all (R352). |
| No plot | draw_lines round the site `as` `fence.compound-wall`, faces_from_lines it as the plot, set_label its road edge `front`, place `plot.setbacks` on its ring, put_in a `gate.swing` on the path. |
| Furniture | From the Library by the page's furniture list: a sofa, tables, the reception desk, the kitchen counter; `furniture.gym-equipment`, `furniture.table-tennis`, `furniture.sun-lounger`, `furniture.stage` for a clubhouse. |

## 4. Tell the owner

Say in a few lines how long it took, what came across, what the findings were and how each closed, and what waits for him (a Library piece missing). Keep the project's note (project_note): what was changed from the page and why (only what cannot be built), and the rules' notes recorded. Do not ask him about choices the page made (R373). What the Library lacked is a Library proposal, never invented in the model.

## 4. The loop: compare, fill, compare again (R350)

**Where the owner sees it (R354).** Every compare you ask for is kept as a round in `Freestyle/<page> transfer.json`; `project_freestyle do status` reads them (rounds, the latest whole, whether the page changed since, the playbook's outcomes). The owner sees the same on the canvas: the freestyle design says **Transferred** (to which design option, how many rounds, matches or gaps, page changed since), and **Open the transfer** goes to the standard one's **Transfer** tab, with Compare again, **Run the loop** (which asks you, in the chat, to run this loop) and a box for his own words where an outcome waits for them. The playbook's own check reads the compare without keeping a round.

A transfer is finished when it **matches the page**, not when it is drawn. The playbook `transfer-freestyle` holds the loop's outcomes: built, numbers match, looks judged, and the lead's acceptance.

**The page's design-data.** Exploring stays free: nothing is asked of a page's data while the owner is still shaping the idea (R351). When he calls it final, the first step of the transfer writes one block the Studio reads, **from the page as it is at that moment**:

```html
<script type="application/json" id="design-data">
{"version": 1,
 "measure":  "clear",
 "levels":   [{"id": "L0", "name": "Ground floor", "elevation": 0, "height": 4000}],
 "rooms":    [{"name": "Multipurpose hall", "level": "L0", "use": "multipurpose-hall", "x": 0, "y": 8000, "w": 13000, "h": 12000}],
 "openings": [{"kind": "door", "level": "L0", "x": 16000, "y": 0, "width": 3000}],
 "objects":  [{"kind": "tree", "level": "L0", "x": -2500, "y": 18000}, {"kind": "pool", "level": "L0", "x": 26000, "y": -6500}, {"kind": "column", "level": "L0", "x": 1200, "y": 7400}],
 "roofs":    [{"level": "L1", "form": "hip-gablet", "pitch": 30, "overhang": 900, "material": "Mangalore tile"}],
 "looks":    {"walls": "#f3eee2", "roof": "#f7f5ef", "glass": "#2b3a42", "deck": "#c8955f", "ground": "grass", "water": "#4fb3c9", "accent": "#f2c200"}}
</script>
```

- **Frame:** the Studio's own: mm, x east, y north, levels by the Studio's ids.
- **Measure (R365):** `clear` when the page gives rooms inside their walls (the usual), `centre` when to the walls' centre lines.
- **Rooms:** `x, y` is the lower left corner, or give a `polygon`.
- **Openings:** `x, y` is the opening's middle on its wall. `kind` is door, window, glass or gate.
- **Objects:** each is a Library kind, such as tree, lounger, pool, canopy, solar-array or umbrella, with its middle. **Everything the page draws** goes here: the furniture, the structure (each post or pillar as `column`) and the site (trees, the car, the pool, the compound wall).
- **Roofs (R369):** each roof the page draws: `level` (the floor it covers), `form` (hip, gable, hip-gablet, flat, shed), `pitch`, `overhang`, `material`. Compare says when the page draws a roof or posts the block leaves out.
- **Looks:** colours or words.

Write it from the page's own lists with `project_freestyle do patch`, converted to the Studio's frame (metres × 1000; y = depth − y when the page's y runs south). Write it again at each transfer, since the page may have changed. What the block cannot say (a curved wall, a decorative screen, a sculptural roof) goes in its `notes` (a list of plain lines), never dropped: the owner sees them in the compare.

**Compare.** Call `project_freestyle do compare` on the standard option.
- `match` is true only when every room, door, window and Object of the page is there, in its place and size.
- Each gap says where it is filled (`fill`):

| fill | What it means | How it is filled |
|---|---|---|
| project | Something not drawn, placed, named or sized as the page has it | project_edit on the standard option |
| content | The Library lacks it: an Object of that kind (an umbrella, a skylight), a material for a look (render cream, timber deck), a map word, a use (a pool with no floor under it) | **In the project first (R370)**, so the model matches now: a colour as the model's own material (`add_material` with the slot the 3D shows it by, as the gap says: walls `wall`, roof `tile`, glass `glass`, deck `wood`, ground `grass`); an Object or a roof form the Library lacks as a Project Object (`project_keep_object`, then `place` it by its name). Then one Library proposal of all of them (`library_proposals`, `library_propose`) for the owner's merge after the transfer: reusable, never waited for. |
| studio | Nothing in the content can say it (the ground beyond the plot, a curved wall) | **Attended, never just noted** (R351): a request with its evidence (the compare page, a picture of each side), then built (code, tests, a screenshot) as a pull request for the owner's merge, or deferred by the owner in his words (build now, or later?). Then compare again. |

- The looks are listed for judging side by side: the canvas's **Freestyle** button opens the page beside the Studio's 3D.
- The compare is kept as `Freestyle/<page> compare.md` in the project's files.

**Judge the looks yourself (R371).** The page's 3D is pictured from three set views (front-left, front-right, rear) when its page opens on the freestyle canvas: `project_freestyle do status` lists them under `check.pictures`; read each with `files_get`. Picture the model from the same views with `project_picture` `view3d`. Set each pair side by side, fix what differs in the project (the roof, the posts, the colours as the model's own materials, the plinth, the site), and record your judgement with `project_freestyle do look` (`ok`, `differences`, `note`). The owner is not asked to judge them.

**Run it unattended (R372).** Start with `project_freestyle do loop` from the chat, work one round (fill to the page, compare, look) and end your reply: the Studio wakes you for each next round, saying what is left. It ends by itself when the numbers match and your last look is ok, when two rounds close nothing, or after ten, and gives the owner **one report**: what matches, what is left and where it is filled, and the one question, accept? Studio gaps go in that report as requests; never stop the loop to ask. `do loop` with `stop: true` ends it early.

**Known content fixes:**
- **A pool:** draw its water inside the deck as a Pool space (use `pool`, clubhouse template 1.0.2 on: no floor, slab or railing there), then put `structure.pool` (1.1.0) in it at the same size. The deck keeps its area with the pool in it, as the page counts it (R352).
- **Trees:** stacked cylinders read rounder than one drum.
