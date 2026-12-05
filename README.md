# BuilderPluss Studio — content

Everything BuilderPluss Studio shares that is not code: pipelines, agents, skills, checks, panels, solvers; the Library (Object entries and materials); canvas setups; settings; session memory, briefings, decisions and lessons.

- The app is in [Balajisgit/aec-studio](https://github.com/Balajisgit/aec-studio). Both PCs pull this repository; project work stays on each PC.
- **Definitions** (pipelines, agents, checks, Library Objects, canvas setups) change by pull request; automatic checks run; only the owner merges.
- **Records** (session memory, decisions, lessons, Library proposals, settings requests) are committed directly by the app. A Library proposal or a settings request becomes a pull request by itself (`.github/workflows/library-proposals.yml`, `settings-requests.yml`); only the owner merges.
- Heavy Object assets (meshes, images) are not stored here: an entry refers to them by content fingerprint (sha256); the files live on the PC, later in R2.

See `docs/architecture.md` in the app repository for the whole design.

## Layout

```
pipelines/<id>/<version>.json     playbooks (R242): a playbook of outcomes says when to use it (useWhen), what it needs and gives, and its outcomes
                                  in order: {id, name, proof, by?, decision?, question?, skills?, scripts?, notes?}; a proof is checks read from the
                                  project ({check} or {checks}) or a person's word ({word: anyone | lead}); it is not started: Innowa works to it.
                                  routine: "skill:<name>" marks a file that is the way one skill is run (a session on a PC, the owner's keep), not a playbook.
                                  Playbooks of steps (As built, Living model, the routines) are the older shape: the scopes they run in, stages (an agent or code), outcomes, checks and decisions
agents/  skills/  solvers/  panels/
checks/definitions/               check definitions with their pass and fail cases
library/objects/<contract>/<version>.json   Library Objects: their kind (a word), what they do (behaves: band, holds-openings, opening, way-through, stops-bands, cuts-floor-above; R113), parameters and limits, 2D symbol, 3D primitive (formulas of the parameters); <kind>.generic is the one a Placement gets until it is swapped
library/objects/<contract>/catalogue.json   an entry's catalogue card (R114): line, uses (template use ids), typology (villa, workplace), ifc, keywords; how people find it, not versioned
library/layouts/<contract>/<version>.json   Layouts (R114 step 3): several Library Objects arranged together, each at a point: {id: layout.<name>@x.y.z, name, items: [{object: id@version, at: {x, y}, rotation?, z?, params?}]}; its catalogue.json beside it
library/templates/<id>/<version>.json      model defaults (R68; in the Library since R114 step 4, ids unchanged), one per typology (R100: villa; R103: workplace-tech, -corporate, -coworking, -contact-centre, -studio): its spaces (the uses a room may have, each with the
                                  firm's smallest area and side, whether it needs a window, is wet, is open; uses kept apart), draw-as presets,
                                  rules (outer and inner walls, every room a floor finish, every floor plate a slab), the usual openings and floor height;
                                  library/templates/default.json names the one new projects follow; library/templates/proposals/: new templates, new versions
                                  and a new default proposed from the app (R77), which the template-proposals Action turns into pull requests the owner merges
                                  R150: a template may instead name three parts (typology, construction, standards) and keep only its own on top:
library/typologies/<id>/<version>.json   what a building is for: spaces (uses, sizes, apart, ratios), measures, checks (R150)
library/constructions/<id>/<version>.json how it is built: presets, rules (faces, place: the placing rules), openings, levels,
                                  relationships, checks (R150; rcc-frame-brick: walls on room lines, beams, parapets, railings, lintels)
library/standards/<id>/<version>.json    the firm's way: naming, module, sizes (named mm a construction reads as $name) (R150)
                                  R153: a typology may extend another (Workplace: tech on Workplace); standards name the codes they work to
library/codes/<id>/<version>.json        what a code asks, as checks (of a room, a floor, the building) and ratios: india-nbc-2016 (R153)
library/tree.json                 the Library's browse tree (R114): categories by what a thing is for, each listing its products (a contract, or {name, line?, choices: [contracts]}); unlisted keeps the generic ones out; anything else unplaced shows under More
library/origins/<contract>/<version>.json   where each Object came from (a project, a pipeline run, the starters); written by the Action with the Object
library/materials/<id>.json       how a finish is shown in 3D (R92): its id a part's slot (wood, metal, glass) or a kind (wall, slab); {id, name, color, roughness?, metalness?, opacity?, about?}; a firm adds its own in its layer
forms/<id>/<version>.json         Forms (R209, were addons/ and pages/): what is recorded (fields; on: element, level, project; shows:
                                  inspector, markers, card; folder for photos) and how it is shared with people outside the app
                                  (layouts, each tabs of blocks the app gives: text, plan, 3d, sheets, record-form, records, report,
                                  decisions, upload, comments, checklist, files, custom; can: see, comment, records(:<form>), upload,
                                  decide, run, edit; access: people, link; opens: shared, kept-from-records, preferred; replaces: the
                                  pages from before R209 whose shares it opens). Records are kept beside the model.
forms/<id>/blocks/<name>.html     a form's custom block (R206): its own HTML and script, run apart, calling the form's actions only;
                                  used once the owner accepts that version in the Studio
apps/<id>/<version>.json          Apps (R239): a job set up for Innowa, declared here, with no code of its own. What it is for; skills (in
                                  skills/); instructions (a .md in its folder); web: whether Claude's own web search and page fetch may be
                                  used in the app's chats, the sites not read (blocked) and the limits on one piece of work (caps); finds:
                                  what it collects from the web (what; the grid a find is filed on, each entry's values with how people
                                  write them; the words every search ends with, takes in turn and leaves out; the smallest picture kept;
                                  bars: how many finds a gap is seen in before it is proposed). Finds are kept on the PC, never here.
                                  page (R240): the blocks of the app's own page (/app/<id> in the Studio), in order: grid, finds, gaps, chat.
look/firm.json, look/<logo>.svg   how shared pages look (R207): name, accent, ink, paper, chip, font, logo; a page may change it
requests/R<4 digits>.md   the owner's requests for the shared work (the app, a pipeline, the Library, a setting), noted from any page; files added to one in requests/files/R<n>/
library/proposals/<contract>@<version>.json   Project Objects the owner proposed (records from the app); an Action opens a pull request for each
canvases/<id>.json                canvas setups
memory/sessions/<number>.md       one file per session, written by the app (phase 2)
memory/briefing.md                generated from the sessions
lessons/<id>.json
requests/settings/<path>.json      a settings change the owner asked for in the app (a record); an Action opens a pull request for it
docs/<id>.md                      guides shown on the app's Docs page; each says its audience (platform: BuilderPluss's own; firms: everyone)
scripts/<name>/<version>.js       platform scripts (with a manifest .json) that run on PCs' Helpers; a firm's own live in its layer
solvers/<id>/<version>.js          a solver (R62): solve(input, geo) gives candidates from a model's spaces and Placements (as geometry); with its manifest <version>.json; runs on the server, locked down
                                   (its manifest's reads, R109: "project" also gives it the project's typology, planning module and programme; "library" the Library's Objects by name)
settings.json                     shared settings: models per tier; library.review (quick review of Library proposals: off, unsure, always)
checks/validate.js                this repository's automatic check
```
