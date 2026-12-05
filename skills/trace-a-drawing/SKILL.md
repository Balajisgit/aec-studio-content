---
name: trace-a-drawing
about: Use when the owner gives a drawn floor plan (an image or a PDF) to be modelled as it is. Read it into a plan file (walls, openings, spaces, items, with the drawing's own counts and sizes) and let the trace-plan script build it in one step.
---
# Trace a drawing

A drawn plan becomes a model in three moves: **you read** the drawing into a short plan file, **the script builds** it (`trace-plan`, no tokens), **the owner picks** it. Do not draw it with edit steps. The owner's words: "Trace the lines, form spaces as it is, place the doors and windows, walls as same."

## 1. Read the drawing before you write anything

Read from the dimension lines, never from pixels. A size worked out from the picture's scale can be 100 mm out.

1. **The dimension chains.** Write down every chain along each side (each number and the points it runs between) and the overall size. The chains give you the wall lines.
2. **The walls.** Outer walls and inner walls, and which is which thickness (a legend or note says; usually 230 outside, 115 inside). A wall is traced on its centre line.
3. **The labels on the openings**, with the schedule or legend on the sheet. The sheet's own schedule always wins; when there is none, the usual meanings are:

   | Label | Usually means | In the plan file |
   |---|---|---|
   | D, D1, D2… | Doors; the number picks a size from the schedule | an opening, a door, with `opensInto` |
   | MD | Main door | an opening, a door, `opensInto` the room inside |
   | PD | Pooja door | an opening, a door |
   | W, W1, W2… | Windows; the number picks a size | an opening, a window |
   | V | Ventilator: a small high window in a toilet or store | an opening, a window with a high sill |
   | LW | A long or louvred window; check the schedule | an opening, a window |
   | O | An opening with nothing in it | a wall run with no `as` (a bare line) |
   | MG | Main gate | an opening on the compound wall, a gate |
   | FR | A fridge on most sheets; a French window on some. Look at where it is drawn | an item, or an opening |

   If a label is not in the schedule and not in this table, ask the owner; do not guess.
4. **Door swings.** For every door, note the room the arc is drawn in: that is the room it opens into. Note the end the leaf hangs from when the drawing shows it.
5. **The rooms.** Each name and the size written under it (for example 10'0" x 12'6"), and whether sizes are clear (wall face to wall face; the usual) or centre to centre.
6. **Stairs.** Where the first step is, and which way is up (the arrow).
7. **Everything drawn inside the rooms and outside.** Beds, bedside tables, wardrobes, sofas, tables, lamps, rugs, consoles, counters, the sink and hob, WCs, basins, showers, the pooja shelf, lofts (dashed), posts and columns, the gate, the compound wall, tanks and sumps. Small things are the ones that get left out.
8. **Count.** Before writing entries, count on the drawing: doors, windows and items on each level. These counts go in the plan file and the script checks itself against them.

Feet and inches to mm: 1' = 304.8, 1" = 25.4; round each written dimension to the mm once, then add up the rounded numbers along a chain.

## 2. Look up every Object at once

Call `library_find` once with every name you need (up to 80): the walls, each door and window by label and size, each item. For each name it says whether all, some or none of the words matched.

- **All matched:** use that id.
- **Some or none:** do not quietly swap in something close. Either give the Object whole in the plan file as a project-only Object (it is kept in this project and can be proposed to the Library later), or leave it out and tell the owner what was not found.
- A size outside an Object's limits is the same: say so, do not force the drawing's size up or down.

## 3. Write the plan file

One JSON object, in drawing terms: mm, x across, y up, the origin at the plot's or the building's lower left corner.

```
{ "objects": { "W": "wall.brick-230@1.4.0", "D": "door.single-leaf@1.2.0", … },   short names for the ids; a missing Object given whole
  "uses": [{ "id": "bedroom", "name": "Bedroom" }, …],                          only when the project has no typology
  "sizes": "clear", "thickness": { "W": 230, "P": 115 },                        how room sizes are measured; the walls' thicknesses
  "levels": [{ "id": "L0", "name": "Ground floor", "elevation": 0, "height": 3000, "floor": "FLOOR", "slab": "SLAB",
    "walls":    [{ "pts": [[x, y], …], "closed": true, "as": "W" }, { "pts": […] }],        no "as": a bare line
    "openings": [{ "at": [x, y], "width": 900, "as": "D", "opensInto": "Bedroom", "hingeAt": [x, y] }, …],
    "spaces":   [{ "name": "Bedroom", "use": "bedroom", "at": [x, y], "size": [3050, 3810] }, { …, "void": true }],
    "items":    [{ "as": "BED", "at": [x, y], "params": { … } },
                 { "as": "STAIR", "start": [x, y], "up": "north", "turn": "left", "params": { "width": 900, "gap": 100, "going": 250, "landing": 1000, "steps": 18, "rise": 3000 } }],
    "sets":     [{ "as": "layout.toilet-set", "at": [x, y], "rotation": 90 }],
    "counts":   { "doors": 6, "windows": 8, "items": 14 },
    "dims":     [{ "a": [x, y], "b": [x, y], "is": 3050 }] }] }
```

- **Walls** are runs of points along centre lines. Where two rooms are open to each other (a living-dining edge, an arch), trace the line with no `as`: the rooms stay two spaces with nothing built between them.
- **One Door and one Window, with choices.** The Library's Door takes `"params": {"type": "single" | "double" | "sliding" | "folding", "leaf": "timber" | "glass"}`: a main door drawn with two leaves is `double`; a French door or French window is `double` with a `glass` leaf. Its Window takes `"type": "casement" | "sliding" | "fixed" | "louvre" | "ventilator"` and `"grill": true`. A ventilator (V) is the Window with `"type": "ventilator"` and its own small `height` and high `sill` (about 450 at 2100, or as the schedule says).
- **Openings** sit at a point on their wall, centred there, with their width. Every door says `opensInto` (the room's name exactly as in `spaces`, or `"outside"`); give `hingeAt` (any point nearer the hinge end) when the drawing shows which end. A sliding or folding door: `"swing": false`.
- **Furniture against a wall needs no rotation.** Give only `at`, roughly where it is drawn: when its Object stands against a wall (beds, wardrobes, sofas, counters, cabinets, the WC, the AC unit) and the point is at a wall, the script turns its back to that wall and moves it to touch the wall's face. Give a `rotation` only for a thing that stands free or differently from that; `"free": true` leaves an item exactly as given.
- **Room sets in one line.** `"sets": [{ "as": "layout.toilet-set", "at": [x, y], "rotation": 0, "mirror": true }]` places a whole set (Toilet set, Master bedroom, Dining for 6, Dining for 4, Living set, Kitchen run, Double bedroom) as its Objects. `at` is the set's origin: for the Toilet set, a point on the wall face behind it. Use a set when the drawing shows the usual arrangement; write the items one by one when it differs.
- **Sizes that do not fit.** A size outside an Object's limits is pulled back to the limit and listed in the report, and an opening wider or narrower than its Object fits is listed. Read those lines: either the drawing's size was misread, or the Library needs a wider range (tell the owner).
- **Items** stand at a point (`at`: the item's middle) turned by `rotation` (degrees, counter-clockwise). `"mirror": true` flips an item left to right: a left-hand unit, an L-shaped sofa the other way round.
- **Beds** take `"params": {"size": "single" | "double" | "queen" | "king"}` when the drawing names one, or `custom` with the drawn `width` and `depth`.
- **L shapes.** A corner sofa and an L kitchen counter are the Sofa and the Kitchen counter with `"params": {"return": mm}`: the return runs forward from the right end, that long from the back; `"mirror": true` puts it on the left. A shower with no cubicle is the Shower with `"enclosure": "screen"`.
- **Stairs** are given as the drawing shows them, not by their middle: `start` is the middle of the first step's front edge, `up` is the way the arrow points (`north`, `south`, `east`, `west`, degrees, or `[dx, dy]`), and for a dog-leg `turn` is the side the second flight comes back on, seen walking up (`left` or `right`). Give the stair's `params` (width, gap, going, landing, steps, rise) from the drawing. The script works out the point, the turn and the mirror.
- **Spaces** are a name, a use and one point inside. Take the use from the project's typology (a portico is its car porch when a car stands under it, else its sit-out; a verandah is a sit-out). When you write `uses` yourself, a portico, a sit-out, a verandah, a balcony or a car porch is a room that is open at a side: `"open": "semi"`; a terrace or a courtyard is `"open": "open"`. Use `"room": false` only for what is not a room at all (a plot, a footprint), with `"floor": null` on that space: the Studio lists such a space apart from the rooms and counts it in no area (R241). Give `size` as written on the drawing. A stair well, a duct or a courtyard open to the sky above the lowest level is `"void": true`.
- **Counts and dims** are what you counted and read in step 1, not what you ended up writing. They are how the script catches what you left out.

## 4. Run the script, read its report, compare, then offer the pick

1. Run `trace-plan` with the plan file (`settings.plan`). As a plan: an app step with the script, then an owner step with `form: pick-candidate`. A confirm step places nothing here.
2. Read the script's note and its full list (`context.problems`). Fix the plan file and run again until the list is empty or every line left is one you can explain to the owner:
   - **Not placed:** an Object that is not in the Library or the plan, or an opening with no wall under it.
   - **Counts:** the drawing has more or fewer than were placed. Find the missing ones.
   - **Sizes:** a room or a dimension more than 50 mm off the drawing. A coordinate is wrong; fix it from the dimension chain.
   - **Doors:** a door that names no room, or a room it does not touch.
3. Lay the drawing under the plan, so the owner sees the model over it when he picks: save the picture into the project (`files_put`, folder Underlays), then `underlay_put` with two points you know in both, far apart: the two ends of the overall dimension line, each as its pixel in the picture and its place in the model. One drawing per level. A picture too large to send from a chat: share the project's Consultant files form as a link (`form_share`, mode link), give the owner the link, and he drops the picture there; it lands in the project's files.
4. Look at the plan picture beside the drawing before the owner picks: the outline, each room's place, the swing of each door, the way the stair turns, the furniture.
5. Tell the owner what is different from the drawing, if anything, in a few lines. He picks; the whole building goes in as one step he can undo.

## What not to do

- Do not use a template's automatic building (walls, floors and slabs by rule) on a traced plan: it walls open plans and fights the drawing. Start the project with its template and `building: false` (`project_create`): it then has the template's uses and rules, and builds nothing by rule. On a project that exists, the owner unticks **Build walls, floors and slabs by rule** in the canvas's Model defaults.
- Do not correct a wrong swing or a wrong size by hand after placing: fix the plan file and run again, so the fix is in the record.
- Do not round the drawing to a module. The script keeps the mm you give it.
