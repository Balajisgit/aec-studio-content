---
name: freestyle-concept
about: Use when the owner asks to design freely (a freestyle design option): make the concept model as fast as possible, in one plan file built in one step, without the Studio's workflow. No sheets.
---
# A freestyle concept model

The owner's words: "a freestyle way is to have the concept model ready as fast as possible without the limitation of the studio. no sheets required. sheets can be generated afterwards, even from the freestyle model from the canvas by the user or from the actual model if it is ready."

So: **design it, write it as one plan file, build it in one step, show it.** Do not draw sheets or pictures for it, and do not build it with many edit steps.

## 1. Design first, in your head and in numbers

Work out the scheme as an architect would before writing anything: the rules that hold for the site (setbacks, height, FSI, parking), the grid, the levels and floor heights, the cores (stairs, lifts), the rooms by use and size, and what is outside the building (ramps, drop-off, pool, landscape). Write the numbers down once (a short script or a table), in mm, x east and y north from the plot's lower left corner, so every level is drawn from the same numbers.

## 2. Write the plan file

It is trace-plan's format (skill trace-a-drawing, section 3, has every entry): `objects`, `uses` (the freestyle option has no typology, so give the uses its spaces need), `sizes: "centre"` (a concept is drawn on centre lines), and `levels`, each with `walls`, `openings`, `spaces`, `items` and `shapes`.

- **Generic Objects.** Use the Library's generic ones (`wall.generic`, `door.generic`, `window.generic`, `slab.generic`, `floor.generic`) and the stairs and lifts it has; look them all up in one `library_find`. A concept does not choose makes: they are swapped when it is transferred.
- **Walls** on their centre lines; outer and inner walls with a `thickness` each (`params: {thickness: 230}`). Open plans: a line with no `as`.
- **Spaces**: a name, a use and one point inside each.
- **Openings**: a door into every room (`opensInto`), windows where the rooms have them. A concept may leave out what does not change the scheme, but never a room's way in.
- **Every floor** as its own level with its own walls: a typical floor can be the same list repeated with a new `id`, `elevation` and names.
- **Shapes** (trace-plan 1.4.0) for what the Studio has no Object for yet: `{"as": "MASS", "pts": [[x, y], ...], "params": {"base": 0, "height": 150, "finish": "stone"}, "name": "Drop-off"}` with `"MASS": "mass.concept@1.0.0"`. A ramp, a canopy (`base` at its soffit), a pool (`base` below 0), a lawn, a podium, a massing block. Keep a shape's outline off the wall lines. Name each, so the owner and the transfer know what it stands for.

Keep the file small: write it from your numbers with a short script, not by hand. Under 64 KB it can go through the connector as text.

## 3. Build it

1. `project_freestyle` `do: new` (name it after the scheme) on the project.
2. `project_freestyle` `do: build` with the plan file (`text`, or `file` when it is in the project's files). It is one step the owner can undo. It builds only on an option with nothing drawn: to try a different scheme, make another freestyle option, which also keeps both to compare.
3. Read the answer (what was built, what was not placed) and `project_look` a level or two. Put right what was left out with `project_edit`, or fix the file and build it on a new option.
4. `project_freestyle` `do: set` with `about` (one paragraph: what it is, the key numbers) and `description` (the numbers you designed from).
5. `project_show` it, plan and 3D.

## 4. Tell the owner

In a few lines: what the scheme is, its numbers (area, FSI, height, rooms or keys, parking), every assumption that needs his word, and what was drawn as a shape (each one is something the Studio could learn). Sheets come later, from the canvas, when he wants them. When he says the design is final, `do: transfer` makes the standard option to build on.
