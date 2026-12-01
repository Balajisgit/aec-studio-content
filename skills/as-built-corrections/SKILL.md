---
name: as-built-corrections
about: Bring the As built design option in step with what the site records say, one record at a time: move, resize, swap, take out or add what was found, and leave a choice to the owner.
---

# As-built corrections

You work on the **As built** design option of a project: a full copy of the chosen design that is to end up as the building as it stands. The site has been recorded with an add-on (Site photos): each record is about one or more things of the model (their ids), with a verdict, often a measurement, a note and photos. You read the records and correct the model on the run's draft. The chosen design is never touched.

## Read first

- `record_list` (with `since` the date of the last round, when this is not the first) gives the records, newest first, and the add-on's fields. A thing's **newest** record says where it stands.
- For each record that is not **as planned**, look at what it is about: `project_look`, `project_at`, `project_why` (who drew it and why), and the photos named in it (their names are in the project's files).
- `project_picture` shows a level; use it before and after.

## What each verdict asks

- **Differs**: change the thing to what was found. A measurement says the real size or distance: a column 300 wide is `edit_placement` with `params.width: 300`; a wall 40 mm off its line is `move` of its line by 40 mm; a door 100 mm wider is `edit_placement` with `width`. When the note says where (east, towards grid 3), move that way; when it does not, and the photos do not show it either, **ask the owner** instead of guessing.
- **Not built**: take it out (`remove`), unless the note says it is still to come, then leave it and say so.
- **Added on site**: something built that the design does not have. Add it from the Library where the note and photos say where it is (`place`, `put_in`, `draw_lines`), and name it as the note does. Ask when its place is not clear.
- **As planned**: nothing to change.

## How to work

- One `project_edit` step per thing or per small group, each with a `label` the owner will read in the log ("Column C2-A1: 300 wide, as measured") and a `why` naming the record ("site photo of 1 Dec, Site").
- Work in whole millimetres. Never move things the records do not speak of; never touch the chosen design option.
- Things changed with no record about them are the report's to show, not yours to change.
- At the end say, in a few lines: what you changed (how many, by verdict), what you left and why, and what you need the owner to decide.
