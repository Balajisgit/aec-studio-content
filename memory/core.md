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
