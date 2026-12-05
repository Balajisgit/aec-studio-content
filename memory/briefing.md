# Briefing

_Generated from memory/core.md and memory/sessions/; do not edit by hand. Next session: 66._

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

Studio (phase 1: versions, updates, settings, Claude runtime) · Memory & Discussion (phase 2: the chat, sessions, briefing, decisions) · Projects and Canvas (phase 3) · Library (phase 4) · Pipelines, now Playbooks (phase 5; since R116: playbooks, plans, skills, scripts) · Files and Storage (phase 6, ready for hosting) · Apps (R239, 5 Dec 2026) · Docs. All six phases are built (2 Nov 2026).

- **Online preview:** artifact "BuilderPluss Studio" (claude.ai/artifact/TeL8fLtYta3eXyqe1jVMt6), built from both repositories with the app's tools/online/build.mjs and republished only when the owner asks (staging.studio.builderpluss.com likewise: not after every merge; owner, 24 Nov 2026); projects there are a sandbox in the browser, and chat, runs, files and storage need the PC.
- **Pull requests always target main** (no stacked PRs).

## Words

Library (the shared collection) · Object (one Library entry: parameters, a 2D symbol, a 3D primitive, materials; versioned, never changed in place) · Placement (an Object used in a project) · Need (what a brief calls for, before matching) · Playbook (a saved plan: steps by Innowa in the chat, scripts or the app, sessions on a PC, the owner's decisions; each says when to use it) · Plan (the steps Innowa writes for one ask; it waits for the owner's OK when it changes the project or the Library) · Skill (know-how a step follows, skills/<name>/SKILL.md) · Script (exact work with no tokens, in the content: gives layouts, a report or files) · Stage, Decision, Output (a playbook's steps) · Project Object (an Object kept in one project, id project.<name>@1.0.0, not yet in the Library) · Layout (several Objects arranged together, placed as one kept unit or broken into separate Objects; R114) · Template (a project's starting rules; in the Library since R114) · Shortlist (a project's pinned Objects and Layouts). Programme option (one of a project's programmes, A, B…; one is current; R127) · Design option (a full copy of a project's model, a project of its own under it, answering a programme option; R128) · Measure (what a design is compared on: the core set, the typology's, the project's; R129). Typology, Construction, Standards (a template's three parts: what it is for, how it is built, the firm's way; R150) · Codes (what a code asks, as checks and ratios, named by the standards; R153). The Library is a catalogue of Objects, Layouts and Templates. The word "type" is not used.

## Model defaults (R150 to R153)

A template names a Typology (uses, sizes, ratios, measures; a variant extends a base), a Construction (presets, placing rules, relationships, openings, levels) and Standards (naming, sizes by name, the Codes it works to), with its own few keys on top. The Studio's engines read them after every step, with no tokens: placing (on lines, edges, points, rooms, plates, hosts), relationships, checks (of a room, a pair, a floor, the building) and measures. Scripts propose what is a choice (Structure it, Doors and windows); Innowa draws the lines and names the rooms. Every project has a programme: as drawn until the owner confirms it. A new floor starts from the one below.

## The kernel (mesh-light)

The model stores intent, never triangles: nodes, segments (walls and others), openings on a segment at a station in mm, spaces as cycles of segments, Placements at a level, a segment or a node, analytical primitives, rare escapes. Integer mm, snap 5 mm, nothing stores a coordinate it can derive, provenance on every element, GlobalIds as uuid5 in IFC's form. Invariants I1–I11 run after every operation; a step that adds a failure is refused. Exchange format `model.json`, schema 2.0 (`kernel/model.schema.json`). JavaScript kernel; a Python helper comes later for IFC export. The kernel works each Object out from its own parameters only and holds no design rules (Session 51): how Objects stand on one another (relationships), the checks on a design, a plot's setbacks (an Object) and level naming are in the content, applied by the Studio.

## Drawing to model (sessions 60 to 62)

- **The route:** Claude or Innowa reads a drawing into a short plan file (skill `trace-a-drawing`), looks every Object up in one call (`library_find`: labels like D, MD, W, V and whole words only), the script `trace-plan` builds it with no tokens, and the owner picks it. Claude reads and judges; scripts build; the owner approves. A traced project follows its template for uses and rules only (`building: false`: nothing built by rule), and the drawing is laid under the plan (`underlay_put`) before the owner picks. The method is `docs/drawing-to-model.md`; the Library's side is `docs/library-plan.md` and `docs/library-audit.md`.
- **Kept right by tests:** traced drawings are test cases (`checks/drawings/`, replayed by `checks/validate.js`); the Library learns its gaps from use (`library_misses`).
- **One Object with choices, not look-alikes:** the Door and the Window carry a `type`, the bed a `size`, the sofa and kitchen counter a `return`; a card says an Object's `labels` and how it `stands`.

## Apps (session 65)

- **An app is a task harness declared in the content** (`apps/<id>/<version>.json`), not built into the Studio: what it is for, its skills and instructions, whether Claude's own web search and page fetch may be used in it, what it collects, and the blocks of its page. No code of an app's own runs. The Studio keeps one seam for all (the Apps manager); the thinking is `docs/apps-on-the-studio.md` (declared apps first; on a phone, Forms as a web app that works offline first, WhatsApp later).
- **A chat works in an app:** it belongs to the Library, takes the app's instructions, and is the only kind of chat given Claude's own WebSearch and WebFetch, with the app's blocked sites and its limits on one piece of work.
- **Finds:** pictures the Studio fetches from their links and keeps on the PC with their source, never in the shared content. Innowa looks at a find and says what it holds; plain code counts that against the Library (a label, a room name, a size, a choice, a new Object, each with its bar). The owner ticks which finds are kept, dropped or traced whole and which gaps are proposed.
- **The first app is Find floor plans** (Indian houses, no flats): searches built from a grid of plot, facing, bedrooms and floors. An app also has a page of its own (`/app/<id>`), the app alone, made of blocks loaded one by one, for anyone who signs in.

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
- R214 · Separate the factory from the Studio: BuilderPluss's own factory, and a smaller one for each firm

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

### Session 65 · 2026-12-05 · Apps on the Studio: a task harness as a declared app; Find floor plans built with web search for Innowa (R239) and a page of its own (R240)
A discussion on task harnesses became a doc and then the first declared app. Find floor plans lets Innowa search the web inside the app only, keeps the pictures on the PC, counts what they hold against the Library, and leaves the ticks to the owner. It also has a page of its own. All merged at the owner's word; no real web search has run through it yet.

Done:
- Loaded context twice (as session 62, then 65, the other threads having recorded 62 to 64); merged content#117 (the three docs) and aec-studio#208 (Architecture: the Studio and the factory) at the owner's word.
- Discussion: a task harness as an app on the Studio; declared apps before coded ones; an installable web app before a wrapped or native Android app; WhatsApp as the door for people who open nothing.
- docs/apps-on-the-studio.md (content#129): the idea, the owner's decisions, Forms as an offline web app as the first step, WhatsApp for later. Corrected before the merge: shared Forms already keep records without signal.
- First-app ideas talked through, none chosen: a snag list, a test fit and a budget for office interiors; My kitchen in a minute, decor from shop items, Your flat furnished and a TV wall for homes.
- Sample searches in the chat for Indian house plans, with a keyword list: plot size matched well, facing loosely; videos, shop listings and article pages were the usual misses.
- R239 (aec-studio#230, content#130): the Apps manager and page; apps declared in apps/; a chat that works in an app is the only one given Claude's own WebSearch and WebFetch (Helper 2i).
- R239: finds. The Studio fetches a picture from its link (never from inside the PC or its network), keeps it on the PC with its source, and refuses repeats, small pictures and blocked sites. Seven finds_ tools, for Innowa and the connector.
- R239: gaps counted by plain code (label 1, room 2, size 2, choice 2, new Object 3); the owner ticks finds (keep, drop, trace it) and gaps on the page. The Find floor plans app, its instructions and the find-floor-plans skill.
- R240 (aec-studio#231, content#131): an app's own page at /app/<id>, the app alone, made of four blocks loaded one by one; 7 files and 73 KB where the Studio's page took 59 files and 693 KB. Find floor plans 1.1.0 names its blocks.
- 716 app tests pass and the content check has 0 problems. Tried in a browser with the stand-in Claude only: this chat's Claude was not signed in, so no real web search has run through the app.

Decided:
- Owner: "merge now" (content#117, aec-studio#208).
- Owner: "what if a task harness is an app built on the studio/meta?", then "declared app. agree."
- Owner on the phone: "declared apps, firm icon, offline, someone who never opens a lap or any app even on the phone"; offline for "Few hrs"; reading and writing "Both"; what an outsider sends is confirmed by the firm ("Yes").
- Owner: "Let's first stick to form as webapp with offline capabilities. Whatsapp see later".
- Owner: "Write this app discussion as a doc not request", then "merge" (content#129), after "do" (the correction).
- Owner on a first app: "Suggest one task, one vertical, less token, clean outcome, always", "Commercial office interiors sector", "Task should be a generative in nature"; then "consumer grade, insta friendly campaign, one task, one output, primer/lead for a transaction. Residential sector".
- Owner on the Library app: "test cases and to enrich lib", "indian houses and flats", "a separate declared app with innowa", then "do only floorplan search - no flat search. also first list key words".
- Owner on search: "open web search needed", then "no new services - claude itself has web search - lets use this for innowa".
- Owner: "make it as req and build it as an app" (R239), then "merge" (aec-studio#230, content#130).
- Owner: "make the app page - say for this app as a fresh shareable page with easily loadable componenets - so that loads withpout other things of the studio" (R240), then "merge" (aec-studio#231, content#131).

### Session 64 · 2026-12-05 · R237 fixed and merged: the model defaults settle once within a step; a fifth freestyle check (20 x 40 ft house) traced into the Studio in one step
R237, the last request of the build order R223 to R238, was reproduced on the kept 15 x 50 ft house, fixed and merged at the owner's word. A new drawing (a 20 x 40 ft two-floor house) was then traced with the trace-plan script through the connector: about 12 minutes to read it, 2 minutes and no tokens to build it in the Studio.

Done:
- R237 (aec-studio#229): the rounds of the model defaults, with the relationships inside them, are worked out on a copy and come back as the fewest steps that give the same model (netSteps); if the shorter list does not give exactly the same model, the rounds are kept as they ran.
- Checked on the 15 x 50 ft house drawn one operation at a time on Villa 2.7.0: things touched more than once in a step went from 160 to 13 (a wall replaced by a parapet or railing on its line); the log holds 590 operations, not 744; the finished model is the same.
- App tests: 706 of 706 pass (two new, r237-settle-once); GitHub's checks passed; about 3.5 ms more per step on that house.
- Freestyle check new 5 (a 20 x 40 ft house, two floors), in a chat that reaches the Studio: one plan file, one run of trace-plan 1.3.0, one pick. 19 spaces, 56 walls and parapets, 25 doors and windows with all 10 swings set, 35 items, nothing unplaced, no rule broken.
- The plan file was tried first on a local copy of the app with the same script and the Library as scripts get it (forScripts); the Studio's run then gave the same numbers. Three things were put right before it was sent: a hob's side, a sofa's direction, a stair's length.
- The project's own notes (what was read into the drawing, what differs) are kept in the project, not here.

Decided:
- Owner: "Do this and then ll chk new plan" (R237), then "Merge" (aec-studio#229).
- Owner: "Do this" (the 20 x 40 ft drawing), then "create this plan in studio using connector": taken as his OK to the plan and to placing it, with his words kept on both.
- Owner: "Why not kept at studio": a plan that changes a project waits for his OK even after he asked for the work in the chat.

### Session 63 · 2026-12-04 · The build order finished: templates in two parts, lessons that become rules, playbook wiring checked (R231-R234); only R237 left
The rest of the build order for R223 to R238 was built and merged at the owner's word, with the small gaps noted in session 62. Every request of the order is done except R237, which needs the Studio's log. The owner then asked to check a new plan; this chat cannot reach the Studio, so that check starts in a fresh chat.

Done:
- R232 (aec-studio#226): a project can follow a template for its uses and rules only (overrides.building: false; project_create building: false; a tick in the canvas's Model defaults). Tried on the real Villa: nine rooms in one step, nothing placed by rule.
- R234 (aec-studio#227): the lesson drill marks a correction that keeps coming back; a proposed lesson may say its home (a script rule, a Library setting or a check) and its test, and is then noted as a request as well as kept as text.
- R233, second half (content#127): all sixteen playbooks measured (1 to 7 KB each, thin already, wired right); checks/validate.js now checks that a candidates script is followed by a pick.
- R231, second half (content#127): no new feature; the Consultant files form shared as a link already takes files into a project, and the tracing skill now says to use it for a picture too large for a chat.
- aec-studio#228: the requests tool's settle sees squash merges (a first line ending "(#N)"); mirroring a selection sets each point Object's mirror and turns it to match.
- content#128: docs/drawing-to-model.md brought up to date; the wash basin and sink stand with their backs to a wall (their +y side, as the WC's); layout.toilet-set 1.0.1 turns the basin to match.
- With all of it on main: 704 app tests pass, the content check has 0 problems, the house replays 14 of 14.

Decided:
- Owner: "Continue the rounds" (after session 62's wrap-up).
- Owner: "Merge and continue building" (aec-studio#226, #227, content#127), then "Merge" (aec-studio#228, content#128).
- Owner: "Shall we chk a new plan now?", then "Wrapup": the check of a new plan is next, in a chat that can reach the Studio.

### Session 62 · 2026-12-04 · The build order built: tracing rounds 1 and 3, the Library audit and its rebuild (R223-R231, R233, R236, R238)
Most of the build order for R223 to R238 was built and merged at the owner's word: nine app and nine content pull requests. The trace-plan script now sets door swings, places stairs by their start, stands furniture against walls and places room sets. The Library was audited and rebuilt for house drawings: right answers on 92 names went from 44 to 90.

Done:
- Round 1 (content#118): trace-plan 1.1.0 sets door swings from the room a door opens into (R223) and checks counts and sizes against the drawing (R225); skill trace-a-drawing; the 15 x 50 ft house kept as a replayed drawing in checks/validate.js (R226); Innowa's instructions (R235).
- R233, first half (aec-studio#217): a plan with a candidates script followed by a confirm instead of a pick is refused before it runs. R238 (aec-studio#218): a long edit step answers short; the traced house went from 49 KB to 3 KB.
- R224 (aec-studio#219, content#119): mirror: true flips any Object at a point, with a Mirrored tick on the canvas; trace-plan 1.2.0 places a stair by its start, the way up and its turn.
- R236 (aec-studio#220): a stair's opening goes in the slab over the stair, as lines that form no space, and follows the stair; the two loose lines were reproduced on the house and are cleaned up at a project's next step.
- The Library audit (content#120, docs/library-audit.md): 80 Objects and 5 Layouts; of 92 names from a house drawing, 44 found right, 12 "all words" but wrong, 18 near, 18 none.
- R228 names and labels (aec-studio#221, content#121): library_find matches a label (D, MD, W, FR) only to labels on cards and words only as whole words of an Object's own names; misleading other names taken out.
- Variants (content#122): door.single-leaf 1.3.0 "Door" (single, double, sliding, folding; timber or glass), window.casement 1.3.0 "Window" (casement, sliding, fixed, louvre, ventilator; grill), bed sizes from 1850 long, wardrobe to 3600.
- R227 (content#123): sixteen Objects: bedside table, dressing table, console table, floor lamp, rug, pooja unit, washing machine, Indian WC, shoe rack, swing seat, planter, crockery unit, AC unit, compound wall, sump, loft.
- content#124: a return makes the sofa and the kitchen counter an L; one Shower (cubicle or screen); a hob; room sets Toilet set, Dining for 6, Master bedroom.
- R228 placement rules (aec-studio#222, content#125): scripts are given each Object's limits and how it stands, and the room sets; trace-plan 1.3.0 stands furniture with its back to a wall, places a room set by one line and lists a size that does not fit.
- R229 (aec-studio#223): what the lookup does not find is kept and listed (library_misses, the Library's dashboard). R230 (aec-studio#224): a room's name is drawn clear of walls and furniture; the test house's sheet C-02 approved with it.
- R231, first half (aec-studio#225, content#126): underlay_put lays the traced drawing under a level by two known points, so the owner sees the model over it when he picks.

Decided:
- Owner: "merge and continue building" (content#118, aec-studio#217, #218), then "Merge" (aec-studio#219, content#119, aec-studio#220).
- Owner: "Round 2 start", then "Yes to all" to the audit's six questions: one Door and one Window with choices; retire the five older room finishes; move the fridge, showers and lights to their right kinds; widen the limits; leave the office merges for later; the missing list as it is.
- Owner: "Merge and continue" (aec-studio#221, content#120, #121), then "merge for content#122 and continue for the missing items".
- Owner: "Merge and continue" (content#123, then content#124), then "Merge in order and continue" (aec-studio#222, content#125).
- Owner: "Merge and continue" (aec-studio#223, #224), then "Merge and wrap up" (aec-studio#225, content#126).

### Session 61 · 2026-12-04 · The build order for R223-R238 starts: all four rounds, Round 1 first
Context was loaded and the build order agreed in session 60 was read back to the owner. He asked for it to be noted as started and for all of it to be built, round by round. Nothing was built in this session; the building is the next session's work.

Done:
- Loaded context (session 61); both repositories on main. content#117 (the three docs) and aec-studio#208 (Architecture: the Studio and the factory) were open.
- Read the build order for R223-R238 back to the owner, as agreed in session 60.
- Noted the start of the build order: all four rounds, in order.

Decided:
- Owner: "build order?", then "wrap up again with a note of starting the build order and then start building all".

## Earlier sessions

- **60** · 2026-12-04 · Drawing to model in five minutes: plan file + trace-plan script (R220), batch Library lookup (R221), follow a merge now (R222), and the plans that follow — Four freestyle checks traced the owner's drawings through the connector. Hand-written edit steps took 18.5 minutes. A plan file written by Claude, turned into the model by the trace-plan script with one pick, took 5 min 7 s on a new drawing with furniture. The lessons are written up in three docs (content#117) and requests R223 to R238.
- **59** · 2026-12-03 · Room, floor and slab as separate Objects (R210), the plot in Layers (R212), and two fixes found on the way — The two requests the owner noted in the app on the first house project were worked through. The plot is its own group in the canvas's Layers. Floors are their own kind of Library Object, placed by new constructions and templates, apart from the room and the slab. A room's floors no longer count a plot's setbacks. All merged at the owner's word.
- **58** · 2026-12-03 · Innowa without playbook rails (R215): tools first, OK per change, chats sorted with task lists; the brief (R216), outputs (R217), lesson drill (R218), tool fixes (R219) — Playbooks felt limiting, so Innowa and Claude chats now work tools first, with playbooks as examples. A change waits for the owner's own words, chats are sorted with task lists, and every project has a brief filled from words and files. Outputs say what they were made from, a lesson drill runs on request, and tools were smoothed. All merged at the owner's word.
- **57** · 2026-12-03 · The form maker (R213): forms made on a screen, checked, seen on a phone on a real project, drafted by Claude, saved or proposed — Forms are made and changed in the Library, not in JSON: what they record, how they look when shared and what they can do, checked as they are made and seen on a phone on a real project. Claude drafts one from words. A firm's own are saved by its owner and admins; BuilderPluss's are proposed as pull requests. Merged at the owner's word.
- **56** · 2026-12-03 · Locks and record history (R197), shared pages (R204–R208) become Forms (R209), the online Studio loads faster (R211) — A design option can be locked, and the As built copy is kept from site records only. People outside the app work in a project through a shared Form: its fields and its layouts, by a link or by sign-in, with exactly what it can do. Fixes made shared links open online and the Studio load faster. All merged at the owner's word.
- **55** · 2026-12-01 · As-built work from first principles: grid lines (R180), beams column to column (R181), add-ons (R182), Site photos (R183), fittings (R184), reports (R185), playbooks (R186), IFC export (R46) — A hotel's model browser page started the question of bringing a planned model to as built. The build order was agreed and built in one day: grid lines, beams column to column, add-ons with Site photos as the first, fitting Objects, the compare and as-built scripts, the As built and Living model playbooks, and IFC export. All merged at the owner's word.
- **54** · 2026-12-01 · Drawing by hand with no model defaults (R177), the canvas panels tidied, Measure and Calibrate on the tool bar and the drawing scale chip (R178) — Questions on where units and wall justify live showed gaps when drawing by hand, so units, scale and walls from the Library came to projects with no template. The canvas panels were tidied: folded groups, actions under the name. Measure and Calibrate joined the tool bar, with a kernel scale step and the drawing scale as a chip. All merged at the owner's word.
- **53** · 2026-11-29 · How walls sit and meet (R156), units, scale and tracing (R157, R159), the kernel study finished (R158, R160-R162), the Library as the firm's knowledge (R155), test fit for deep floors (R131) — The kernel study was carried through: walls say where they sit and how they meet, design numbers left the kernel, an Object can stand on another. Projects got units, a drawing scale and plans to trace. The Library gained a page for every piece of the firm's knowledge, changed where it is seen. All merged at the owner's word; staging and the preview updated.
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
