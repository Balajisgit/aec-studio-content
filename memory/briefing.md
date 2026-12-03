# Briefing

_Generated from memory/core.md and memory/sessions/; do not edit by hand. Next session: 58._

## What this is

BuilderPluss Studio (formerly AEC Studio 6), owned by Balaji (BuilderPluss): a local-first app for agentic AEC design, rebuilt from first principles in November 2026 as eight managers around one design kernel. It will be hosted later; nothing in it assumes one PC. Its chat assistant is **Innowa**, built on Claude (owner, 7 Nov 2026); pipeline agents keep their own names. Balaji is the only approver; associates (Bikal) may propose on the content repository.

- **App (code):** private GitHub repository `Balajisgit/aec-studio`, branch main. Started on the PC with `Start-Builderpluss.bat` (D:\aec-studio; the old `Start-Studio.bat` still works). The repositories keep the name aec-studio, at http://127.0.0.1:3000.
- **Content (everything shared that is not code):** private repository `Balajisgit/aec-studio-content`, cloned next to the app (D:\aec-studio-content). Playbooks (pipelines/), skills, scripts (solvers/), checks, panels, the PC session agents; the Library; canvas setups; settings; memory (this briefing, sessions, decisions, lessons).
- **PC:** the database (projects, runs, model logs, chats) and folders (project files, backups, Object assets by fingerprint; R2 later). Project work moves between PCs only by export and import.
- **Architecture:** the owner's doc *AEC Studio 6 — Architecture* (2 Nov 2026); the short version is `docs/architecture.md` in the app repository.
- **The old app** (AEC Agent Studio 2, `Balajisgit/aec-agent-studio`, D:\aec-agent-studio-5.1) is to be archived now that phase 5 is built (the owner's call). Its pipelines, agents, checks and rules are not carried over.

## The Studio and the factory (owner, 3 Dec 2026)

- **The Studio** is a meta harness: the infrastructure to create and keep a project's model. In general through Innowa, the project manager, and Files and Storage; in a firm's way through the Library and playbooks (with skills, scripts, typologies, standards and codes). A project's model is model.json (guarded by the kernel's rules) with its programme options, design options, site records, Form data, notes and log.
- **The factory** is what builds and changes the Studio itself: sessions, requests, the briefing, decisions and the GitHub flow.
- Two splits, not one: by purpose (factory / Studio) and by place (app repository: generic code / content repository: the firm's way and the records). Each half has parts in both repositories. The GitHub flow (propose, pull request, the owner merges) serves both: the factory changes the app with it, and a firm grows its Library and playbooks with it.
- Today the factory sits partly inside the Studio (the Memory & Discussion manager, + Request, memory_record); separating it for hosted firms is R214.

## Managers and build phases

Studio (phase 1: versions, updates, settings, Claude runtime) · Memory & Discussion (phase 2: the chat, sessions, briefing, decisions) · Projects and Canvas (phase 3) · Library (phase 4) · Pipelines, now Playbooks (phase 5; since R116: playbooks, plans, skills, scripts) · Files and Storage (phase 6, ready for hosting). All six phases are built (2 Nov 2026).

- **Online preview:** artifact "BuilderPluss Studio" (claude.ai/artifact/TeL8fLtYta3eXyqe1jVMt6), built from both repositories with the app's tools/online/build.mjs and republished only when the owner asks (staging.studio.builderpluss.com likewise: not after every merge; owner, 24 Nov 2026); projects there are a sandbox in the browser, and chat, runs, files and storage need the PC.
- **Pull requests always target main** (no stacked PRs).

## Words

Library (the shared collection) · Object (one Library entry: parameters, a 2D symbol, a 3D primitive, materials; versioned, never changed in place) · Placement (an Object used in a project) · Need (what a brief calls for, before matching) · Playbook (a saved plan: steps by Innowa in the chat, scripts or the app, sessions on a PC, the owner's decisions; each says when to use it) · Plan (the steps Innowa writes for one ask; it waits for the owner's OK when it changes the project or the Library) · Skill (know-how a step follows, skills/<name>/SKILL.md) · Script (exact work with no tokens, in the content: gives layouts, a report or files) · Stage, Decision, Output (a playbook's steps) · Project Object (an Object kept in one project, id project.<name>@1.0.0, not yet in the Library) · Layout (several Objects arranged together, placed as one kept unit or broken into separate Objects; R114) · Template (a project's starting rules; in the Library since R114) · Shortlist (a project's pinned Objects and Layouts). Programme option (one of a project's programmes, A, B…; one is current; R127) · Design option (a full copy of a project's model, a project of its own under it, answering a programme option; R128) · Measure (what a design is compared on: the core set, the typology's, the project's; R129). Typology, Construction, Standards (a template's three parts: what it is for, how it is built, the firm's way; R150) · Codes (what a code asks, as checks and ratios, named by the standards; R153). The Library is a catalogue of Objects, Layouts and Templates. The word "type" is not used.

## Model defaults (R150 to R153)

A template names a Typology (uses, sizes, ratios, measures; a variant extends a base), a Construction (presets, placing rules, relationships, openings, levels) and Standards (naming, sizes by name, the Codes it works to), with its own few keys on top. The Studio's engines read them after every step, with no tokens: placing (on lines, edges, points, rooms, plates, hosts), relationships, checks (of a room, a pair, a floor, the building) and measures. Scripts propose what is a choice (Structure it, Doors and windows); Innowa draws the lines and names the rooms. Every project has a programme: as drawn until the owner confirms it. A new floor starts from the one below.

## The kernel (mesh-light)

The model stores intent, never triangles: nodes, segments (walls and others), openings on a segment at a station in mm, spaces as cycles of segments, Placements at a level, a segment or a node, analytical primitives, rare escapes. Integer mm, snap 5 mm, nothing stores a coordinate it can derive, provenance on every element, GlobalIds as uuid5 in IFC's form. Invariants I1–I11 run after every operation; a step that adds a failure is refused. Exchange format `model.json`, schema 2.0 (`kernel/model.schema.json`). JavaScript kernel; a Python helper comes later for IFC export. The kernel works each Object out from its own parameters only and holds no design rules (Session 51): how Objects stand on one another (relationships), the checks on a design, a plot's setbacks (an Object) and level naming are in the content, applied by the Studio.

## How changes happen

- **Code and definitions:** a pull request opened from a chat (Innowa in the app, or Claude on claude.ai) (or by an associate on content); automatic checks run on GitHub; only the owner merges. The app holds no GitHub token.
- **Records** (sessions, decisions, lessons, layout patterns, replayed-brief results): committed straight to the content repository, by the app with the PC's Git sign-in, or by a chat outside the app.
- **Proposals and settings requests:** the app commits a record (`library/proposals/`, `requests/settings/`) with the PC's Git sign-in; a content Action turns each into a pull request; only the owner merges, and a closed one removes its record. Project Objects reach the Library this way (Library page, "From your projects"); shared settings change this way (Studio page).
- **Playbooks, scripts and skills (R116):** the owner saves a plan that worked as a playbook, and Innowa drafts a script or a skill with him; the app commits a record (`proposals/<kind>/`) that the content's proposals Action turns into a pull request he merges. Only the owner proposes. Tools stay the app's own operations, where the gates are kept.
- **Project work:** logged, invertible operations on the PC; the owner decides only at declared decisions.
- The app follows GitHub main for both repositories by itself (database backup first; a server change waits for a restart; pause and roll back on the Studio page).

## How a session should work

- Shared memory is for shared work only (the app, pipelines, the Library, rules, settings, lessons for every project). Project work goes in the project's notes on the PC (project_note), never in a session; a chat that only works on projects records no session (owner, 3 Nov 2026).
- Every wrap-up is a new session (owner, 2 Nov 2026: "always record as new session"). Never update an earlier session. In the app, Innowa keeps the open session's record with `memory_record` as the chat goes; "wrap up" records it with `wrapUp: true`, which closes it. Anything after a wrap-up in the same chat is the next session number and covers only what came after.
- **Requests** (owner, 3 Nov 2026): anything to change in the shared work that is not done now is a request, `requests/R<4 digits>.md` in the content repository, noted with **+ Request** on any page, by Innowa in a chat (`request_add`), or from a project note's open item ("Make it a request"; the note then points to it, "→ R14"). Only the owner notes them for now. The open ones are the briefing's **Open now**; nothing is carried forward by hand. "Work on requests": Claude reads them all, groups the related ones, proposes a plan; each group is one pull request; a request is marked done when its pull request is merged (the app sees the merge). Declined only by the owner, with the reason kept.
- A session's **Open** lists only the requests it noted or closed ("R14 noted: …", "R9 done").
- A chat outside the app (claude.ai) writes a new record at each wrap-up, at the next free number: `memory/sessions/<number, 4 digits>.md` in the format the app writes (front matter: number, date, title, source; then the headline, Done, Decisions, Open), appends its decisions to `memory/decisions.md`, regenerates `memory/briefing.md` with `node <app>/tools/requests.mjs briefing <content>` (the app's format.js, with the requests), and commits to the content repository's main. It notes and changes requests with the same tool (`add`, `update`, `settle`), which commits and pushes each change. No wrap-up JSON, no pasting.
- Limits: title 200 characters, headline 400, at most 12 items of 300 characters in Done, Decisions and Open. Decisions quote the owner's words.
- Explain in plain language; the owner often reads on a phone. Never approve, merge or release: those are the owner's actions. Use the Studio connector (R81) in chats, as the person signed in; never approve, merge or release through it (owner, 12 Nov 2026). The BuilderPluss Studio connector's tools are the ones to use; the older BuilderPluss connector's tools are still not used (owner, 24 Nov 2026).

## Open now

_The open requests (requests/ in the content repository)._

**The app**
- R6 · Canvas13: online preview and its gaps
- R21 · PC helper: desktop apps (Blender and others) for a server-hosted Studio
- R22 · Studio for clients: accounts, each on their own Claude key
- R56 · RBAC from first principles: platform roles, organizations, workspaces, project roles, FDEs, agents
- R80 · Blender jobs anywhere: on the owner's PC (Helper), in a Claude chat (through the Studio connector), or on the Studio's server when no PC is connected
- R102 · Mixed use: several typologies in one project, and a programme in sections
- R171 · Fixes found while taking DLF 9A through the Office floor plan playbook: collect them, then do them all once the project is complete · from project DLF IT SEZ Block 9A – tech office
- R173 · Inline canvas in a Claude chat: draw on it (walls, rooms, doors, moving things), each a logged step that can be undone
- R174 · Cards in a Claude chat: a run's decision with buttons, design options side by side, the Library as a picker, the programme as a table
- R176 · Progress for long work through the connector: a run or a script says how far it is, so a Claude chat does not look stuck
- R187 · IFC import for model integration
- R202 · When a pack is complete: the checks in content, not the app · from project Residence – house pack 1
- R203 · How a view looks: line weights, fills and colours in the Standards · from project Residence – house pack 1
- R210 · Model · from project Residence – house pack 1
- R212 · model · from project Residence – house pack 1
- R214 · Separate the factory from the Studio: BuilderPluss's own factory, and a smaller one for each firm
- R215 · Innowa without playbook rails: MCP tools, skills by need, OK cards per change, chats auto-sorted into categories (in aec-studio#211)
- R216 · Project brief from words and uploads, and Innowa's architect comments after changes (in aec-studio#211)
- R217 · A home for outputs: renders, sheets and exports per design option, each saying what it was made from (in aec-studio#211)
- R218 · Lesson drill: mine chats, notes, logs and corrections offline into lessons, when the owner asks (in aec-studio#211)
- R219 · Tool fixes for Innowa: remove a room in one step, shorter project reads, the 408 timeout, progress, more context (in aec-studio#211)

**A pipeline**
- R4 · Try Brief to Library on a real deck (planned)
- R76 · Hybrid render: a quick Blender render and product mask, then Krea enhance as a firm script with the firm's own Krea key
- R188 · Clash detection Script and an Issues add-on

**The Library**
- R1 · Propose test1's WC and basin to the Library when wanted · from project test1
- R199 · A room line with no wall: an open kitchen or a living-dining edge · from project Residence – house pack 1

**A setting**
- R8 · Optional: COPY_DIR=D:\aec in .env for the folder copy

**Other**
- R5 · Archive the old app (AEC Agent Studio 2)
- R9 · Fix or confirm the example model's P1 parameters; clean up the old app's runs/ helper files

## Recent sessions

### Session 57 · 2026-12-03 · The form maker (R213): forms made on a screen, checked, seen on a phone on a real project, drafted by Claude, saved or proposed
Forms are made and changed in the Library, not in JSON: what they record, how they look when shared and what they can do, checked as they are made and seen on a phone on a real project. Claude drafts one from words. A firm's own are saved by its owner and admins; BuilderPluss's are proposed as pull requests. Merged at the owner's word.

Done:
- Loaded context; discussed the form maker: where it lives, its steps, who saves, how BuilderPluss's own forms reach every firm.
- R213 noted with the owner's answers, then built (aec-studio#209, content#110): Library, Forms (a tile; Change and + New form on a project's Forms tab), the maker (draft from words or a copy; fields, options and colours, markers; layouts, tabs, blocks; sharing), the firm's look.
- Checked as it is made with the version it would be (new 1.0.0; fields changed: minor; else patch); a phone frame shows the real shared page on a real project, a preview that records nothing.
- Saving by the firm's owner and admins: the firm's own online; on a PC or BuilderPluss's own firm, proposed (proposals/forms/, proposals/looks/), which the content's proposals Action turns into a pull request.
- 654 tests pass on main. Online, the Studio picks it up by itself.
- Discussed what a form can do with the model (read it into fields, decide by rule, one record per thing, draw on the plan, propose changes, start work) and a status page for a PM (Status, Activity, Ask blocks; several projects): answers awaited.

Decided:
- Owner on who makes forms: "1. owner and admins".
- Owner on BuilderPluss's own forms: "2. explain", then "A" (proposed: a pull request only the owner merges, as Library proposals; a firm may offer its own the same way).
- Owner on the preview: "3. real proj"; on Claude drafting from words: "4. yes".
- Owner: "build r213", then "merge".

### Session 56 · 2026-12-03 · Locks and record history (R197), shared pages (R204–R208) become Forms (R209), the online Studio loads faster (R211)
A design option can be locked, and the As built copy is kept from site records only. People outside the app work in a project through a shared Form: its fields and its layouts, by a link or by sign-in, with exactly what it can do. Fixes made shared links open online and the Studio load faster. All merged at the owner's word.

Done:
- R197 (aec-studio#202, content#106): every design option can be locked; one per project kept from site records (only accepted corrections from a fromRecords playbook change it); Site recorder role; locking and accepting are the lead's; records keep every version and are withdrawn, never deleted.
- R204–R208 (aec-studio#204, content#108): shared pages by link or sign-in at /p/<token>, doing exactly what they can; nobody shares more than they have; locks hold; every action logged. Blocks, custom blocks after the owner's review, the firm's look; Site recording, Client review, Consultant files.
- R209 (aec-studio#207, content#109): add-ons and pages are one Form (forms/): fields plus layouts, each with a Share button; sharing switches its forms on; the Forms tab replaces Add-ons and Shared pages; tools form_list, form_share, form_stop; links already sent keep working.
- aec-studio#205: a shared page's script is served openly, so a link opens on the online Studio for someone with no account (it stayed at Opening…).
- R211 (aec-studio#206): app files carry a version stamp and go compressed; the Projects page went from 854 KB every visit to 296 KB once and 37 KB after.
- Staging put back on main (app and content; content by a new commit with main's tree, as a force push was refused). The claude.ai preview republished.
- The online Studio's pages seemed not to open: it was running and healthy; it opened for the owner and was slow, hence R211.
- Noted, not built: R187 IFC import and R188 clash detection with an Issues form remain open; a form maker in the Studio was suggested.
- 650 tests pass on main.

Decided:
- Owner on locks: "it should not get edited manually by the user that updates the record"; "Every design option shud have a lock option. One copy is getting updated using site records". Two questions unanswered: assumed approval by the lead, and records never overwritten or deleted.
- Owner: "a shareable page with defined permissions that connects to the Studio. Can be used for any other similar kinda"; "Both, chosen per page" (sign-in or link).
- Owner: "the invitee can do anything if defined. No restrictions. The page layout and ui is a content thing changes as per firm and as per work type"; "Blocks plus custom code"; "a link-only page do anything its definition allows".
- Owner: "why forms and pages can be one - pages componenets into forms itself with share buttoon"; "ok" to the name Form and several layouts in one form.
- Owner on speed: "it is working. but loading very slow", then "ok" to the fix.
- Merges at the owner's word: "Merge" (R197, R204–R208, R209), "merge 205", "merge 206"; "Ok update" and "Update anyway" for staging and the preview.

### Session 55 · 2026-12-01 · As-built work from first principles: grid lines (R180), beams column to column (R181), add-ons (R182), Site photos (R183), fittings (R184), reports (R185), playbooks (R186), IFC export (R46)
A hotel's model browser page started the question of bringing a planned model to as built. The build order was agreed and built in one day: grid lines, beams column to column, add-ons with Site photos as the first, fitting Objects, the compare and as-built scripts, the As built and Living model playbooks, and IFC export. All merged at the owner's word.

Done:
- Loaded context. Reviewed the hotel's model browser page and how far it fits the Studio; its one-off conversion to a native project is project work, in that project's note.
- R181 (aec-studio#189, content#98): a beam on a line of its own, column to column; Beam 1.2.0 and Ground beam 1.0.0.
- R180 (aec-studio#190): dimension lines by category: kept, grid (labels in bubbles, snapping, Layers), and the grid's dimensions worked out. Built on R179 (#188, from another chat), merged first.
- R182 (aec-studio#191): add-ons as content (addons/<id>/<version>.json): fields, on, shows; records beside the model, shared by design options; inspector, markers, an Add-ons tab, connector tools, exports.
- R183 (content#99): Site photos, the first add-on: photos, date, by, measurement, verdict (as planned, differs, not built, added on site).
- R184 (content#100): 13 fitting Objects (Electrical; WC, basin, faucet, floor trap, sink), covering R1.
- R185 (aec-studio#192, content#101): scripts may read design options and records; Compare two design options; As-built report.
- R186 (aec-studio#193, content#102): the As built and Living model playbooks, skill as-built-corrections, stage tool record_list, checks as-built-ready and model-sound.
- R46 (aec-studio#194): IFC4 export in JavaScript (no Python helper): spaces, every Placement as its class, the grid, site records; Export IFC and project_export ifc. On the hotel: valid in IfcOpenShell.
- 616 tests pass on main. Staging and the online preview were not updated.
- Discussed locking the chosen and As built design options and a site recorder role (not built).

Decided:
- Owner: "Features like this may grow. How to accommodate as per the firms requirements. Not as general app."; "Start declared-only": add-ons as content.
- Owner: "Let's have these lines as a category of dimensions lines"; dimension lines kept in the model: "Ok".
- Owner: "Playbook is to build as built model to maintain a living model against the chosen design option, model integration and clash detection. Not as single playbook, cab be divided as modular".
- Owner on the hotel: "Let's convert here in the claude and bring it as native json. No converters needed as it is one off."
- Owner: "merge all", "Merge", "Merge and build", "Merge all and do next", "Merge in orde and do r46", "Merge and say what has done till now for this outcome": each pull request merged at his word.

### Session 54 · 2026-12-01 · Drawing by hand with no model defaults (R177), the canvas panels tidied, Measure and Calibrate on the tool bar and the drawing scale chip (R178)
Questions on where units and wall justify live showed gaps when drawing by hand, so units, scale and walls from the Library came to projects with no template. The canvas panels were tidied: folded groups, actions under the name. Measure and Calibrate joined the tool bar, with a kernel scale step and the drawing scale as a chip. All merged at the owner's word.

Done:
- Loaded context. Answered where units are set, where the wall tool is (the Line tool, Draw as) and why justify was missing (walls on Object versions before R156).
- R177 (aec-studio#185): Units and Drawing scale shown with no template, the project's own (lookOf); the Line tool draws any line Object in the Library with Sits; library.list says sits; the inspector offers Move to the newest version for a wall with no justify.
- Canvas panels tidied (aec-studio#186): Model defaults folded into Walls and beams, Units and drawing, Setting out; Print beside the drawing scale; Canvas picker last and only with a choice; Delete, Match, Done under the name; Arrange and Why folded; folds remembered per browser.
- Explained Your layers: the project's own groups (an option, a phase, a trade); making and assigning them is a step, hiding and locking only this browser's view.
- R178 (aec-studio#187): Measure (M) with lengths, angles, total and area, changing nothing; Calibrate (K) with the distance typed in the panel, for a traced plan or the drawing; a kernel scale operation; the drawing scale chip on the tool bar.
- 581 tests and the GitHub browser checks pass on main. Staging and the online preview were not updated.

Decided:
- Owner on drawing by hand with no defaults: "Go ahead and build", then "Merge" (#185).
- Owner: "analyse the right and left panelitems - and look for redinancy and tidy up"; nothing removed, only folded or moved.
- Owner on Measure, Calibrate and the scale chip: "I ll go by ur suggestions on this": Calibrate scales a traced plan or the drawing, Measure stays temporary (keeping dimensions later), the 1:100 chip on the tool bar.
- Owner: "merge": #186, then #187 (rebased onto #186 first).

### Session 53 · 2026-11-29 · How walls sit and meet (R156), units, scale and tracing (R157, R159), the kernel study finished (R158, R160-R162), the Library as the firm's knowledge (R155), test fit for deep floors (R131)
The kernel study was carried through: walls say where they sit and how they meet, design numbers left the kernel, an Object can stand on another. Projects got units, a drawing scale and plans to trace. The Library gained a page for every piece of the firm's knowledge, changed where it is seen. All merged at the owner's word; staging and the preview updated.

Done:
- R156, R120 (aec-studio#169, content#89): justify (centre, left, right), corner (mitre, butt), priority and align as Object parameters; doors and windows sit in the wall's body; a wall lines up over the wall below by a relationship.
- R157, R159 (aec-studio#170, #172, content#90): lengths and areas in the project's units (mm, m, ft-in), a drawing scale and print sheet, a plan or PDF traced as a layer, calibrated, turned and straightened.
- R158 (aec-studio#171): curves held to the no-crossing rule (I4), labels their own rule (I14), one rule list I1-I14.
- R160 (aec-studio#174, content#92): design numbers out of the kernel into setOut (share 250, step 10, near 500); stands-on and lets-light; primers.js in parts (kernel/primers/); kernel/carry/ for what brings old models forward; cuts-floor-above and slab_above retired.
- R161 (aec-studio#175, content#93): a Setting out row in Model defaults; furniture.table-lamp, the first Object that stands on another; workplace templates 2.2.0 and fit-out 1.2.0 with the glazed walls that say lets-light.
- R162 (aec-studio#176, content#94): three walls meeting at angles honour butt; what stands on an Object starts at its top (lamp 1.1.0); Model defaults offers a newer version of the project's template.
- R155 (aec-studio#168 step 1, #176 step 2): the Library opens on what we design; shelves for How we build, Our standards, Codes we follow, How we work; each piece's page with what it depends on and what is made with it.
- R155 step 2, R163 (#176, content#94): change it where it is seen: floor to floor, the standards' sizes, module, setting out and scale, a building kind's rooms; one proposal makes the piece's next version and each template's, as one pull request.
- R131 (aec-studio#173, content#91): workplace test fit 4.0.0 puts rooms round the cores as well as the facade; on a rebuilt 63 by 75 m floor all 93 rooms placed (3.0.0: 63). Not run on the owner's DLF 9A project.
- Fixed on the way: a room's clear size was measured to the kernel's 230; it now reads the real wall the rules will put there (roomWallOf).
- 539 tests, smoke and canvas pass on main; staging and the online preview updated to app 2ebb3b6, content 21fcee5.

Decided:
- Owner on wall joins: "Rather than replacing, give as configurations like centre , left and right justifications"; "Object params is ok as u suggest"; "When two different objects meets(either top or side), face orientation is the params as like justification for similar objects."; "Ok build".
- Owner: "Ok build it. Also calibration, scale and uom settings are needed.", then "Yes. Build it"; on a traced plan: "Ok with it as a layer."
- Owner: "Do section 1 and then section 4" and "Merge and do next": #169, #170, content#89, #90, then #171, #172 merged.
- Owner on the five kernel items left: "Do 1,2,3,4,5"; then "Merge and build" (#174, content#92 merged; R161 built) and "Merge" (#175, content#93, #173, content#91).
- Owner on R155 step 2 and the three gaps: "Do this"; "Ok" to room kinds and smallest sizes first; "Do Merges as per the order": content#94, then #176.
- Rule kept: nothing in the Library changes in place. A piece changed where it is seen is a new version of it and of each template made with it; a piece or template with a change waiting goes first.
- Owner: "Update first and wrap up": staging and the online preview brought to main, then this record.

## Earlier sessions

- **52** · 2026-11-27 · Templates in three parts and a placing engine (R150), Structure it, Doors and windows, the Workplace typology (R153), a programme always (R151), levels from below (R152) — What the model defaults place became rules in the content, read by one placing engine. Templates are now a Typology, a Construction and Standards; Villa 2.0.0 builds an RCC frame house from lines and names. Scripts propose columns, doors and windows. A researched Workplace typology with variants and India codes followed, then a programme for every project and floors that start from the one below. All merged at the owner's word.
- **51** · 2026-11-26 · The project page as a dashboard and its options (R135 to R141), checks and relationships as rules (R142, R144), setbacks, levels and naming (R143, R145, R146), beams and cantilever slab (R147 to R149) — The project page became a dashboard with design options per programme option, imports and exports. Design rules left the code: checks, relationships between Objects, setbacks and level naming are now in the content. The kernel reads only each Object's own parameters. Beams along walls, beams by default and cantilever slabs followed. All merged at the owner's word; staging and the preview updated.
- **50** · 2026-11-25 · Programme and spaces side by side (R126), programme and design options with measures (R127 to R129), the canvas Programme tab (R130), dropped files and notes (R133, R134) — A floor drawn from claude.ai showed what checking against the programme lacked. Now the project page and the canvas light a programme line's rooms. A project holds programme options and design options, each measured on what its typology says. Files dropped in the chat say where they go, and every project keeps notes whoever works on it. All merged at the owner's word.
- **49** · 2026-11-24 · The Studio connector (R81), hosted skills (R118), cloud sessions removed (R119), runs that never stop halfway (R121 to R124), files through the connector (R125) — Claude in claude.ai now works in the Studio as the person, through the connector. Cloud sessions were found never to start and were removed at the owner's word: Innowa makes scripts and skills in its own chat. A run whose app step fails now passes it to Innowa, never lands on newer work, and the test fit reads real floor shapes and columns.
- **48** · 2026-11-24 · Script room-areas proposed — A no-token script that lists every room's net and gross area was written in the chat, tried on two projects and sent as a proposal for the owner to merge.
- **47** · 2026-11-23 · R116 done: Innowa writes plans, skills and scripts stand alone, plans that work are saved as playbooks, the fixed pipelines retire — R116 steps 2 to 4 were built and merged at the owner's word. Innowa writes a plan for an ask from skills and scripts, or picks a playbook that suits; a plan that changes the project or the Library waits for his OK; a plan that worked is saved as a playbook; scripts give layouts, reports or files; the old fixed pipelines and lone agents are gone.
- **46** · 2026-11-22 · R115 done (Innowa works playbook steps in the chat) and R116 begun: skills, scripts, tools and dynamic playbooks, with the owner's gates fixed in the app — Pipelines felt slow and narrow, so Innowa now works a playbook's steps itself in the chat, with the owner, instead of cold agents per stage. Office floor plan, Programme from a brief, Read a brief and Make an Object run this way. The owner then chose skills, scripts, tools and plans Innowa assembles over fixed pipelines (R116); step 1, the owner's gates in the app, is merged.
- **45** · 2026-11-21 · R110, R111, R112 done: a dragged Object follows the pointer, a new project from the canvas, requests answer at once and can be edited — The three small fixes noted on the PC were built in one pull request and merged at the owner's word. Dragging an Object on the canvas no longer lags, a new project is made from the canvas's project list, and noting a request no longer holds the app while GitHub is reached; requests can now be edited.
- **44** · 2026-11-21 · R114 done: the Library as a catalogue, placing and shortlists, Layouts with Keep or Break, templates in the Library — All four steps of R114 were built and merged at the owner's word. The Library opens as a catalogue with pictures made from each entry's 3D shape; a project's shortlist and the canvas's Place tool place from it; Layouts arrive with Keep or Break; templates now live in the Library. The online preview shows it all.
- **43** · 2026-11-21 · R113 done: Objects say how they behave (model 4.3) and zones; the online preview republished — The kernel's list of kinds went: every Library Object now says what it does, and every Placement has an Object, a generic one until it is swapped. Zones, the last part of R113, were built: a name and a use on a closed ring of lines, with what each covers worked out. All merged at the owner's word; R113 is done and the online preview shows it.
- **42** · 2026-11-20 · Objects on hosts merged (R113 step 3); the kernel holds no specifics; Fit to plot says in content what it reads — R113 step 3 was built and merged. Roles and meanings are gone: Library Objects are Placements on a node, a segment, a ring of lines or another Placement, and spaces carry their own name, use, number and values. At the owner's word the kernel was then emptied of specifics: plot, footprint and void are template uses, setbacks are set each time, and Fit to plot says in content what it reads.
- **41** · 2026-11-20 · The model from first principles (R113) and the Library as a catalogue (R114); line kinds and spaces as tag points merged — Room and slab were rethought from first principles: only nodes and segments are primers, spaces are worked out round a tag point, and Objects attach to hosts (R113). The Library becomes a catalogue of Objects, Layouts and Templates (R114). R113 steps 1 and 2 were built and merged; step 3, Objects on hosts, is next, in a fresh session.
- **40** · 2026-11-16 · Main, staging and the online preview made the same — The online preview was republished from main, and both staging branches were brought level with main. Staging has no extras of its own left: the records fix and the template-proposals workflow are on main now.
- **39** · 2026-11-16 · The workplace test fit merged; staging and the online preview updated; the older pull requests cleared — The workplace test fit (R109) was merged and staging and the online preview were brought up to main. The four older pull requests were then settled: one merged, two closed as out of date, one rebuilt on main and merged. Neither repository has an open pull request.
- **38** · 2026-11-16 · Kernel and canvas upgrade, layers, typologies (Villa, five workplaces), programme, kernel boundary; a workplace test-fit solver built from first principles — The kernel and canvas were upgraded (R89-R98), then layers, model defaults as typologies, a programme and five workplace templates with office Objects were added and merged (R99-R108). The kernel was held to its boundary: typology, programme and design sense live in Projects. Last, a workplace test-fit solver was built; it waits in app #117 and content #56.
- **37** · 2026-11-14 · Runs that belong nowhere merged; Claude sessions on the owner's PC; Make a scene, Render views, chains and Innowa conducting a job, tried on staging with Collab 01 — R79 was merged. Then a full Claude Code session on the owner's PC became a stage kind (R82), and on it Make a scene, Render views, chains and Innowa conducting a job were built (R83-R88). The Collab 01 deck ran through the chain and then as a conducted job on staging. All of it waits in PRs #97, #98 and content #46, #47.
- **36** · 2026-11-12 · Files, image review and Object detail merged; Read a brief replaces Brief to Library; runs that belong nowhere, Blender anywhere and the Studio connector planned — R78, R75 and R73 were built, tried on staging and merged with content #44. The detailed version is now a third form beside an Object, for renders only. Each pipeline does one job. Next: runs that belong nowhere with placing (R79), Blender jobs anywhere (R80) and the Studio connector (R81).
- **35** · 2026-11-12 · Model 4.0 objects, levels and legacy (R64-R67), easy floor-plan drawing (R68-R72), firm templates (R77), and staging fixes — R63, R64 and R65 merged and live; R66 step 1 merged and live. R66 steps 2-4, R67, R68-R72 and R77 are built, each in its own pull request (#81-#90, content #41-#43), and all on staging for the owner to review together. Staging could not record requests: fixed in #94.
- **34** · 2026-11-12 · Where the visualization pipelines fit in Studio, and files a pipeline makes reach the project on approval (R78) — The five pipelines were read against the three visualization phases: Brief to Library covers reading the deck, Fit to plot is the pattern for reading CAD, and Render views and Detail an Object are new. Files a pipeline makes reach the project only on approval, in a folder per pipeline (R78); R73, R75 and R78 are grouped and planned.
- **33** · 2026-11-12 · A visualization pipeline from a design deck: three phases documented as Studio pipelines, four requests noted (R73-R76) — The Collab 01 work (deck to 3D assets in Blender, an assumed layout, a 24 s quick render enhanced by Krea) was written up as a playbook of three Studio pipelines, Deck to 3D assets, Assemble layout and Hybrid render, each closed by an owner review. Studio fits as the orchestrator; four gaps were noted as requests.
- **32** · 2026-11-11 · The model becomes primers and meanings: R62's three layers shipped, then R63 (model 4.0) built and on staging — R62 shipped and runs on production: geometry, roles and Objects, with solvers in content and a Run tab on the canvas. R63 then made the kernel draw only nodes, segments and faces with their meanings. That is four stacked PRs plus content #35, all on staging and waiting for the owner's merge. Faces now form by themselves.
- **31** · 2026-11-10 · The Helper runs PC apps and firm scripts, a Docs tab, staging live, and Fit to plot (R60) — Firms' apps and scripts run on their own Helper (R21 step 2c); the Studio gained a Docs tab with guides for the platform and for firms, plus requests and offers to BuilderPluss; staging went live; Fit to plot fits the largest rectangle at any angle inside a plot's setbacks and draws it as the ground floor's outer walls, now deployed with the fixes from its first live run.
- **30** · 2026-11-09 · Hosted at studio.builderpluss.com, the Helper, organizations and roles, knowledge layers, staging and security — BuilderPluss Studio runs on the Hostinger server at studio.builderpluss.com; PCs connect out through the Helper with their own Claude; firms, workspaces, roles, guests, FDEs and platform roles are built from first principles, each firm with its own knowledge layer and Claude usage; a staging site and two-factor sign-in complete it (R20, R21 step 2a, R22, R56).
- **29** · 2026-11-08 · One kernel for 2D and 3D, BuilderPluss Studio and Innowa, the kernel split, agents that learn — The kernel became one schema for plan and 3D and then a design kernel with its own geometry engine; the app is BuilderPluss Studio with Innowa as its assistant; the canvas got a floating tool bar; and agents now learn from corrections, start from patterns and are measured by replayed briefs.
- **28** · 2026-11-06 · Runs anywhere, requests, context assembly, chat and plan polish, real curves, a Claude-like layout — Pipelines run in a project, the Library or the studio; requests are noted from any page and worked through; agents and the chat get assembled context; the chat takes files and drives runs; plans are drafted with real curves; the canvas is home, and app updates restart the server by themselves.
- **27** · 2026-11-03 · Library proposals: Project Objects reach the Library with one tap; the review setting and its button — Project Objects now reach the Library without a chat: the app suggests them, one tap sends a pull request, and projects switch to the Library version after the merge. The quick review setting is shown and changed from the Studio page by pull request.
- **26** · 2026-11-03 · Project discussions stay with the project: project notes; online preview kept current — Shared memory now holds only shared work: project chats keep a note with the project on the PC (app PR #12, merged), and the online preview was rebuilt twice from the latest main.
- **25** · 2026-11-02 · New project test1, a 1 BHK plan, furniture and kitchen/bathroom fittings — Created test1, drew an 8 m × 7 m 1 BHK, furnished it from the Library, then made 5 kitchen and bathroom fittings as Project Objects and placed them.
- **24** · 2026-11-02 · Phases 4, 5 and 6 built: Library, Pipelines, Files and Storage; online preview — All six phases are now on main: the Library with checked Objects, pipelines that run stages with checks and owner decisions (Brief to Library, Make an Object), Files and Storage; and an online preview artifact built from both repositories.
- **23** · 2026-11-02 · Canvas host slot: built-in canvas and Canvas13 as hosts (PR #6) — The Canvas page now has a host slot: the built-in canvas is its first host and Canvas13 its second, chosen with a picker; app PR #6 is open with its checks green, waiting for the owner.
- **22** · 2026-11-02 · Phase 3 built: Projects and the built-in canvas; every wrap-up a new session — Every wrap-up now records a new session (app, core, load skill); phase 3 is built: Projects (PR #4, merged) and the built-in plan and 3D canvas (PR #5, merged).
- **21** · 2026-11-02 · First project: a room on the ground floor — Created the first project in AEC Studio 6 and drew a 4 m × 3 m room on the ground floor, its space made from the walls.
- **20** · 2026-11-02 · First chat in AEC Studio 6: phase 2 confirmed live, wrap-up only — The first chat inside the new app found phase 2 (memory) merged and running on both repositories, and was wrapped up without other work.
- **19** · 2026-11-02 · AEC Studio 6: rebuilt from first principles; phase 1 merged, phase 2 (memory) in review — After stage 1 of the old app (automatic checks, follow main) the owner chose a rebuild: AEC Studio 6, eight managers around a mesh-light kernel, two repositories; phase 1 is merged and phase 2, sessions that record themselves, is in review.
- **18** · 2026-10-31 · Parity passed, delete library types, Types → Library, handover publishes outputs (B), library manager 0.3.0 live (C) — The parity test passed on the owner's data, the owner can now delete library types and the Types window is called Library, handovers publish outputs that orchestration routes (Request B), and library manager 0.3.0 was generated, released, fixed and synced into the Studio (Request C).
- **17** · 2026-10-31 · Sync library-manager 0.3.0 — Synced library-manager 0.3.0 to the Studio: panels/preview-additions@0.1.0 and pipelines/library-manager@0.3.0 created.
- **16** · 2026-10-31 · Fix REQ-038 version labels — Fixed version labels: library-manager 0.3.0, library agent 1.4.0. Sync blocked: preview-additions@0.1.0 panel and critics preview-only, housekeeping-reported missing from Studio.
- **15** · 2026-10-31 · Filing requests A, B, C — Fixed: REQ-006/007/008 restored to their original released state; new requests filed as REQ-036/037/038.
- **14** · 2026-10-31 · Discussion: topic to be set by owner — An empty discussion window; no work was recorded.
- **13** · 2026-10-30 · Library items get a 2D symbol and a 3D primitive; library manager, handover and orchestration redesigned — Every library type can now carry a parametric 2D symbol beside its 3D primitive, with a check that they agree, editing in the Types window and a one-click upgrade for existing types (merged at f14ea98 and 04d351c); the library manager, handovers and orchestration were redesigned as Requests B and C.
- **12** · 2026-10-30 · Canvas13 in the Studio; Layers and Levels; chat fixes — Bikal's Canvas13 renderers now run as a route 1 canvas in the Studio with Layers and Levels menus, and the chat no longer treats general questions or deleted projects as project work; all merged to main at f90fd61.
- **11** · 2026-10-30 · Chat, projects, freestyle and canvas slot rework — The Studio got a real chat, multi-pipeline and untitled projects, freestyle model editing with Claude credit, the built-in canvas on route 1 with a canvas slot, and a claude.ai-style Explorer; all merged to main at 5943c1f with parity 11/11.
- **10** · 2026-10-29 · Discuss mode in the app chat; Option 1 fix; corrected core — Added a Discuss mode to the app chat for brainstorming apart from jobs, fixed the Option 1 confusion, and rewrote the core briefing for the GitHub, local and Studio 2 setup.
- **9** · 2026-10-28 · Two PCs and associates: setup guide and Git workflow — Wrote a step-by-step guide for installing AEC Agent Studio 2 on a second PC and for associates sending changes through GitHub pull requests.
- **8** · 2026-10-28 · The app moves to GitHub; local install; Studio 2 on claude.ai — Moved the app to a GitHub repo with a local primary install and Studio 2 on claude.ai; froze the old artifact; split studio.js into 21 scripts with parity unchanged.
- **7** · 2026-10-26 · REQ-011 to REQ-022: families, handovers, the orchestrator chat — Session 7 released REQ-011 to REQ-022: Blender families, handover pipelines, Run here, quick start, canvas viewers, and the orchestrator chat that drives whole jobs, reads PDFs on the page and starts Claude sessions for Blender steps. REQ-031 (v66) folded the registry steward into the one Studio chat and moved Registry mode into the Studio frame. REQ-032 (v67): Generate as a Claude session, decisi
- **6** · 2026-10-23 · The Pipeline Registry merged into AEC Agent Studio — Session 6 merged the Pipeline Registry into AEC Agent Studio: one artifact, one database (registry in reg_ collections), the Registry as an in-place mode of the Studio page; the old Registry is a read-only archive.
- **5** · 2026-10-22 · Pipelines move into Claude sessions; shared engine; Python meshes — Session 5 trimmed the briefing, ran BED_01, wrote REQ-003, and moved pipelines into Claude sessions: a shared engine file for Studio and runner, Python meta/mesh for shapes, bakes, checks and stills, and a Studio that shows session-baked meshes (phases 1-4).
- **4** · 2026-10-20 · REQ-002; the registry becomes the truth for the Studio — Session 4 built REQ-002, made the registry the truth for the Studio with a stored sync runner, moved build-room and furnish-room into the registry, cleared old projects and code from the Studio, and reworked image upload into multi-image plan-or-reference questions in the Brief.
- **3** · 2026-10-19 · Library placing in 3D, explorer, pipeline panels, type editor — Session 3 added Library placing in 3D, a Finder-style explorer, pipeline UI as panels, a regrouped Studio, and a parametric type editor so new objects can be modelled before object-from-image is brought into the Studio.
- **2** · 2026-10-19 · Data model, library, folders; AEC Agent Studio on a graph model — Decided data model, library, folders and app; built AEC Agent Studio on a graph model with Plan, Graph and 3D views, local D:\aec sync, and one Library tool for placing everything.
- **1** · 2026-10-18 · Agentic AEC from first principles; the Pipeline Registry app — Worked out agentic AEC from first principles, seeded the registry from Build-from-Deck, and built the Pipeline Registry app with in-app Claude, a Build stage, next-step cards, a Discuss tab and session memory.
