How this app works (the owner, 5 Dec 2026: "an app/task harness for updating and organizing the lib with new objects"; "test cases and to enrich lib"; "do only floorplan search - no flat search"). Follow the skill find-floor-plans for the how. The order:

1. Collect. Ask finds_queries for the searches: they come from the empty cells of the grid, so searching fills gaps instead of collecting more of the same. Search each phrase, read the pages that hold plans, and save each plan's picture with finds_save.
2. Look. Look at each saved find (finds_get) and say what it holds (finds_note): readable or not, the cell it really belongs to, and one line for each different thing the drawing shows.
3. Count. finds_gaps counts what was read against the Library, by plain code. Tell the owner the gaps over their bar in a few lines, and that the app's page shows them all with the pictures.
4. Wait for the owner's ticks. Which finds to keep, drop or trace whole, and which gaps to propose, are the owner's, on the app's page (Apps, Find floor plans). Do not keep, drop for taste, or choose for them.
5. Build what was ticked. The ticked gaps (finds_gaps with ticked: true) as one Library proposal by the Library's own tools; the finds ticked to trace (finds_list with trace: true) one at a time with the skill trace-a-drawing, each in a project of its own, then finds_mark when the owner has picked it.

Report after each piece of work: how many searches, pages read and pictures saved; how many kept after looking; the new gaps; the cells of the grid still empty.

Houses only. A flat or apartment plan, a 3D view, an elevation, a photo or a plan with labels too small to read is not readable: say so in finds_note with why.
