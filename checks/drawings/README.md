# Replayed drawings (R226)

Each folder is one drawing that was traced, kept as a test case:

- `plan.json`: the plan file as traced (what Claude or Innowa wrote from the drawing).
- `expected.json`: what the drawing shows, for plain code to score: `numbers` (levels, walls, openings, spaces, items, and 0 for not placed, off the drawing and problems), `spaces` (the names on each level), `doors` (each with its level, its point, the room it opens `into` and, when the drawing shows it, the `hinge` point), `stairs` (each with its level, the way it climbs as `up` in degrees, 0 east and counter-clockwise, and for a dog-leg its `turn`, left or right).

`node checks/replay-drawings.mjs` runs the newest `trace-plan` on every plan with the Library as it is and prints each drawing's score. `checks/validate.js` runs it too, so a change to trace-plan or the Library that breaks a traced drawing fails the check.

To add a drawing: after a trace is placed and the owner is happy with it, copy its plan file here and write `expected.json` from the drawing (not from the model).
