---
title: Playbooks from first principles: outcomes with proofs, and a proper home for scripts and skills (for the platform)
audience: platform
order: 7
about: A proposal from a claude.ai chat (6 Dec 2026), not built and not yet agreed. Since Innowa works tools first (R215), a playbook is no longer the road. It should say what a job must reach and how that is proved, not how to do it; scripts and skills get pages of their own and a Run button. With an audit of the 16 playbooks.
---
# Playbooks from first principles

> **R355 (session 74): three kinds, each where it runs.**
> - **Playbook**: outcomes to reach on a project, each proved by a check or the lead's word; worked to with Innowa, in the chat, in any order.
> - **Workflow** (what was a playbook of steps): stages in a fixed order with the owner's decisions between; started, and run stage by stage (As built, Living model).
> - **Routine**: one skill or script, started and run by itself (make an Object, render views).
>
> A playbook's outcome may name the routines and workflows it is reached with (`uses: ["render-views", "as-built"]`); running one proves nothing by itself: the outcome's own proof decides. On the canvas, the **Run** tab starts any of the three on the design open and shows the playbooks it is worked to (the transfer's rounds among them). On **Playbooks → Runs**, every project worked to a playbook is listed with the routine and workflow runs; each opens its page: outcomes, the words kept, the steps of the log taken for it, Open on the canvas.


> **Built as R242 (6 Dec 2026): aec-studio#239 and content#136.** What differs from the plan below:
> - **Three playbooks are outcomes now**, not four: House concept pack, House working drawings, Office floor plan. **As built and Living model stay workflows** (R355: what was called a playbook of steps): their accepted draft is the only way into the design kept from site records (R197), and that gate lives in a run.
> - **The wrappers round one skill are kept as routines**, listed apart from playbooks: a session on a PC and the owner's keep still need a run. The three round one script (Test fit, Fit to plot, Library check-up) are gone; the script's page and Run stand in.
> - **The step-by-step run is not retired** (build order, step 6): scripts, routines, As built and plans for unattended work still use it.
> - **In House working drawings three outcomes are proved by a word** (structure, services, sizes and tags): no check reads them from the model yet.

A proposal written after a discussion with the owner (a claude.ai chat, 6 Dec 2026). **Nothing here is built, and nothing is decided except the two lines quoted below.** It is here for the owner to correct before anything is noted as a request.

- Owner: "need to overhaul the playbook from the first principle."
- Owner, on giving scripts a proper place in the Studio as part of it: "yes".
- Owner, on the words (outcome, proof, and Decision kept for a gate): "as u suggest".
- Owner, on who a playbook is for: "innowa is going to use the playbooks - not projects - innowa runs logs in the project may hsow which playbook it used". So a playbook is not attached to a project and is not started.
- Owner, on whose word proves what the model cannot show, on the playbooks to keep, and on building it: "go as per ur suggestions and build the request and build it".

## Where playbooks stand today

Since R215 (3 Dec 2026) Innowa and Claude chats work tools first: they read the ask, work out the route, read the skills that fit and call scripts. A playbook is given to them as an example (its name, what it is about, when to use it) and is started only when the owner asks for it by name. The owner's OK is asked per change, in the chat, by the app.

The freestyle checks (sessions 60 to 64) then showed the route that works: **Claude reads and judges, a script builds with no tokens, the owner picks.** A drawing became a model in about 5 minutes that way. No playbook took part.

What that left behind:

| What | Today |
|---|---|
| The 16 playbooks | Still written as rails: 60 steps, each with its tools, its instructions and its checks. Started by name, one still runs step by step. |
| Their decisions | 26 of the 60 steps. Six of them are not decisions at all but the owner's own work with a confirm button ("Draw the plot", "Draw the floors", "Draw the grid and structure"). |
| Their rules | 56, many said again and again: "work in whole millimetres" in seven playbooks, "say what you did at each step_done" in five. |
| Where a project stands | Known only inside a run, or in one chat's task list. Work done by hand, ahead of a step or in another chat is not seen. |
| Scripts | Ten in `solvers/`. Seen only as tiles in Library > How we work, with no page and no Run button. Five of them are named by no playbook step (Trace a plan, Structure it, Doors and windows, Compare two design options, House pack), so they are reached only by asking in a chat. |
| Skills | Fourteen. Listed in the same place; `trace-a-drawing`, the skill behind the fastest route there is, is in no playbook. |
| Lessons | The drill is built (R218); the content holds no lessons yet. |

## What only a playbook can say

One playbook file does six jobs today. Five of them have a better home:

| In a playbook today | Its home |
|---|---|
| How to do a step (the instructions) | A skill |
| Exact work | A script |
| What complete and right mean | The Standards and the checks (begun with R202) |
| Which tools a step may use | The app's own gates; Innowa picks tools by need |
| General rules (millimetres, undoable steps, say what you did) | The kernel and Innowa's own instructions |
| What changed between versions (kept in "about") | Git |

What is left, and is nowhere else: **a firm's way of taking one kind of job from the ask to what is handed over.** That is four things.

1. **When to use it:** the kind of job, what it needs to start, what it hands over.
2. **Outcomes, in order:** what must be true of the project, not what to do. "The programme is agreed", "the plot is set", "every floor is drawn", "the concept pack is complete".
3. **A proof for each outcome:** a check read from the project itself, with no tokens. The outcome is reached when its proof passes, whoever did the work, in whatever order, by hand, by Innowa or by a script.
4. **The owner's gates:** only where something is accepted, locked, issued or sent out.

Beside an outcome a playbook may name the skills and scripts that usually help. They are hints, not rails.

## What changes for the owner

- **A playbook is Innowa's, not a project's.** Innowa (or a Claude chat) reads the playbook that suits the ask. Nothing is attached to the project and nothing is started.
- **Innowa plans from what is not yet proved.** It reads the playbook as the job's goals, runs the proofs on the project as it is now, and proposes the next move. Nothing forces the order, and work done by hand or in another chat counts, because the proofs read the model.
- **The project's log says which playbook was used.** A step Innowa takes while working to a playbook carries its name and the outcome it was for, so the log and "Why is this here?" (R165) can show it.
- **Asked "where does this stand?", Innowa answers from the proofs:** each outcome reached, not yet, or waiting for you.
- **The owner's own work is a task, not a gate.** "Draw the floors" is an outcome with a proof (every level has rooms), shown as yours to do. A gate is kept for a real yes or no.
- **Fewer, shorter playbooks.** A playbook that is one script and a pick, or one skill and a keep, stops being a playbook (see the audit).

### The shape, on House concept pack

Today: 9 steps, 5 of them decisions, 8 KB. As outcomes:

| Outcome | Proof (a check on the project) | Whose | Helps |
|---|---|---|---|
| The programme is written from the brief | `programme-set` | Innowa | skill `write-programme` |
| **Gate: the programme is agreed** | the programme is confirmed | Owner | |
| The plot is set, with its front and setbacks | `plot-set` | Owner or Innowa | skill `read-site`, script Trace a plan |
| Every floor is drawn and furnished | every level has rooms; `model-sound` | Owner, Innowa or a script | Trace a plan, Structure it, Doors and windows |
| The plans meet the programme | `programme-met` | Innowa | |
| **Gate: the plans are accepted** | | Owner | |
| The concept pack is complete | `concept-pack-complete` (the Standards say what complete is, R202) | Innowa | skill `residential-pack`, script House pack |
| **Gate: the concept is accepted** (the design option is locked) | the design option is locked as accepted | Owner | |

Five of these proofs are checks today (`programme-set`, `plot-set`, `model-sound`, `programme-met`, `concept-pack-complete`); two are states the project already keeps (the programme confirmed, the design option locked); "every level has rooms" is a small new check. The playbook's four rules go: two are general, one is the Standards', one ("the owner draws") is a choice the owner makes in the chat, not a rule of the job.

## A home for scripts and skills

Tools first makes scripts and skills carry the work, so they need to be seen and started.

**A script's page** (from Library > How we work): what it does, what it needs before it can run (as proofs: Structure it needs every floor drawn), what it gives (layouts to pick, a report, files), its versions, and when it last ran and on what. **Run** on that page picks the project; the canvas's Run tab lists the scripts that can run on the open project, with the ones whose needs are not met greyed out and saying why.

**A skill's page:** what it is for, when Innowa should read it, what it gives, its versions. A skill is started by asking Innowa; the page offers "Ask Innowa to do this" on the open project.

**The gate stays the app's.** A script that gives layouts ends in the owner's pick; one that gives files, in a keep; a report needs none. That is already how the app treats them, so no playbook is needed round a single script or skill.

## The audit: 16 playbooks

| Playbook | What it is today | What it becomes |
|---|---|---|
| House concept pack | 9 steps, 5 decisions (2 are the owner's drawing) | **A playbook of outcomes** (above) |
| House working drawings | 8 steps, 4 decisions (3 are the owner's drawing) | **A playbook of outcomes**: structure set, openings and services placed, annotated, areas reported, working set complete; one gate, Issue the set |
| Office floor plan | 7 steps, 3 decisions | **A playbook of outcomes**: programme agreed, shell ready, a layout picked, programme met; gates: programme, accept |
| As built | 6 steps, 3 decisions (1 is the site team's recording) | **A playbook of outcomes**: ready to record, site recorded, corrections accepted, report made |
| Living model | 4 steps, 1 decision | **Folded into As built** as its later rounds: the same outcomes, with "since the last round" |
| Test fit a floor | 1 script and a pick | **The script's own page and Run** (Test fit a workplace floor) |
| Fit to plot | Read the plot, 1 script, a pick | **The script's own page and Run**, needing the plot set |
| Library check-up | 1 script | **The script's own page and Run** |
| Programme from a brief | 1 skill and a confirm | **The skill** `write-programme`; its confirm is the programme's own (the project page has it) |
| Read a brief | 2 skills | **The skills** `read-brief` and `match-needs` |
| Make an Object | 1 skill, keep, propose | **The skill** `make-object`; keep and propose are the app's |
| Detail an Object | 1 PC session and a keep | **The skill** `blender-detail`; the keep is the app's |
| Slides from a deck | 1 PC session and a keep | **The skill** `deck-slides` |
| Make a scene | A check, 1 PC session, a keep | One outcome of **a new playbook, Views from a deck** |
| Render views | 1 PC session and a review | One outcome of **Views from a deck**: slides kept, Objects detailed, scene kept, views reviewed |
| Propose to Library | The app's code, a review, a send | **The app's own operation**, as it nearly is; not a playbook |

Sixteen become **five**: House concept pack, House working drawings, Office floor plan, As built, Views from a deck. Three become scripts with a page and Run, five become skills with a page, one is the app's. (Settled below: four now; Views from a deck waits, and its two pieces stay as skills until then.)

Still to be written, because the freestyle route has none: an outcome list for **Drawing to model** (plan file read, Objects found, model built and picked, replayed as a test). It may be an outcome inside the house playbooks rather than one of its own.

## Build order, if agreed

1. **This doc, corrected by the owner.**
2. **Pages and Run for scripts and skills** (app). Useful by itself, and nothing else depends on the new format.
3. **Proofs on the project** (app): checks that today read a run's draft read any project, through one tool Innowa calls with a playbook's name (each outcome: reached, not yet, waiting for the owner); a step taken to a playbook carries its name in the log. Old playbooks still run as they do.
4. **House concept pack rewritten** (content) and tried on a real house, by hand and through a chat.
5. **The other four written, the eleven retired** (content), each wrapper going only once its script or skill page stands in for it.
6. **The old step-by-step run retired** (app), except where work runs with nobody watching (a plan, as R215 left it).

Each is its own pull request to main.

## Settled with the owner

- **An outcome the model cannot show** ("the site is recorded", "the client agreed", "the consultant's files are in") is proved by a person's word: Innowa asks in the chat, and the answer goes in the project's log with their name. A Decision (accept, lock, issue) is the project lead's; "this work is done" is anyone's who may work on the project, a site recorder's too for site records.
- **Four playbooks now:** House concept pack, House working drawings, Office floor plan, As built. Views from a deck waits: the four render pieces stay as skills, and a playbook is saved the next time such a job runs and works.
