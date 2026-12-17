// checks/validate.js — the content repository's automatic check: every JSON file parses, settings.json has the right shape,
// and nothing sits outside the agreed layout. Run on every pull request; run by hand with: node checks/validate.js
import { factProblems } from "./facts.mjs";
import { stepProblems } from "./forms.mjs";
import { roleTypeProblems } from "./roles.mjs";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { settingProblem } from "./settings.mjs";
import { replayDrawings } from "./replay-drawings.mjs";
import { appProblems } from "./apps.mjs";
import { siteProblems, cleanContent, fill } from "./site.mjs";
import { KINDS as PROPOSAL_KINDS, recordProblems } from "../.github/scripts/proposals.mjs";

const root = join(fileURLToPath(import.meta.url), "..", ".."), problems = [];
const TOP = new Set(["pipelines", "agents", "skills", "checks", "solvers", "panels", "library", "canvases", "memory", "lessons", "requests", "docs", "scripts", "proposals", "forms", "apps", "roles", "look", "settings.json", "README.md", "package.json", ".github", ".gitkeep"]);
for (const n of readdirSync(root)) if (!n.startsWith(".git") && !TOP.has(n)) problems.push(`${n}: not part of the content layout (see README.md)`);
const walk = (d) => { for (const n of readdirSync(d)) { if (n === ".git" || n === "node_modules") continue; const f = join(d, n); if (statSync(f).isDirectory()) walk(f); else if (n.endsWith(".json")) {
  try { JSON.parse(readFileSync(f, "utf8")); } catch (e) { problems.push(`${relative(root, f).split(sep).join("/")}: not valid JSON (${e.message})`); } } } };
walk(root);
try { const s = JSON.parse(readFileSync(join(root, "settings.json"), "utf8")); const m = s.models || {};
  for (const k of ["quick", "default", "complex"]) if (typeof m[k] !== "string" || !m[k]) problems.push(`settings.json: models.${k} must be a model name`);
  const lr = (s.library || {}).review; if (lr !== undefined && settingProblem("library.review", lr)) problems.push(`settings.json: ${settingProblem("library.review", lr)}`);
} catch (e) { problems.push(`settings.json: ${e.message}`); }
// memory/sessions/<4 digits>.md: front matter with number (matching the file name), date and title; a headline; Done, Decisions, Open
const sessDir = join(root, "memory", "sessions");
try { for (const n of readdirSync(sessDir)) { if (n === ".gitkeep") continue; const rel = `memory/sessions/${n}`;
  if (!/^\d{4}\.md$/.test(n)) { problems.push(`${rel}: session files are named with 4 digits, e.g. 0019.md`); continue; }
  const t = readFileSync(join(sessDir, n), "utf8").replace(/\r\n/g, "\n"), fm = /^---\n([\s\S]*?)\n---\n/.exec(t);
  if (!fm) { problems.push(`${rel}: no front matter`); continue; }
  const meta = Object.fromEntries(fm[1].split("\n").map((l) => /^([a-z]+):\s*(.*)$/.exec(l)).filter(Boolean).map((m) => [m[1], m[2]]));
  if (Number(meta.number) !== Number(n.slice(0, 4))) problems.push(`${rel}: number ${meta.number} does not match the file name`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date || "")) problems.push(`${rel}: date must be YYYY-MM-DD`);
  if (!meta.title || meta.title.length > 200) problems.push(`${rel}: title is missing or longer than 200 characters`);
  for (const sec of ["Done", "Decisions", "Open"]) if (!new RegExp(`^## ${sec}$`, "m").test(t)) problems.push(`${rel}: no "## ${sec}" section`);
} } catch (e) { if (e.code !== "ENOENT") problems.push(`memory/sessions: ${e.message}`); }
// library/objects/<contract>/<version>.json: the id matches the path, and the parts every Object needs are there; an Object on
// a segment (R64) says the length of line it fits. Its role is its kind: what it behaves as (R113: there are no meanings).
// (The full check, 2D symbol and 3D primitive agreeing at every parameter case, runs in the app: Library page, checkObject.)
// What an Object may say it does (R113: the app's kernel knows these behaviours and names no kind).
// (R160: lets-light and stands-on are new; cuts-floor-above is a word from before, still read on the versions that say it.)
const BEHAVIOURS = ["band", "holds-openings", "opening", "way-through", "stops-bands", "spans-host", "lets-light", "stands-on", "stands-under", "cuts-floor-above"], WORD = /^[a-z][a-z0-9-]*$/;
const objDir = join(root, "library", "objects");
try { for (const c of readdirSync(objDir)) { if (c === ".gitkeep") continue; const cd = join(objDir, c);
  if (!statSync(cd).isDirectory()) { problems.push(`library/objects/${c}: Objects live in a folder per contract`); continue; }
  for (const v of readdirSync(cd)) { const rel = `library/objects/${c}/${v}`;
    // R73: an Object version's detail beside it (records of its detailed files, for renders only)
    if (/^\d+\.\d+\.\d+\.detail\.json$/.test(v)) { let dd = null; try { dd = JSON.parse(readFileSync(join(cd, v), "utf8")); } catch { continue; }
      if (!existsSync(join(cd, v.replace(".detail.json", ".json")))) problems.push(`${rel}: a detail sits beside its Object version, and ${v.replace(".detail.json", ".json")} is not there`);
      if (!dd || !Array.isArray(dd.files) || !dd.files.length || dd.files.some((f) => !f || !f.name || !/^[a-f0-9]{64}$/.test(String(f.sha256 || "")) || !["assets", "pc"].includes(f.kept))) problems.push(`${rel}: detail.files lists each detailed file with its name, sha256 and where it is kept (assets or pc)`);
      continue; }
    if (v === "catalogue.json") continue; // its catalogue card (R114), checked below
    if (!/^\d+\.\d+\.\d+\.json$/.test(v)) { problems.push(`${rel}: name each version like 1.0.0.json`); continue; }
    let o; try { o = JSON.parse(readFileSync(join(cd, v), "utf8")); } catch { continue; } // reported above
    if (o.id !== `${c}@${v.slice(0, -5)}`) problems.push(`${rel}: id must be ${c}@${v.slice(0, -5)}`);
    if (o.contract !== c) problems.push(`${rel}: contract must be ${c}`);
    if (!o.name) problems.push(`${rel}: name is missing`);
    if (!WORD.test(String(o.kind || ""))) problems.push(`${rel}: kind is its word, lower case with hyphens (wall, sliding-door, sofa)`);
    if (o.role !== undefined || o.meaning !== undefined) problems.push(`${rel}: role and meaning are gone (R113): it says its kind and what it does (behaves)`);
    if (!Array.isArray(o.behaves) || o.behaves.some((b) => !BEHAVIOURS.includes(b))) problems.push(`${rel}: behaves lists what it does, from ${BEHAVIOURS.join(", ")} ([] for none)`);
    else { const on = o.on || "node", has = (b) => o.behaves.includes(b);
      if ((has("band") || has("holds-openings") || has("opening") || has("spans-host")) && on !== "segment") problems.push(`${rel}: band, holds-openings, opening and spans-host are for an Object on a line (on: segment)`);
      if (has("spans-host") && (has("opening") || has("band") || has("holds-openings"))) problems.push(`${rel}: spans-host runs a wall's whole length: it is not an opening or a band (R147)`);
      if ((has("stops-bands") || has("cuts-floor-above") || has("stands-on") || has("stands-under")) && on !== "node") problems.push(`${rel}: stops-bands, stands-on and stands-under are for an Object at a point`);
      if (has("stands-on") && has("stands-under")) problems.push(`${rel}: an Object stands on another or under it, not both (R280)`);
      if (has("lets-light") && on !== "segment") problems.push(`${rel}: lets-light is for an Object on a line`);
      if (has("way-through") && !has("opening")) problems.push(`${rel}: way-through is for an opening`); }
    // R375: a script Object builds its own shape in the app's sealed engine (its plan comes from it); any other needs both
    if (o.script !== undefined) { if (typeof o.script !== "string" || !/export\s+(function|const)\s+build\b/.test(o.script)) problems.push(`${rel}: script must export function build(settings, kit)`);
      else if (o.script.length > 512 * 1024) problems.push(`${rel}: script is longer than 512 KB`);
      else if (/\bimport\s[^;]*from\s*["'](?!three["'])/.test(o.script)) problems.push(`${rel}: a script imports only "three"`); }
    else for (const k of ["symbol2d", "primitive3d"]) if (!Array.isArray(o[k]) || !o[k].length) problems.push(`${rel}: ${k} is missing`);
    if (o.params && typeof o.params !== "object") problems.push(`${rel}: params must be an object of defaults`);
    // R64: an Object on a segment (a wall, a door) says the stretch of line it fits; on a face: it goes on a ring of lines (a slab, a floor)
    if (o.on != null && !["node", "segment", "face"].includes(o.on)) problems.push(`${rel}: on must be node, segment or face`);
    if (o.on === "segment") { const l = o.length || {};
      if (!(Number.isInteger(l.min) && Number.isInteger(l.max) && Number.isInteger(l.default) && 0 < l.min && l.min <= l.default && l.default <= l.max)) problems.push(`${rel}: an Object on a segment needs length {default, min, max} in whole mm`); }
  } } } catch (e) { if (e.code !== "ENOENT") problems.push(`library/objects: ${e.message}`); }
// library/templates/<id>/<version>.json (R68; in the Library since R114): house defaults; every Object they name is in the Library, every preset says its kind.
// R150: a template may be made of three parts, each in the Library with versions of its own: library/typologies (what it is
// for: spaces, measures, checks), library/constructions (how it is built: presets, rules, openings, levels, relationships,
// checks) and library/standards (naming, module, sizes). A part's "$name" is a standards size. Each part file is checked
// here; a template that names parts is put together and checked like any other.
/** R202: a sheet set's complete rules: [{id, of: view | pack, when, say}] (the app reads the formulas; here their shape). @param {any} rules @param {string} at */
function completeProblems(rules, at) {
  if (!Array.isArray(rules)) return [`${at} is a list of rules: {id, of: view or pack, when, say} (R202)`];
  const out = [], seen = new Set();
  rules.forEach((r, i) => { const a = `${at}[${i}]`; if (!r || !/^[a-z][a-z0-9-]*$/.test(String(r.id || ""))) { out.push(`${a} needs an id in lower case (R202)`); return; }
    if (seen.has(r.id)) out.push(`${a}: the id ${r.id} is used twice`); seen.add(r.id);
    if (!["view", "pack"].includes(r.of)) out.push(`${a} (${r.id}): of is view or pack`);
    if (typeof r.when !== "string" || !r.when.trim()) out.push(`${a} (${r.id}): when is a formula over the facts (made, missing, empty, fits…)`);
    if (typeof r.say !== "string" || !r.say.trim()) out.push(`${a} (${r.id}): say is the finding, in words`); });
  return out;
}
/** R203: the looks of a Standards' drawing: {scale?, text?, looks?: [{of, weight?, colour?, fill?, hatch?, dash?, seen? (R300)}], scales?: [{from, text?, looks?}]}. @param {any} d @param {string} at */
function looksProblems(d, at) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return [`${at} is {scale?, text?, looks?, scales?}`];
  const out = [], text = (t, a) => { if (t != null && !(typeof t === "number" && t >= 1 && t <= 10)) out.push(`${a} is a label's height on paper, from 1 to 10 mm (R203)`); };
  const pats = Array.isArray(d.patterns) ? d.patterns.filter((p) => p && /^[a-z][a-z0-9-]*$/.test(String(p.id || ""))).map((p) => p.id) : []; // R303
  const list = (L, a) => { if (L == null) return; if (!Array.isArray(L)) { out.push(`${a} is a list of looks (R203)`); return; } const seen = new Set();
    L.forEach((l, i) => { const x = `${a}[${i}]`; if (!l || !/^[a-z][a-z0-9-]*$/.test(String(l.of || ""))) { out.push(`${x}: of says what it is the look of (a kind of Object, or room, item, line, open-edge, cut, beyond, ground)`); return; }
      if (seen.has(l.of)) out.push(`${x}: ${l.of} has a look already in this list`); seen.add(l.of);
      for (const k of Object.keys(l)) if (!["of", "weight", "colour", "fill", "hatch", "dash", "seen", "about"].includes(k)) out.push(`${x} (${l.of}): ${k} is not something a look has`);
      if (l.seen != null) { if (typeof l.seen !== "object" || Array.isArray(l.seen) || ["room", "item", "line", "open-edge", "cut", "beyond", "ground"].includes(l.of)) out.push(`${x} (${l.of}): seen is how a kind of Object looks in an elevation, {weight, colour, fill, hatch, dash} (R300)`); else list([{ ...l.seen, of: l.of }], `${x}.seen`); }
      if (l.weight != null && !(typeof l.weight === "number" && l.weight >= 0.05 && l.weight <= 2)) out.push(`${x} (${l.of}): weight is the line's width on paper, from 0.05 to 2 mm`);
      if (l.colour != null && !/^#[0-9a-fA-F]{6}$/.test(String(l.colour))) out.push(`${x} (${l.of}): colour is #rrggbb`);
      if (l.fill != null && l.fill !== "none" && !/^#[0-9a-fA-F]{6}$/.test(String(l.fill))) out.push(`${x} (${l.of}): fill is #rrggbb or none`);
      if (l.hatch != null && !["diagonal", "cross", "none", ...pats].includes(l.hatch)) out.push(`${x} (${l.of}): hatch is diagonal, cross, none or a pattern the drawing names (R303)`);
      if (l.dash != null && !(Array.isArray(l.dash) && l.dash.length >= 2 && l.dash.length <= 6 && l.dash.every((n) => typeof n === "number" && n > 0 && n <= 20))) out.push(`${x} (${l.of}): dash is [mm on, mm off, …] on paper`); }); };
  if (d.scale != null && !(Number.isInteger(d.scale) && d.scale >= 1 && d.scale <= 5000)) out.push(`${at}.scale is a whole number from 1 to 5000`);
  text(d.text, `${at}.text`); list(d.looks, `${at}.looks`);
  if (d.scales != null && !Array.isArray(d.scales)) out.push(`${at}.scales is a list of {from, text?, looks?} (R203)`);
  (Array.isArray(d.scales) ? d.scales : []).forEach((b, i) => { const a = `${at}.scales[${i}]`; if (!b || !(Number.isInteger(b.from) && b.from >= 1 && b.from <= 5000)) { out.push(`${a}: from is the scale it starts at, a whole number`); return; } text(b.text, `${a}.text`); list(b.looks, `${a}.looks`); });
  if (d.patterns != null && !Array.isArray(d.patterns)) out.push(`${at}.patterns is a list of {id, lines} (R303)`);
  (Array.isArray(d.patterns) ? d.patterns : []).forEach((p, i) => { const a = `${at}.patterns[${i}]`; if (!p || !/^[a-z][a-z0-9-]*$/.test(String(p.id || "")) || ["diagonal", "cross", "none"].includes(p.id)) { out.push(`${a}: id names it in small letters (not diagonal, cross or none)`); return; }
    if (!Array.isArray(p.lines) || !p.lines.length || p.lines.length > 6) { out.push(`${a} (${p.id}): lines is a list of 1 to 6 families`); return; }
    p.lines.forEach((f, j) => { const b = `${a}.lines[${j}]`; if (!f || !(typeof f.spacing === "number" && f.spacing >= 5 && f.spacing <= 5000)) out.push(`${b}: spacing is mm apart in the building, 5 to 5000`);
      for (const k of Object.keys(f || {})) if (!["angle", "spacing", "dash", "stagger", "weight", "colour"].includes(k)) out.push(`${b}: ${k} is not something a family of lines has`); }); });
  if (d.keynotes != null && !Array.isArray(d.keynotes)) out.push(`${at}.keynotes is a list of {of, text} (R305)`);
  const kn = new Set(); (Array.isArray(d.keynotes) ? d.keynotes : []).forEach((k, i) => { const a = `${at}.keynotes[${i}]`; if (!k || !/^[a-z][a-z0-9-]*$/.test(String(k.of || ""))) { out.push(`${a}: of is a kind of Object`); return; }
    if (kn.has(k.of)) out.push(`${a}: ${k.of} has a keynote already`); kn.add(k.of); if (typeof k.text !== "string" || !k.text.trim() || k.text.length > 160) out.push(`${a} (${k.of}): text is the note, up to 160 characters`); });
  (Array.isArray(d.levelMarks) ? d.levelMarks : d.levelMarks == null ? [] : [null]).forEach((k, i) => { const a = `${at}.levelMarks[${i}]`; if (!k || !/^[a-z][a-z0-9-]*$/.test(String(k.of || "")) || !["top", "bottom"].includes(k.at) || typeof k.name !== "string" || !k.name.trim()) out.push(`${a}: a level mark is {of: a kind, at: top or bottom, name} (R307)`); });
  if (d.shade != null && (typeof d.shade !== "object" || Array.isArray(d.shade) || (d.shade.sun != null && !(d.shade.sun >= 10 && d.shade.sun <= 80)) || (d.shade.opacity != null && !(d.shade.opacity >= 0.05 && d.shade.opacity <= 0.5)))) out.push(`${at}.shade is {of?, sun? 10-80, opacity? 0.05-0.5} (R308)`);
  if (d.slots != null && !Array.isArray(d.slots)) out.push(`${at}.slots is a list of {of, kinds?, seen} (R313)`);
  (Array.isArray(d.slots) ? d.slots : []).forEach((l, i) => { const a = `${at}.slots[${i}]`; if (!l || !/^[a-z][a-z0-9-]*$/.test(String(l.of || "")) || !l.seen || typeof l.seen !== "object") { out.push(`${a}: a slot's look is {of: a material slot, kinds?, seen} (R313)`); return; } list([{ ...l.seen, of: l.of }], `${a}.seen`); });
  for (const k of Object.keys(d)) if (!["scale", "text", "looks", "scales", "patterns", "keynotes", "levelMarks", "shade", "slots", "about"].includes(k)) out.push(`${at}: ${k} is not something a drawing has`);
  return out;
}
const PARTS = { typology: ["typologies", ["spaces", "measures", "facts", "checks", "module", "extends"]], construction: ["constructions", ["presets", "rules", "openings", "levels", "relationships", "checks"]], standards: ["standards", ["naming", "module", "sizes", "codes", "units", "drawing", "setOut", "sheets", "areas", "dimensions"]], codes: ["codes", ["checks", "ratios", "values"]] };
// R153: a typology may extend another (its uses by id on top, off: true takes one out; ratios by name; measures by id; pairs
// kept apart added); codes (library/codes) are named by the standards or the template: their ratios join the typology's.
const byKey = (list, key) => { const m = new Map(); for (const x of list) if (x) m.set(key(x), { ...(m.get(key(x)) || {}), ...x }); return [...m.values()].filter((x) => !x.off); };
const typologyOf = (ref, rel, depth = 0) => { const x = partOf("typology", ref); if (!x) { problems.push(`${rel}: its typology ${ref} is not in the Library`); return {}; } if (!x.extends || depth > 3) return x;
  const b = typologyOf(x.extends, rel, depth + 1), bs = b.spaces || {}, xs = x.spaces || {}, uses = byKey([...(bs.uses || []), ...(xs.uses || [])], (u) => u.id), ids = new Set(uses.map((u) => u.id));
  const apart = [...new Map([...(bs.apart || []), ...(xs.apart || [])].map((p) => [[...p].sort().join("|"), p])).values()].filter((p) => p.every((id) => ids.has(id)));
  return { ...b, ...x, spaces: { ...bs, ...xs, uses, apart, ratios: byKey([...(bs.ratios || []), ...(xs.ratios || [])], (r) => r.name), provides: { ...(bs.provides || {}), ...(xs.provides || {}) } },
    measures: byKey([...(b.measures || []), ...(x.measures || [])], (m) => m.id), facts: byKey([...(b.facts || []), ...(x.facts || [])], (f) => f.id), checks: byKey([...(b.checks || []), ...(x.checks || [])], (c) => c.id) }; };
const partOf = (kind, ref) => { const [i, v] = String(ref || "").split("@"); try { return JSON.parse(readFileSync(join(root, "library", PARTS[kind][0], i, `${v}.json`), "utf8")); } catch { return null; } };
for (const [kind, [folder, keys]] of Object.entries(PARTS)) { const pd = join(root, "library", folder); if (!existsSync(pd)) continue;
  for (const id of readdirSync(pd)) { const dir = join(pd, id); if (!statSync(dir).isDirectory()) { problems.push(`library/${folder}/${id}: a ${kind} lives in a folder per id`); continue; }
    for (const v of readdirSync(dir)) { const rel = `library/${folder}/${id}/${v}`; let d; try { d = JSON.parse(readFileSync(join(dir, v), "utf8")); } catch (e) { problems.push(`${rel}: ${e.message}`); continue; }
      if (d.id !== `${id}@${v.slice(0, -5)}`) problems.push(`${rel}: id must be ${id}@${v.slice(0, -5)}`); if (!String(d.name || "").trim()) problems.push(`${rel}: it needs a name`);
      for (const k of Object.keys(d)) if (!["id", "name", "about", ...keys].includes(k)) problems.push(`${rel}: a ${kind} holds ${keys.join(", ")} (not ${k})`);
      if (kind === "standards" && d.sheets != null) for (const [k, set] of Object.entries(d.sheets)) { if (["titleBlock", "numbering"].includes(k)) continue; // a design pack's sheet sets (R189)
        if (k === "complete") { problems.push(...completeProblems(set, `${rel}: sheets.complete`)); continue; } // R202: what makes a pack complete, for every stage
        if (set && set.complete != null) problems.push(...completeProblems(set.complete, `${rel}: sheets.${k}.complete`)); // and a stage's own
        if (k === "script") { if (!/^[a-z0-9-]+(@\d+\.\d+\.\d+)?$/.test(String(set)) || !existsSync(join(root, "solvers", String(set).split("@")[0]))) problems.push(`${rel}: sheets.script names a script in solvers/ (R201): ${set}`); continue; }
        if (set && set.script != null && !existsSync(join(root, "solvers", String(set.script).split("@")[0]))) problems.push(`${rel}: sheets.${k}.script names a script in solvers/ (R201): ${set.script}`);
        if (!set || !String(set.name || "").trim() || !Array.isArray(set.sheets) || !set.sheets.length) { problems.push(`${rel}: sheets.${k} needs a name and a list of sheets (R189)`); continue; }
        for (const [i, sh] of set.sheets.entries()) if (!sh || !String(sh.name || "").trim() || !Array.isArray(sh.views) || !sh.views.length || sh.views.some((v) => !v || typeof v.of !== "string" || (v.scale !== undefined && !(Number.isInteger(v.scale) && v.scale > 0)))) problems.push(`${rel}: sheets.${k}.sheets[${i}] needs a name and views, each with of and a whole scale (R189)`); }
      if (kind === "standards" && d.dimensions != null) { const D = Array.isArray(d.dimensions) ? d.dimensions : (problems.push(`${rel}: dimensions is a list of dimension templates (R282)`), []), seen = new Set(); // R283: strings the Studio draws on a view that asks dims:<id>
        D.forEach((t, i) => { const at = `${rel}: dimensions[${i}]`; if (!t || !/^[a-z][a-z0-9-]*$/.test(String(t.id || "")) || !String(t.name || "").trim()) problems.push(`${at} needs an id (lower-case words joined by -) and a name`); else if (seen.has(t.id)) problems.push(`${at}: ${t.id} twice`); else seen.add(t.id);
          if (!t || !Array.isArray(t.strings) || !t.strings.length) { problems.push(`${at} needs strings`); return; }
          t.strings.forEach((x, j) => { if (!x || !["north", "south", "east", "west"].includes(x.side)) problems.push(`${at}.strings[${j}]: side is north, south, east or west`); if (x && x.tier != null && !(Number.isInteger(x.tier) && x.tier >= 1 && x.tier <= 6)) problems.push(`${at}.strings[${j}]: tier is 1 to 6`);
            if (!x || !Array.isArray(x.points) || !x.points.length || x.points.some((pt) => !/^(outline|plot|grid|(faces|centres):[a-z][a-z0-9-]*)$/.test(String(pt)))) problems.push(`${at}.strings[${j}]: points are outline, plot, grid, faces:<kind> or centres:<kind>`); }); });
        if (d.sheets) for (const [k, set] of Object.entries(d.sheets)) for (const sh of (set && set.sheets) || []) for (const v of sh.views || []) for (const w of v.shows || []) if (/^dims:/.test(w) && !["dims:overall", "dims:grid", "dims:kept", "dims:auto"].includes(w) && !seen.has(w.slice(5))) problems.push(`${rel}: sheets.${k} "${sh.name}" asks ${w}, a template its dimensions do not hold`); }
      if (kind === "standards" && d.drawing != null) problems.push(...looksProblems(d.drawing, `${rel}: drawing`)); // R203: how a view looks on a sheet
      if (kind === "standards" && d.areas != null) { const A = d.areas, M = ["carpet", "builtUp", "far"]; // R200: how much each kind of space counts
        if (!A || !Array.isArray(A.rules)) problems.push(`${rel}: areas is {about?, rules: [...]} (R200)`);
        else A.rules.forEach((r, i) => { const at = `${rel}: areas.rules[${i}]`; if (!r || (r.use == null && r.open == null)) problems.push(`${at} says which spaces: use (an id or a list) or open (semi or open)`);
          if (r && r.open != null && !["semi", "open"].includes(r.open)) problems.push(`${at}: open is semi or open`);
          if (r && !M.some((k) => r[k] != null)) problems.push(`${at} says how much it counts towards ${M.join(", ")}`);
          for (const k of M) if (r && r[k] != null && !(typeof r[k] === "number" && r[k] >= 0 && r[k] <= 1)) problems.push(`${at}: ${k} is a share from 0 to 1`); }); }
      if (kind === "standards" && d.sizes != null) for (const [k, n] of Object.entries(d.sizes)) if (!/^[a-z][a-z0-9_]*$/.test(k) || typeof n !== "number") problems.push(`${rel}: sizes are {name: mm} (${k})`); } } }
/** A template with its parts put together (the app's composeTemplate does the same). @param {any} t @param {string} rel */
function composed(t, rel) {
  if (!t || !(t.typology || t.construction || t.standards)) return t;
  const got = {}; for (const k of ["construction", "standards"]) if (t[k]) { got[k] = partOf(k, t[k]); if (!got[k]) problems.push(`${rel}: its ${k} ${t[k]} is not in the Library`); }
  const ty = t.typology ? typologyOf(t.typology, rel) : {}, co = got.construction || {}, st = got.standards || {}, sizes = { ...(st.sizes || {}), ...(t.sizes || {}) };
  const codesRef = t.codes || st.codes, cds = (codesRef ? [].concat(codesRef) : []).map((r) => { const c = partOf("codes", r); if (!c) problems.push(`${rel}: its codes ${r} are not in the Library`); return c; }).filter(Boolean); // R286: one or a list
  const cd = cds.length ? { ratios: cds.flatMap((c) => c.ratios || []), checks: cds.flatMap((c) => c.checks || []) } : null;
  const spaces = ty.spaces ? { ...ty.spaces, ratios: byKey([...(ty.spaces.ratios || []), ...((cd && cd.ratios) || [])], (r) => r.name) } : undefined;
  const out = { ...ty, ...co, ...st, ...t, ...(spaces ? { spaces } : {}), checks: [...(ty.checks || []), ...(co.checks || []), ...((cd && cd.checks) || []), ...(t.checks || [])] };
  for (const k of ["presets"]) if (t[k] && co[k]) out[k] = byKey([...co[k], ...t[k]], (p) => p.id);
  if (t.rules && co.rules) out.rules = { ...co.rules, ...t.rules, faces: byKey([...(co.rules.faces || []), ...(t.rules.faces || [])], (f) => f.kind || f.role), place: byKey([...(co.rules.place || []), ...(t.rules.place || [])], (r) => r.id) };
  for (const k of ["openings", "levels"]) if (t[k] && co[k]) out[k] = { ...co[k], ...t[k] };
  const sized = (x) => (typeof x === "string" && /^\$[a-z][a-z0-9_]*$/.test(x) ? (x.slice(1) in sizes ? sizes[x.slice(1)] : (problems.push(`${rel}: ${x}: its standards have no size of that name`), x)) : Array.isArray(x) ? x.map(sized) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sized(v)])) : x);
  return sized(out);
}
try { const td = join(root, "library", "templates");
  for (const id of readdirSync(td)) { const dir = join(td, id);
    if (id === "proposals") { // records the app commits (R77); the template-proposals Action turns each into a pull request
      for (const n of readdirSync(dir)) { if (n === ".gitkeep") continue; const rel = `library/templates/proposals/${n}`, m = /^(?:([a-z][a-z0-9-]*)@(\d+\.\d+\.\d+)|default-([a-z][a-z0-9-]*))\.json$/.exec(n);
        // R155 step 2: a piece changed where it was seen: its next version and the templates that take it, in one record
        const pc = /^piece-(construction|standards|typology)-([a-z][a-z0-9-]*)@(\d+\.\d+\.\d+)\.json$/.exec(n);
        if (pc) { let r; try { r = JSON.parse(readFileSync(join(dir, n), "utf8")); } catch (e) { problems.push(`${rel}: ${e.message}`); continue; }
          if (!r.piece || r.piece.kind !== pc[1] || r.piece.id !== pc[2] || r.piece.version !== pc[3] || !r.piece.data || r.piece.data.id !== `${pc[2]}@${pc[3]}`) problems.push(`${rel}: piece must be {kind: ${pc[1]}, id: ${pc[2]}, version: ${pc[3]}, data} with data.id ${pc[2]}@${pc[3]}`);
          const made = new Set([`${pc[2]}@${pc[3]}`, ...(Array.isArray(r.also) ? r.also : []).map((a) => a && a.data && a.data.id)]); // (R163: or with a kind that builds on it, in also)
          for (const a of Array.isArray(r.also) ? r.also : []) if (!a || a.kind !== pc[1] || !a.data || a.data.id !== `${a.id}@${a.version}`) problems.push(`${rel}: also holds {kind: ${pc[1]}, id, version, data} with data.id id@version`);
          for (const t of Array.isArray(r.templates) ? r.templates : []) if (!t || !/^[a-z][a-z0-9-]*@\d+\.\d+\.\d+$/.test(String(t.id)) || !made.has(t[pc[1]])) problems.push(`${rel}: each template has an id and is made with ${pc[2]}@${pc[3]}`);
          continue; }
        if (!m) { problems.push(`${rel}: name it <id>@<version>.json, default-<id>.json or piece-<construction|standards|typology>-<id>@<version>.json`); continue; } let r; try { r = JSON.parse(readFileSync(join(dir, n), "utf8")); } catch (e) { problems.push(`${rel}: ${e.message}`); continue; }
        if (m[1] && (!r.template || r.template.id !== `${m[1]}@${m[2]}`)) problems.push(`${rel}: template.id must be ${m[1]}@${m[2]}`);
        if (m[3] && r.default !== m[3]) problems.push(`${rel}: default must be ${m[3]}`); }
      continue; }
    if (id === "default.json") { try { const d = JSON.parse(readFileSync(dir, "utf8")); if (!existsSync(join(td, String(d.template)))) problems.push(`library/templates/default.json: there is no template ${d.template}`); } catch (e) { problems.push(`library/templates/default.json: ${e.message}`); } continue; }
    if (id === "checks.json") { try { const c = JSON.parse(readFileSync(dir, "utf8")); for (const [k, r] of (Array.isArray(c.checks) ? c.checks : []).entries()) if (!r || !r.id || (!r.off && (!["room", "pair", "thing", "blocking", "ratio"].includes(r.of) || typeof r.when !== "string" || typeof r.say !== "string"))) problems.push(`library/templates/checks.json: checks[${k}] needs id, of, when and say (R142)`);
        if (!Array.isArray(c.checks)) problems.push("library/templates/checks.json: checks is a list"); } catch (e) { problems.push(`library/templates/checks.json: ${e.message}`); } continue; } // the checks every project has (R142)
    if (id === "relationships.json") { try { const c = JSON.parse(readFileSync(dir, "utf8")); for (const [k, r] of (Array.isArray(c.rules) ? c.rules : []).entries()) if (!r || !r.id || (!r.off && (!r.for || (!r.for.kind && !r.for.behaves) || (!r.set && r.opens !== "above")))) problems.push(`library/templates/relationships.json: rules[${k}] needs id, for (a kind or a behaviour) and set or opens (R144)`);
        if (!Array.isArray(c.rules)) problems.push("library/templates/relationships.json: rules is a list"); } catch (e) { problems.push(`library/templates/relationships.json: ${e.message}`); } continue; } // how Objects stand on one another (R144)

    if (!statSync(dir).isDirectory()) { problems.push(`library/templates/${id}: a template lives in a folder per id`); continue; }
    for (const v of readdirSync(dir)) { const rel = `library/templates/${id}/${v}`; let t; try { t = JSON.parse(readFileSync(join(dir, v), "utf8")); } catch (e) { problems.push(`${rel}: ${e.message}`); continue; }
      if (t.id !== `${id}@${v.slice(0, -5)}`) problems.push(`${rel}: id must be ${id}@${v.slice(0, -5)}`);
      t = composed(t, rel); // a template of three parts (R150): checked whole
      const picks = ((t.rules && t.rules.place) || []).flatMap((r) => (Array.isArray(r.place) ? r.place : r.place ? [r.place] : []));
      const refs = [...(t.presets || []), ...((t.rules && t.rules.faces) || []), ...picks].map((p) => p.objectRef).concat(Object.values(t.openings || {})).filter(Boolean);
      for (const r of refs) { const [c, ver] = String(r).split("@"); if (!existsSync(join(root, "library", "objects", c, `${ver}.json`))) problems.push(`${rel}: there is no Library Object ${r}`); }
      for (const p of [...(t.presets || []), ...((t.rules && t.rules.faces) || [])]) if (!WORD.test(String(p.kind || p.role || ""))) problems.push(`${rel}: a preset says its kind (its Object's word)`);
      // R129: what the typology is measured on: {id, name, of (a formula), unit?, digits?, better?}
      if (t.measures != null) { if (!Array.isArray(t.measures)) problems.push(`${rel}: measures is a list`); else { const seen = new Set();
        for (const [k, m] of t.measures.entries()) { const at = `${rel}: measures[${k}]`;
          if (!m || !/^[a-z][a-z0-9-]*$/.test(String(m.id || ""))) { problems.push(`${at}: id is lower case with hyphens`); continue; } if (seen.has(m.id)) problems.push(`${at}: ${m.id} twice`); seen.add(m.id);
          if (!String(m.name || "").trim()) problems.push(`${at} (${m.id}): it needs a name`);
          if (!String(m.of || "").trim() || !/^[A-Za-z0-9_+\-*\/%().?:<>=!&| ]+$/.test(String(m.of))) problems.push(`${at} (${m.id}): of is a formula of the numbers Projects works out (net, built, seat, people, count_<use>…)`);
          if (m.better != null && !["higher", "lower"].includes(m.better)) problems.push(`${at} (${m.id}): better is higher or lower`);
          if (m.digits != null && !(Number.isInteger(m.digits) && m.digits >= 0 && m.digits <= 3)) problems.push(`${at} (${m.id}): digits is 0 to 3`); } } }
      // R269: what it reads off each space (a plot's facing, corner…)
      for (const x of factProblems(t.facts)) problems.push(`${rel}: ${x}`);
      // a typology's spaces (R100): the uses a room may have, each with an id and a name, its sizes numbers; apart names uses there are
      if (t.spaces != null) { const U = Array.isArray(t.spaces.uses) ? t.spaces.uses : null, seen = new Set(); if (!U || !U.length) problems.push(`${rel}: spaces.uses lists at least one use`);
        for (const u of U || []) { if (!u || !/^[a-z][a-z0-9-]*$/.test(String(u.id || ""))) problems.push(`${rel}: a use's id is lower case, with hyphens (${u && u.id})`); else if (seen.has(u.id)) problems.push(`${rel}: use ${u.id} twice`); else seen.add(u.id);
          if (!u || typeof u.name !== "string" || !u.name.trim()) problems.push(`${rel}: use ${u && u.id} has no name`);
          if (u && u.minArea != null && !(typeof u.minArea === "number" && u.minArea > 0)) problems.push(`${rel}: use ${u.id}: minArea is m², above 0`);
          if (u && u.minSide != null && !(Number.isInteger(u.minSide) && u.minSide > 0)) problems.push(`${rel}: use ${u.id}: minSide is whole mm, above 0`);
          if (u && u.open != null && !["semi", "open"].includes(u.open)) problems.push(`${rel}: use ${u.id}: open is semi or open`);
          if (u && (u.unitArea != null || u.units != null) && typeof u.unit !== "string") problems.push(`${rel}: use ${u.id}: say what it holds (unit) with unitArea or units`); }
        // what rooms hold (R105): the ratios name units some use holds
        { const have = new Set((U || []).map((u) => u && u.unit).filter(Boolean)); if (t.spaces.sharing != null && t.spaces.headUnit) have.add("person"); // R153: people, as desks times sharing for (const q of t.spaces.ratios || []) for (const k of [q.of, q.per]) if (!have.has(k)) problems.push(`${rel}: spaces.ratios: no use holds ${k}`);
          if (t.spaces.headUnit != null && !have.has(t.spaces.headUnit)) problems.push(`${rel}: spaces.headUnit: no use holds ${t.spaces.headUnit}`); }
        for (const p of t.spaces.apart || []) if (!Array.isArray(p) || p.length !== 2 || p.some((x) => !seen.has(x))) problems.push(`${rel}: spaces.apart names two of its uses (${JSON.stringify(p)})`); }
      const ids = new Set((t.presets || []).map((p) => p.id)); const L = t.rules && t.rules.lines; if (L) for (const k of ["outer", "inner"]) if (!ids.has(L[k])) problems.push(`${rel}: rules.lines.${k} must name a preset`); } }
} catch (e) { if (e.code !== "ENOENT") problems.push(`library/templates: ${e.message}`); }
// library/proposals/<contract>@<version>.json: records the app commits when the owner proposes a Project Object; the
// library-proposals Action turns each into a pull request that adds it to library/objects/ and removes the record.
// library/maps/ifc/<version>.json (R328): which Library Object each IFC class becomes in a freestyle transfer; each Object it names is in the Library.
try { const md = join(root, "library", "maps", "ifc"); for (const v of readdirSync(md)) { const rel = `library/maps/ifc/${v}`, m = /^(\d+\.\d+\.\d+)\.json$/.exec(v); if (!m) { problems.push(`${rel}: a map is <version>.json`); continue; }
  let d; try { d = JSON.parse(readFileSync(join(md, v), "utf8")); } catch (e) { problems.push(`${rel}: ${e.message}`); continue; } if (d.id !== `ifc@${m[1]}`) problems.push(`${rel}: its id is ifc@${m[1]}`);
  const rules = [...Object.entries(d.classes || {}), ...Object.entries(d.types || {})];
  for (const [k, r] of rules) { if (!r || !["line", "opening", "point", "space", "skip", "beam", "follows"].includes(r.how)) { problems.push(`${rel}: ${k}: how is line, opening, point, space, skip, beam (R348: on a line between its ends) or follows (R348: placed by the rules)`); continue; }
    if (["line", "opening", "point", "beam"].includes(r.how)) { const [c, ver] = String(r.object || "").split("@"); if (!c || !ver || !existsSync(join(root, "library", "objects", c, `${ver}.json`))) problems.push(`${rel}: ${k}: ${r.object} is not in the Library`); } }
  for (const u of d.uses || []) { try { new RegExp(u.match, "i"); } catch { problems.push(`${rel}: uses: ${u.match} is not a pattern`); } if (!u.use) problems.push(`${rel}: uses: each has a use`); } } } catch (e) { if (e.code !== "ENOENT") problems.push(`library/maps: ${e.message}`); }
// library/disciplines/<id>/<version>.json (R342): a discipline of a design option's models: its name, colour, order, what it
// owns (Object ids, a trailing * for every id that starts so) and sees. One base (architecture); no pattern owned by two.
try { const dd = join(root, "library", "disciplines"), owner = new Map(); let bases = 0;
  for (const id of readdirSync(dd)) { const dir = join(dd, id); if (!statSync(dir).isDirectory()) { problems.push(`library/disciplines/${id}: a discipline lives in a folder per id`); continue; }
    const vs = readdirSync(dir).filter((v) => /^\d+\.\d+\.\d+\.json$/.test(v)).sort((a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; });
    for (const v of readdirSync(dir)) if (!/^\d+\.\d+\.\d+\.json$/.test(v)) problems.push(`library/disciplines/${id}/${v}: a discipline is <version>.json`);
    for (const v of vs) { const rel = `library/disciplines/${id}/${v}`; let d; try { d = JSON.parse(readFileSync(join(dir, v), "utf8")); } catch (e) { problems.push(`${rel}: ${e.message}`); continue; }
      if (d.id !== `${id}@${v.replace(/\.json$/, "")}`) problems.push(`${rel}: its id is ${id}@${v.replace(/\.json$/, "")}`);
      if (!/^[a-z][a-z0-9-]*$/.test(id)) problems.push(`${rel}: the folder is lower case, with hyphens`);
      if (!d.name || typeof d.name !== "string") problems.push(`${rel}: name is missing`);
      if (!/^#[0-9a-fA-F]{6}$/.test(String(d.color || ""))) problems.push(`${rel}: color is #rrggbb`);
      if (!Array.isArray(d.owns)) problems.push(`${rel}: owns is a list of Object ids (a trailing * for every id that starts so)`);
      for (const p of Array.isArray(d.owns) ? d.owns : []) { if (!/^[a-z][a-z0-9-]*(\.[a-z0-9-]*)?\*?$/.test(String(p))) problems.push(`${rel}: owns: ${p} is not an Object id or a pattern`);
        else if (!String(p).endsWith("*") && !existsSync(join(root, "library", "objects", String(p)))) problems.push(`${rel}: owns: there is no Object ${p}`); }
      if (d.base && (d.owns || []).length) problems.push(`${rel}: the base discipline owns what no other does: its owns is empty`);
      if (d.embeds !== undefined && (!Array.isArray(d.embeds) || d.embeds.some((k) => typeof k !== "string" || !/^[a-z][a-z0-9-]*$/.test(k)))) problems.push(`${rel}: embeds is a list of Object kinds (wall, slab…): what its Objects sit inside by design, not a clash (R346)`); }
    const last = vs[vs.length - 1]; if (!last) continue; let d; try { d = JSON.parse(readFileSync(join(dir, last), "utf8")); } catch { continue; }
    if (d.base) bases++; for (const p of d.owns || []) { if (owner.has(p) && owner.get(p) !== id) problems.push(`library/disciplines: ${p} is owned by both ${owner.get(p)} and ${id}`); owner.set(p, id); } }
  if (bases > 1) problems.push("library/disciplines: only one discipline is the base (architecture)");
} catch (e) { if (e.code !== "ENOENT") problems.push(`library/disciplines: ${e.message}`); }
// library/origins/<contract>/<version>.json: where an Object came from; its id matches the path and the Object is there.
const VIA = ["project", "pipeline", "starter"], MADE = ["chat", "pipeline", "owner"];
try { for (const c of readdirSync(join(root, "library", "origins"))) { const cd = join(root, "library", "origins", c);
  if (!statSync(cd).isDirectory()) { problems.push(`library/origins/${c}: origins live in a folder per contract`); continue; }
  for (const v of readdirSync(cd)) { const rel = `library/origins/${c}/${v}`, ver = v.replace(/\.json$/, "");
    let o; try { o = JSON.parse(readFileSync(join(cd, v), "utf8")); } catch { continue; }
    if (o.id !== `${c}@${ver}`) problems.push(`${rel}: id must be ${c}@${ver}`);
    if (!existsSync(join(root, "library", "objects", c, v))) problems.push(`${rel}: there is no Object library/objects/${c}/${v}`);
    if (!VIA.includes(o.via)) problems.push(`${rel}: via must be ${VIA.join(", ")}`);
    if (o.made !== undefined && !MADE.includes(o.made)) problems.push(`${rel}: made must be ${MADE.join(", ")}`);
    if (o.via === "pipeline" && !o.pipeline) problems.push(`${rel}: a pipeline origin names the pipeline`);
  } } } catch (e) { if (e.code !== "ENOENT") problems.push(`library/origins: ${e.message}`); }
// R114: the Library as a catalogue. library/objects/<contract>/catalogue.json is an entry's card (how people find it; not
// versioned: an Object never changes, how it is found may): line, uses (template uses), typology, ifc, keywords (its other names), labels (the letters drawings put on it, R228), stands (its back goes to a wall, and which side its back is; R228).
// library/tree.json is the browse tree: categories by what a thing is for, each listing its products (a contract, or
// {name, line?, choices: [contracts]} shown as one product with choices); unlisted keeps entries out (the generic ones).
// Every entry named is in the Library, and in one place only. The app reads the same rules (managers/library/catalogue.js).
const CARD = ["catalogue", "line", "uses", "typology", "ifc", "keywords", "labels", "stands"], TYPOLOGIES = ["villa", "workplace"];
const contracts = (() => { try { return readdirSync(objDir).filter((c) => c !== ".gitkeep" && statSync(join(objDir, c)).isDirectory()); } catch { return []; } })();
// R114 step 3: library/layouts/<contract>/<version>.json, several Objects arranged together (Objects only, each at a point):
// {id, name, contract, about?, items: [{object: id@version, at: {x, y}, rotation?, z?, params?}]}; every Object it names is
// in the Library at that version, and stands at a point (not on a line, not an opening). Its card beside it, like an Object's.
const layDir = join(root, "library", "layouts"), layouts = (() => { try { return readdirSync(layDir).filter((c) => statSync(join(layDir, c)).isDirectory()); } catch { return []; } })();
for (const c of layouts) { if (!/^layout\.[a-z0-9-]+$/.test(c)) problems.push(`library/layouts/${c}: a Layout's contract is layout.<name>`);
  for (const v of readdirSync(join(layDir, c))) { const rel = `library/layouts/${c}/${v}`; if (v === "catalogue.json") continue;
    if (!/^\d+\.\d+\.\d+\.json$/.test(v)) { problems.push(`${rel}: name each version like 1.0.0.json`); continue; }
    let L; try { L = JSON.parse(readFileSync(join(layDir, c, v), "utf8")); } catch (e) { problems.push(`${rel}: not valid JSON (${e.message})`); continue; }
    if (L.id !== `${c}@${v.slice(0, -5)}`) problems.push(`${rel}: id must be ${c}@${v.slice(0, -5)}`); if (L.contract !== c) problems.push(`${rel}: contract must be ${c}`);
    if (!String(L.name || "").trim()) problems.push(`${rel}: name is missing`);
    if (!Array.isArray(L.items) || !L.items.length) { problems.push(`${rel}: items lists the Objects it places`); continue; }
    L.items.forEach((it, k) => { const [oc, ov] = String((it && it.object) || "").split("@"), f = join(objDir, oc || "_", `${ov}.json`);
      if (!oc || !ov || !existsSync(f)) { problems.push(`${rel}: item ${k + 1}: there is no Library Object ${it && it.object}`); return; }
      if (!it.at || !Number.isInteger(it.at.x) || !Number.isInteger(it.at.y)) problems.push(`${rel}: item ${k + 1}: at is {x, y} in whole mm`);
      try { const o = JSON.parse(readFileSync(f, "utf8")); if ((o.on || "node") !== "node" || (o.behaves || []).includes("opening")) problems.push(`${rel}: item ${k + 1}: ${o.name} does not stand at a point; a Layout is Objects at points only`); } catch {} }); } }
const cardOf = (c) => (c.startsWith("layout.") ? `library/layouts/${c}/catalogue.json` : `library/objects/${c}/catalogue.json`);
const useIds = new Set(); try { for (const t of readdirSync(join(root, "library", "typologies"))) for (const v of readdirSync(join(root, "library", "typologies", t))) { try { for (const u of (JSON.parse(readFileSync(join(root, "library", "typologies", t, v), "utf8")).spaces || {}).uses || []) useIds.add(u.id); } catch {} } } catch {}
try { for (const t of readdirSync(join(root, "library", "templates"))) { const td = join(root, "library", "templates", t); if (!statSync(td).isDirectory() || t === "proposals") continue;
  for (const v of readdirSync(td)) { try { for (const u of (JSON.parse(readFileSync(join(td, v), "utf8")).spaces || {}).uses || []) useIds.add(u.id); } catch {} } } } catch {}
for (const c of [...contracts, ...layouts]) { const rel = cardOf(c); if (!existsSync(join(root, rel))) continue;
  let d; try { d = JSON.parse(readFileSync(join(root, rel), "utf8")); } catch (e) { problems.push(`${rel}: not valid JSON (${e.message})`); continue; }
  if (!d || typeof d !== "object" || Array.isArray(d)) { problems.push(`${rel}: a card is a JSON object`); continue; }
  if (d.catalogue !== 1) problems.push(`${rel}: catalogue must be 1`);
  if (typeof d.line !== "string" || !d.line.trim() || d.line.length > 80) problems.push(`${rel}: line is one line under the name, up to 80 characters`);
  if (d.uses !== undefined && (!Array.isArray(d.uses) || d.uses.some((u) => !WORD.test(String(u))))) problems.push(`${rel}: uses lists template uses by id (living, bedroom, meeting-small)`);
  else for (const u of d.uses || []) if (useIds.size && !useIds.has(u)) problems.push(`${rel}: no template has the use ${u}`);
  if (d.typology !== undefined && (!Array.isArray(d.typology) || d.typology.some((t) => !TYPOLOGIES.includes(t)))) problems.push(`${rel}: typology lists ${TYPOLOGIES.join(" or ")}`);
  if (d.ifc !== undefined && !/^Ifc[A-Z][A-Za-z]+$/.test(String(d.ifc))) problems.push(`${rel}: ifc is an IFC class, like IfcFurniture or IfcDoor`);
  if (d.keywords !== undefined && (!Array.isArray(d.keywords) || d.keywords.some((k) => typeof k !== "string" || !k.trim()))) problems.push(`${rel}: keywords lists words people search with`);
  if (d.labels !== undefined && (!Array.isArray(d.labels) || d.labels.some((k) => typeof k !== "string" || !/^[A-Za-z]{1,4}$/.test(k)))) problems.push(`${rel}: labels lists the letters drawings put on it (D, MD, W: one to four letters; R228)`);
  if (d.stands !== undefined && !(d.stands && typeof d.stands === "object" && !Array.isArray(d.stands) && d.stands.against === "wall" && (d.stands.back === undefined || d.stands.back === "-y" || d.stands.back === "+y") && Object.keys(d.stands).every((k) => k === "against" || k === "back"))) problems.push(`${rel}: stands says how it stands: {against: "wall", back?: "-y" | "+y"} (R228)`);
  for (const k of Object.keys(d)) if (!CARD.includes(k)) problems.push(`${rel}: ${k} is not something a card says`); }
if (existsSync(join(root, "library", "tree.json"))) { let t = null; try { t = JSON.parse(readFileSync(join(root, "library", "tree.json"), "utf8")); } catch (e) { problems.push(`library/tree.json: not valid JSON (${e.message})`); }
  if (t) { const seen = new Map(), ids = new Set(), P = (m) => problems.push(`library/tree.json: ${m}`);
    const named = (c, where) => { if (!contracts.includes(c) && !layouts.includes(c)) P(`${where}: there is no Library entry ${c}`); if (seen.has(c)) P(`${c} is in ${seen.get(c)} and ${where}: an entry has one place`); else seen.set(c, where); };
    if (t.catalogue !== 1 || !Array.isArray(t.categories)) P("the tree is {catalogue: 1, categories: [...], unlisted?: [...]}");
    for (const cat of t.categories || []) { if (!cat || !WORD.test(String(cat.id || ""))) { P("each category has an id, lower case with hyphens"); continue; }
      if (cat.id === "more") P("more is kept for what the tree does not place"); if (ids.has(cat.id)) P(`category ${cat.id} is there twice`); ids.add(cat.id);
      if (!String(cat.name || "").trim()) P(`category ${cat.id} has no name`);
      for (const x of Array.isArray(cat.products) ? cat.products : (P(`category ${cat.id} lists its products`), [])) {
        if (typeof x === "string") { named(x, cat.id); continue; }
        if (!x || !String(x.name || "").trim() || !Array.isArray(x.choices) || x.choices.length < 2) { P(`${cat.id}: a product with choices is {name, line?, choices: [two or more contracts]}`); continue; }
        for (const c of x.choices) named(String(c), `${cat.id} (${x.name})`); } }
    for (const c of Array.isArray(t.unlisted) ? t.unlisted : []) named(String(c), "unlisted");
    for (const k of Object.keys(t)) if (!["catalogue", "about", "categories", "unlisted"].includes(k)) P(`${k} is not something the tree says`); } } // an entry the tree does not place shows under More: a new Object proposed from a project needs no change here
const propDir = join(root, "library", "proposals");
try { for (const n of readdirSync(propDir)) { if (n === ".gitkeep") continue; const rel = `library/proposals/${n}`, m = /^([a-z]+(?:\.[a-z0-9-]+)+)@(\d+\.\d+\.\d+)\.json$/.exec(n);
  if (!m) { problems.push(`${rel}: name a proposal <contract>@<version>.json, e.g. fixture.wc@1.0.0.json`); continue; }
  let r; try { r = JSON.parse(readFileSync(join(propDir, n), "utf8")); } catch { continue; } // reported above
  if (r && r.detailOnly) continue; // an Object's detail only (R73): the Action checks it
  if (r && r.layout) { if (r.layout.id !== `${m[1]}@${m[2]}`) problems.push(`${rel}: layout.id must be ${m[1]}@${m[2]}`); if (!m[1].startsWith("layout.")) problems.push(`${rel}: a Layout's Library name starts with layout.`); continue; } // R114 step 3
  const o = r && r.object; if (!o) { problems.push(`${rel}: no object`); continue; }
  if (o.id !== `${m[1]}@${m[2]}`) problems.push(`${rel}: object.id must be ${m[1]}@${m[2]}`);
  if (o.contract !== m[1]) problems.push(`${rel}: object.contract must be ${m[1]}`);
  if (m[1].startsWith("project.")) problems.push(`${rel}: a Library name can't start with project.`);
  if (!WORD.test(String(o.kind || o.role || ""))) problems.push(`${rel}: object.kind is its word (wall, sofa)`);
  if (o.behaves !== undefined && (!Array.isArray(o.behaves) || o.behaves.some((b) => !BEHAVIOURS.includes(b)))) problems.push(`${rel}: object.behaves lists what it does, from ${BEHAVIOURS.join(", ")}`);
} } catch (e) { if (e.code !== "ENOENT") problems.push(`library/proposals: ${e.message}`); }
// requests/settings/<path>.json: requests the app commits when the owner asks for a setting to change; the settings-requests
// Action turns each into a pull request that changes settings.json and removes the record.
try { for (const n of readdirSync(join(root, "requests", "settings"))) { if (n === ".gitkeep") continue; const rel = `requests/settings/${n}`;
  if (!n.endsWith(".json")) { problems.push(`${rel}: requests are JSON files named after the setting, e.g. library.review.json`); continue; }
  let r; try { r = JSON.parse(readFileSync(join(root, "requests", "settings", n), "utf8")); } catch { continue; } // reported above
  const path = n.slice(0, -5); if (r.path !== path) problems.push(`${rel}: path must be ${path}`); else { const bad = settingProblem(path, r.to); if (bad) problems.push(`${rel}: ${bad}`); }
} } catch (e) { if (e.code !== "ENOENT") problems.push(`requests/settings: ${e.message}`); }
// requests/R<4 digits>.md: the owner's requests (the app's managers/memory/requests.js writes them): front matter with number
// (matching the name), title, kind, state and created; a request in a pull request names it. Files added to one: requests/files/R<n>/.
const KINDS = ["app", "pipeline", "library", "setting", "bug", "other"], STATES = ["open", "planned", "in-pr", "done", "declined"];
for (const n of (() => { try { return readdirSync(join(root, "requests")); } catch { return []; } })()) { if (!/^R\d{4}\.md$/.test(n)) continue; const rel = `requests/${n}`;
  const t = readFileSync(join(root, "requests", n), "utf8").replace(/\r\n/g, "\n"), fm = /^---\n([\s\S]*?)\n---\n/.exec(t); if (!fm) { problems.push(`${rel}: no front matter`); continue; }
  const m = Object.fromEntries(fm[1].split("\n").map((l) => /^([a-z]+):\s*(.*)$/.exec(l)).filter(Boolean).map((x) => [x[1], x[2].trim()]));
  if (Number(m.number) !== Number(n.slice(1, 5))) problems.push(`${rel}: number ${m.number} does not match the file name`);
  if (!m.title || m.title.length > 200) problems.push(`${rel}: title is missing or longer than 200 characters`);
  if (!KINDS.includes(m.kind)) problems.push(`${rel}: kind must be ${KINDS.join(", ")}`);
  if (!STATES.includes(m.state)) problems.push(`${rel}: state must be ${STATES.join(", ")}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.created || "")) problems.push(`${rel}: created must be a date, YYYY-MM-DD`);
  if (m.state === "in-pr" && !/^(aec-studio|aec-studio-content)#\d+$/.test(m.pr || "")) problems.push(`${rel}: a request in a pull request names it, like aec-studio#21`);
  for (const f of (m.files || "").split(",").map((x) => x.trim()).filter(Boolean)) if (!existsSync(join(root, "requests", "files", n.slice(0, 5), f))) problems.push(`${rel}: its file ${f} is not in requests/files/${n.slice(0, 5)}/`);
}
for (const n of (() => { try { return readdirSync(join(root, "requests")); } catch { return []; } })()) if (n !== "settings" && n !== "files" && n !== ".gitkeep" && !/^R\d{4}\.md$/.test(n)) problems.push(`requests/${n}: only settings requests (requests/settings/), the owner's requests (requests/R<4 digits>.md) and their files (requests/files/) live here`);
// pipelines/<id>/<version>.json (what each stage's agent sees is its "context": source names the app knows): the id matches the path; scopes (where it runs) are project, library or studio, and a step
// may run in only some of them; stages name
// an agent in agents/ or a code stage, and checks in checks/definitions/; decisions use a form the app knows; "when" names a
// condition. (What checks, code stages and conditions do is code in the app: managers/pipelines/checks.js and steps.js.)
const readDir = (rel) => { try { return readdirSync(join(root, rel)).filter((n) => n.endsWith(".json")); } catch { return []; } };
const agents = new Set(readDir("agents").map((n) => n.slice(0, -5))), checks = new Set(readDir("checks/definitions").map((n) => n.slice(0, -5)));
for (const n of readDir("agents")) { try { const a = JSON.parse(readFileSync(join(root, "agents", n), "utf8"));
  if (a.id !== n.slice(0, -5)) problems.push(`agents/${n}: id must be ${n.slice(0, -5)}`);
  // R116 step 3: an agent's know-how is a skill (skill: a name in skills/), or its own instructions
  if (a.skill !== undefined) { if (!(typeof a.skill === "string" && existsSync(join(root, "skills", a.skill, "SKILL.md")))) problems.push(`agents/${n}: skill ${a.skill} is not in skills/`); if (a.instructions !== undefined) problems.push(`agents/${n}: an agent has a skill or instructions, not both`); }
  else if (!Array.isArray(a.instructions) || !a.instructions.length) problems.push(`agents/${n}: instructions (or a skill) are missing`); } catch { /* reported above */ } }
const FORMS = ["pick-needs", "keep-objects", "send-proposal", "propose-objects", "pick-candidate", "keep-files", "review-images", "keep-detail", "confirm"], SCOPES = ["project", "library", "studio"];
try { for (const p of readdirSync(join(root, "pipelines"))) { const pd = join(root, "pipelines", p); if (!statSync(pd).isDirectory()) continue;
  for (const v of readdirSync(pd)) { const rel = `pipelines/${p}/${v}`;
    if (v === "catalogue.json") continue; // its catalogue card (R114), checked below
    if (!/^\d+\.\d+\.\d+\.json$/.test(v)) { problems.push(`${rel}: name each version like 1.0.0.json`); continue; }
    let d; try { d = JSON.parse(readFileSync(join(pd, v), "utf8")); } catch { continue; }
    if (d.id !== `${p}@${v.slice(0, -5)}`) problems.push(`${rel}: id must be ${p}@${v.slice(0, -5)}`);
    if (!d.name) problems.push(`${rel}: name is missing`);
    if (d.useWhen !== undefined && (typeof d.useWhen !== "string" || d.useWhen.length > 400)) problems.push(`${rel}: useWhen is one sentence (at most 400 characters): when the chat should offer this pipeline`);
    if (d.scopes !== undefined && (!Array.isArray(d.scopes) || !d.scopes.length || d.scopes.some((x) => !SCOPES.includes(x)))) problems.push(`${rel}: scopes must be a list of ${SCOPES.join(", ")}`);
    // R197: a playbook that keeps a design option from site records puts its accepted draft into the one kept from them
    if (d.fromRecords !== undefined && !(d.fromRecords === true && (Array.isArray(d.steps) ? d.steps : []).some((s) => s && s.kind === "decision" && s.places === "draft"))) problems.push(`${rel}: fromRecords is true, in a playbook with a decision that places its draft (places: "draft")`);
    // R242: a routine is the way one skill or script is run (a session on a PC, the owner's keep), not a playbook
    if (d.routine !== undefined) { const m = /^(skill|script|app):([a-z][a-z0-9-]*)$/.exec(String(d.routine));
      if (!m) problems.push(`${rel}: routine names what it runs, like skill:blender-detail or script:room-areas`);
      else if (m[1] === "skill" && !existsSync(join(root, "skills", m[2], "SKILL.md"))) problems.push(`${rel}: routine names skill ${m[2]}, which is not in skills/`);
      else if (m[1] === "script" && !existsSync(join(root, "solvers", m[2]))) problems.push(`${rel}: routine names script ${m[2]}, which is not in solvers/`); }
    // R242: a playbook of outcomes has no steps: when to use it, its outcomes in order, a proof for each (checks read from the
    // project, or a person's word: anyone who works on it, or the lead at a decision), and what helps (skills, scripts)
    if (Array.isArray(d.outcomes)) {
      if (d.steps !== undefined) problems.push(`${rel}: a playbook of outcomes has no steps`);
      if (!(typeof d.useWhen === "string" && d.useWhen.trim())) problems.push(`${rel}: a playbook says when to use it (useWhen)`);
      if (!d.outcomes.length || d.outcomes.length > 16) problems.push(`${rel}: 1 to 16 outcomes`);
      const seen = new Set(); for (const o of d.outcomes) { const id = String((o && o.id) || "");
        if (!/^[a-z][a-z0-9-]*$/.test(id)) { problems.push(`${rel}: an outcome's id is lower case, like floors-drawn`); continue; }
        if (seen.has(id)) problems.push(`${rel}: outcome ${id} is there twice`); seen.add(id);
        if (!(typeof o.name === "string" && o.name.trim())) problems.push(`${rel}: outcome ${id} has no name`);
        if (o.by !== undefined && !["innowa", "owner", "anyone", "script"].includes(o.by)) problems.push(`${rel}: outcome ${id}: by is innowa, owner, anyone or script`);
        const pr = o.proof || {}, cs = [...(typeof pr.check === "string" ? [pr.check] : []), ...(Array.isArray(pr.checks) ? pr.checks : [])], word = typeof pr.word === "string" ? pr.word : !cs.length && o.decision ? "lead" : null;
        if (!cs.length && !word) problems.push(`${rel}: outcome ${id} has no proof (proof.check, proof.checks or proof.word)`);
        if (word && !["anyone", "lead"].includes(word)) problems.push(`${rel}: outcome ${id}: proof.word is anyone or lead`);
        if (word && cs.length) problems.push(`${rel}: outcome ${id}: its proof is checks or a word, not both`);
        if (o.decision && word === "anyone") problems.push(`${rel}: outcome ${id}: a decision is the lead's`);
        if (o.decision && !(typeof o.question === "string" && o.question.trim())) problems.push(`${rel}: outcome ${id}: a decision says its question`);
        for (const c of cs) if (!checks.has(c)) problems.push(`${rel}: outcome ${id} names check ${c}, which is not in checks/definitions/`);
        for (const k of Array.isArray(o.skills) ? o.skills : []) if (!existsSync(join(root, "skills", String(k), "SKILL.md"))) problems.push(`${rel}: outcome ${id} names skill ${k}, which is not in skills/`);
        for (const k of Array.isArray(o.scripts) ? o.scripts : []) if (!existsSync(join(root, "solvers", String(k).split("@")[0]))) problems.push(`${rel}: outcome ${id} names script ${k}, which is not in solvers/`); }
      continue; }
    const steps = Array.isArray(d.steps) ? d.steps : []; if (!steps.some((s) => s.kind === "stage")) problems.push(`${rel}: needs at least one stage`);
    // R233: a playbook's wiring. A script that gives candidates is followed by the owner's pick (form: pick-candidate), or by a
    // stage that puts one on the draft (script_apply): a confirm that places the draft straight after it would place nothing
    { const gives = (ref) => { const sid = String(ref).split("@")[0], dir = join(root, "solvers", sid); let g = "candidates"; try { const f = readdirSync(dir).filter((x) => /^\d+\.\d+\.\d+\.json$/.test(x)).sort((x, y) => x.localeCompare(y, undefined, { numeric: true })).pop(); if (f) g = JSON.parse(readFileSync(join(dir, f), "utf8")).gives || "candidates"; } catch { g = null; } return g; };
      for (const [k, st] of steps.entries()) { if (!(st.kind === "stage" && st.solver) || gives(st.solver) !== "candidates") continue; let taken = false;
        for (const t of steps.slice(k + 1)) { if (t.kind === "decision" && t.form === "pick-candidate") { taken = true; break; } if (t.kind === "stage" && (t.tools || []).includes("script_apply")) { taken = true; break; }
          if (t.kind === "stage" && t.solver && gives(t.solver) === "candidates") break;
          if (t.kind === "decision" && t.form === "confirm" && t.places === "draft") { problems.push(`${rel}: decision ${t.id} places the draft, but stage ${st.id} gives candidates and a candidate is never put on the draft by itself: make it form pick-candidate (R233)`); taken = true; break; } }
        if (!taken) problems.push(`${rel}: stage ${st.id} gives candidates, but no step after it picks one: follow it with a decision with form pick-candidate (R233)`); } }
    const ids = new Set(); for (const s of steps) { if (ids.has(s.id)) problems.push(`${rel}: step id ${s.id} is used twice`); ids.add(s.id);
      if (s.when !== undefined && !/^[a-z][a-z0-9-]*$/.test(String(s.when))) problems.push(`${rel}: step ${s.id}: when names a condition, like review-wanted`);
      if (s.kind === "decision" && s.sendBack !== undefined && !(typeof s.sendBack === "string" && steps.findIndex((x) => x.id === s.sendBack) >= 0 && steps.findIndex((x) => x.id === s.sendBack) < steps.indexOf(s))) problems.push(`${rel}: decision ${s.id}: sendBack names a stage before it, like make`);
      if (s.context !== undefined && (!Array.isArray(s.context) || !s.context.length || s.context.some((c) => !/^[a-z][a-z0-9-]*$/.test(String(c))))) problems.push(`${rel}: step ${s.id}: context is a list of source names, like ["brief", "run-so-far"]`);
      if (s.contextLimit !== undefined && !(Number.isInteger(s.contextLimit) && s.contextLimit >= 1000 && s.contextLimit <= 150000)) problems.push(`${rel}: step ${s.id}: contextLimit is tokens, 1000 to 150000`);
      const scopes = Array.isArray(d.scopes) && d.scopes.length ? d.scopes : ["project"];
      if (s.scopes !== undefined && (!Array.isArray(s.scopes) || !s.scopes.length || s.scopes.some((x) => !scopes.includes(x)))) problems.push(`${rel}: step ${s.id}: its scopes must be some of the pipeline's (${scopes.join(", ")})`);
      if (s.kind === "stage") { if (!s.outcome) problems.push(`${rel}: stage ${s.id} has no outcome`);
        if (s.solver !== undefined) { const sid = String(s.solver).split("@")[0]; if (!existsSync(join(root, "solvers", sid))) problems.push(`${rel}: stage ${s.id} names solver ${s.solver}, which is not in solvers/`);
          if (s.agent !== undefined || s.code !== undefined) problems.push(`${rel}: stage ${s.id}: a solver stage has no agent or code`); }
        else if (s.code !== undefined) { if (!/^[a-z][a-z0-9-]*$/.test(String(s.code))) problems.push(`${rel}: stage ${s.id}: code names a code stage, like prepare-proposal`); if (s.agent !== undefined) problems.push(`${rel}: stage ${s.id}: a code stage has no agent`); }
        else if (s.by !== undefined) { // R115: a step Innowa works in the chat with the stage's own tools; instructions say how
          if (s.by !== "innowa") problems.push(`${rel}: stage ${s.id}: by is "innowa" or left out`);
          if (s.agent !== undefined || s.session !== undefined) problems.push(`${rel}: stage ${s.id}: a step by Innowa has no agent and is not a session`);
          if (s.instructions !== undefined && !(Array.isArray(s.instructions) && s.instructions.every((x) => typeof x === "string" && x.trim()))) problems.push(`${rel}: stage ${s.id}: instructions is a list of sentences`); }
        else if (!agents.has(s.agent)) problems.push(`${rel}: stage ${s.id} names agent ${s.agent}, which is not in agents/`);
        else if (s.session !== true) problems.push(`${rel}: stage ${s.id}: an agent no longer works a stage on its own (R116): make it a step by Innowa (by: innowa, with the agent's skill) or a session on a PC (session: true)`);
        // R82: a session stage (session: true) is a full Claude session on the owner's PC; its skills are skills/<name>/SKILL.md
        if (s.session !== undefined && s.session !== true) problems.push(`${rel}: stage ${s.id}: session is true or left out`);
        if (s.skills !== undefined) { if (!s.session && s.by !== "innowa") problems.push(`${rel}: stage ${s.id}: skills are for a step by Innowa or a session stage (session: true)`); // R116 step 3
          if (!Array.isArray(s.skills)) problems.push(`${rel}: stage ${s.id}: skills is a list of skill names`); else for (const k of s.skills) if (!existsSync(join(root, "skills", String(k), "SKILL.md"))) problems.push(`${rel}: stage ${s.id} names skill ${k}, which is not in skills/`); }
        if (!Array.isArray(s.checks) || !s.checks.length) problems.push(`${rel}: stage ${s.id} has no checks`); for (const c of s.checks || []) if (!checks.has(c)) problems.push(`${rel}: stage ${s.id} names check ${c}, which is not in checks/definitions/`); }
      else if (s.kind === "decision") { if (s.places !== undefined && !(s.places === "draft" && s.form === "confirm")) problems.push(`${rel}: decision ${s.id}: places is "draft", on a confirm decision`);
        if (!FORMS.includes(s.form)) problems.push(`${rel}: decision ${s.id} must use a form the app knows: ${FORMS.join(", ")}`); if (!s.question) problems.push(`${rel}: decision ${s.id} has no question`); }
      else problems.push(`${rel}: step ${s.id} must be a stage or a decision`); }
  } } } catch (e) { if (e.code !== "ENOENT") problems.push(`pipelines: ${e.message}`); }
// lessons/<agent id>.md and lessons/all.md: Markdown, one lesson per line (agents that name the lessons source are given them).
for (const n of (() => { try { return readdirSync(join(root, "lessons")); } catch { return []; } })()) if (n !== ".gitkeep" && n !== "README.md" && !(/^[a-z][a-z0-9-]*\.md$/.test(n) && (n === "all.md" || agents.has(n.slice(0, -3)) || existsSync(join(root, "pipelines", n.slice(0, -3)))))) problems.push(`lessons/${n}: lessons are lessons/all.md, lessons/<agent id>.md for an agent in agents/, or lessons/<playbook>.md for a pipeline in pipelines/ (R115)`);
// materials (R92): how a finish is shown in 3D. library/materials/<id>.json, its id a part's slot (wood, metal, glass) or a
// kind (wall, slab, door): {id, name, color: #rrggbb, roughness?, metalness?, opacity? (each 0 to 1), map?, hatch?, from?, about?}.
// R377: map, its texture: {image: a picture beside it (library/materials/<file>.png|jpg|webp) or a data: URL, or script: a
// texture script (export function texture(settings, kit)), settings?, size: [w, h] mm}; hatch: {lines: [{angle?, spacing, dash?, stagger?}]}.
const matFiles = (() => { try { return readdirSync(join(root, "library", "materials")); } catch { return []; } })();
for (const n of matFiles) {
  const rel = `library/materials/${n}`; if (n === ".gitkeep") continue;
  if (/^[a-z0-9][a-z0-9.-]*\.(png|jpe?g|webp)$/.test(n)) { const used = matFiles.some((j) => j.endsWith(".json") && (() => { try { return (JSON.parse(readFileSync(join(root, "library", "materials", j), "utf8")).map || {}).image === n; } catch { return false; } })());
    if (!used) problems.push(`${rel}: a picture here is a material's texture: no material names it (map.image)`); continue; }
  if (!/^[a-z][a-z0-9-]*\.json$/.test(n)) { problems.push(`${rel}: a material is library/materials/<id>.json`); continue; }
  let r = null; try { r = JSON.parse(readFileSync(join(root, rel), "utf8")); } catch { problems.push(`${rel}: not valid JSON`); continue; }
  if (!r || typeof r !== "object" || Array.isArray(r)) { problems.push(`${rel}: a material is a JSON object`); continue; }
  if (r.id !== n.replace(/\.json$/, "")) problems.push(`${rel}: id must be ${n.replace(/\.json$/, "")}`);
  if (!String(r.name || "").trim()) problems.push(`${rel}: name is required`);
  if (!/^#[0-9a-fA-F]{6}$/.test(String(r.color || ""))) problems.push(`${rel}: color must be a hex colour, #rrggbb`);
  for (const k of ["roughness", "metalness", "opacity"]) if (r[k] != null && !(typeof r[k] === "number" && r[k] >= 0 && r[k] <= 1)) problems.push(`${rel}: ${k} must be a number from 0 to 1`);
  if (r.opacity === 0) problems.push(`${rel}: opacity 0 would hide the part`);
  if (r.map != null) { const m = r.map;
    if (!m || typeof m !== "object" || (!m.image && !m.script)) problems.push(`${rel}: map is {image} or {script}, with size [w, h] mm`);
    else { if (m.image != null && !(/^data:image\/(png|jpeg|webp);base64,/.test(String(m.image)) ? String(m.image).length <= 600000 : matFiles.includes(String(m.image)))) problems.push(`${rel}: map.image is a picture beside it in library/materials, or a data: URL of at most 600 KB`);
      if (m.script != null && !(typeof m.script === "string" && /export\s+function\s+texture\b/.test(m.script) && m.script.length <= 65536)) problems.push(`${rel}: map.script exports function texture(settings, kit), at most 64 KB`);
      if (m.size != null && !(Array.isArray(m.size) && m.size.length === 2 && m.size.every((v) => typeof v === "number" && v > 0))) problems.push(`${rel}: map.size is [w, h] in mm`); } }
  if (r.hatch != null && !(r.hatch && Array.isArray(r.hatch.lines) && r.hatch.lines.length && r.hatch.lines.length <= 6 && r.hatch.lines.every((l) => l && typeof l.spacing === "number" && l.spacing > 0))) problems.push(`${rel}: hatch is {lines: [1 to 6 {angle?, spacing, dash?, stagger?}]}`);
  for (const k of Object.keys(r)) if (!["id", "name", "color", "roughness", "metalness", "opacity", "map", "hatch", "from", "about"].includes(k)) problems.push(`${rel}: ${k} is not something a material says`); }
// solvers/<id>/<version>.js with its manifest <version>.json (R62 step 3): code that defines solve(input, geo); the manifest says what it reads
for (const id of (() => { try { return readdirSync(join(root, "solvers")); } catch { return []; } })()) { if (id === ".gitkeep") continue;
  if (!/^[a-z0-9-]+$/.test(id)) { problems.push(`solvers/${id}: a solver's folder is its id, lower case with hyphens`); continue; }
  for (const f of readdirSync(join(root, "solvers", id))) { const rel = `solvers/${id}/${f}`, m = /^(\d+\.\d+\.\d+)\.(js|json)$/.exec(f);
    if (!m) { problems.push(`${rel}: a solver is <version>.js with its manifest <version>.json`); continue; }
    const other = join(root, "solvers", id, `${m[1]}.${m[2] === "js" ? "json" : "js"}`); if (!existsSync(other)) problems.push(`${rel}: its ${m[2] === "js" ? "manifest .json" : "code .js"} is missing`);
    if (m[2] === "json") { let j = null; try { j = JSON.parse(readFileSync(join(root, rel), "utf8")); } catch { problems.push(`${rel}: not valid JSON`); continue; }
      if (j.id !== id) problems.push(`${rel}: id must be ${id}`); if (!String(j.name || "").trim() || !String(j.about || "").trim()) problems.push(`${rel}: name and about are required`);
      // R116 step 4b: a script says what it gives, where it runs, what it reads and when to use it
      if (j.gives !== undefined && !["candidates", "report", "files"].includes(j.gives)) problems.push(`${rel}: gives is candidates, report or files`);
      if (j.scopes !== undefined && !(Array.isArray(j.scopes) && j.scopes.length && j.scopes.every((x) => ["project", "library", "studio"].includes(x)))) problems.push(`${rel}: scopes lists project, library or studio`);
      if ((j.gives || "candidates") === "candidates" && j.scopes !== undefined && j.scopes.join() !== "project") problems.push(`${rel}: a script that gives candidates works in a project`);
      if (j.reads !== undefined && !(Array.isArray(j.reads) && j.reads.every((x) => ["project", "library", "library-checks", "given", "designs", "records", "pack"].includes(x)))) problems.push(`${rel}: reads lists project, library, library-checks, given, designs, records or pack`);
      if (j.useWhen !== undefined && !String(j.useWhen).trim()) problems.push(`${rel}: useWhen, when given, says when to use it`);
      if (j.needs !== undefined && !(Array.isArray(j.needs) && j.needs.every((x) => checks.has(String(x))))) problems.push(`${rel}: needs lists checks in checks/definitions/ that the project must pass before the script runs (R242)`);
      if (j.roles !== undefined && !(Array.isArray(j.roles) && j.roles.every((r) => /^[a-z][a-z0-9-]*$/.test(r)))) problems.push(`${rel}: roles lists role ids`); // a solver for a model before 4.2
      if (j.uses !== undefined && !(Array.isArray(j.uses) && j.uses.every((r) => /^[a-z][a-z0-9-]*$/.test(r)))) problems.push(`${rel}: uses lists the space uses and Placement kinds it reads`); }
    else if (!/function solve\s*\(/.test(readFileSync(join(root, rel), "utf8"))) problems.push(`${rel}: it must define function solve(input, geo)`); } }
for (const p of problems) console.log("FAIL", p);
const said = problems.length; // the checks below add to the list: theirs are said at the end
// skills/<name>/SKILL.md (R82): front matter with name (matching the folder) and about; the text a session stage is given
for (const n of (() => { try { return readdirSync(join(root, "skills")); } catch { return []; } })()) { if (n === ".gitkeep" || n === "README.md") continue;
  const f = join(root, "skills", n, "SKILL.md"); if (!/^[a-z][a-z0-9-]*$/.test(n)) { problems.push(`skills/${n}: a skill's folder name is lower case, like blender-detail`); continue; }
  if (!existsSync(f)) { problems.push(`skills/${n}: SKILL.md is missing`); continue; }
  const t = readFileSync(f, "utf8"), fm = /^---\n([\s\S]*?)\n---\n/.exec(t);
  if (!fm || !new RegExp(`^name: ${n}$`, "m").test(fm[1]) || !/^about: \S/m.test(fm[1])) problems.push(`skills/${n}/SKILL.md: front matter needs name: ${n} and about: …`); }
// proposals/<kind>/<name>@<version>.json (R116 step 4): records the app commits (a playbook, a script, a skill); the proposals
// Action turns each into a pull request that adds its files and removes the record
for (const kind of (() => { try { return readdirSync(join(root, "proposals")); } catch { return []; } })()) { if (kind === ".gitkeep" || kind === "README.md") continue;
  if (!PROPOSAL_KINDS[kind]) { problems.push(`proposals/${kind}: the kinds are ${Object.keys(PROPOSAL_KINDS).join(", ")}`); continue; }
  for (const n of readdirSync(join(root, "proposals", kind))) { if (n === ".gitkeep") continue; let rec = null; try { rec = JSON.parse(readFileSync(join(root, "proposals", kind, n), "utf8")); } catch { continue; } problems.push(...recordProblems(kind, n, rec)); } }
// forms/<id>/<version>.json (R209: what was addons/ and pages/): a Form, what is recorded (fields, on) and how it is shared with
// people outside the app (layouts of tabs of blocks, can, access, opens), with its custom blocks in forms/<id>/blocks/ (R206).
// The app checks one fully (managers/projects/addons.js, pages.js); here the shape it relies on.
const FTYPES = ["text", "longtext", "number", "length", "date", "choice", "photos", "person", "phone", "email"]; // R273: phone, email
const BLOCKS = { text: null, plan: "see", "3d": "see", sheets: "see", "record-form": "records", records: "see", report: "see", decisions: "decide", upload: "upload", comments: "comment", checklist: "records", files: "see", custom: null };
const CANRE = /^(see|comment|upload|decide|edit|records(:[a-z][a-z0-9-]{1,40})?|run(:[a-z0-9-]{1,60})?)$/;
const hasCan = (can, need, form) => !need || (need === "records" ? can.includes("records") || (form ? can.includes(`records:${form}`) : can.some((c) => c.startsWith("records:"))) || (form === "comments" && can.includes("comment")) : can.includes(need));
for (const top of ["addons", "pages"]) if (existsSync(join(root, top))) problems.push(`${top}/: since R209 add-ons and pages are forms, in forms/`);
for (const id of (() => { try { return readdirSync(join(root, "forms")); } catch { return []; } })()) { if (id === ".gitkeep" || id === "README.md") continue;
  if (!/^[a-z][a-z0-9-]*$/.test(id)) { problems.push(`forms/${id}: a form's folder is its id, lower case with hyphens`); continue; }
  const blocks = new Set((() => { try { return readdirSync(join(root, "forms", id, "blocks")); } catch { return []; } })());
  for (const b of blocks) if (!/^[a-z0-9][a-z0-9-]{0,40}\.html$/.test(b)) problems.push(`forms/${id}/blocks/${b}: a custom block is <name>.html`);
  for (const f of readdirSync(join(root, "forms", id))) { if (f === "blocks") continue; const rel = `forms/${id}/${f}`, m = /^(\d+\.\d+\.\d+)\.json$/.exec(f); if (!m) { problems.push(`${rel}: a form is kept as <version>.json`); continue; }
    let a = null; try { a = JSON.parse(readFileSync(join(root, rel), "utf8")); } catch (e) { problems.push(`${rel}: not JSON (${e.message})`); continue; }
    if (a.id !== `${id}@${m[1]}`) problems.push(`${rel}: its id is ${a.id}, kept as ${id}@${m[1]}`);
    if (!a.name || !a.about) problems.push(`${rel}: name and about are required`);
    const F = Array.isArray(a.fields) ? a.fields : [], layouts = Array.isArray(a.layouts) ? a.layouts : [];
    if (!F.length && !layouts.length) problems.push(`${rel}: a form records (fields) or is shared (layouts), or both`);
    if (F.length && (!Array.isArray(a.on) || !a.on.length || a.on.some((x) => !["element", "level", "project"].includes(x)))) problems.push(`${rel}: on lists element, level or project`);
    const keys = new Set(); for (const fl of F) { if (!fl || !/^[a-z][a-z0-9_]{0,30}$/.test(String(fl.key || "")) || keys.has(fl.key)) problems.push(`${rel}: each field has its own short key`); else keys.add(fl.key);
      if (!FTYPES.includes(fl && fl.type)) problems.push(`${rel}: field ${fl && fl.key}: type is one of ${FTYPES.join(", ")}`);
      if (fl && fl.type === "choice" && (!Array.isArray(fl.options) || !fl.options.length || (fl.default != null && !fl.options.some((o) => o.id === fl.default)))) problems.push(`${rel}: field ${fl.key}: a choice lists its options, and its default is one of them`); }
    for (const x of stepProblems(a)) problems.push(`${rel}: ${x}`); // R273: steps, settings, colour on the space, privacy
    if (!layouts.length) continue;
    const can = Array.isArray(a.can) ? a.can : []; if (!can.length || can.some((c) => !CANRE.test(String(c)))) problems.push(`${rel}: can lists see, comment, records(:<form>), upload, decide, run(:<playbook>), edit`);
    if (!Array.isArray(a.access) || !a.access.length || a.access.some((x) => !["people", "link"].includes(x))) problems.push(`${rel}: access lists people and/or link`);
    if (a.opens != null && !["shared", "kept-from-records", "preferred"].includes(a.opens)) problems.push(`${rel}: opens is shared, kept-from-records or preferred`);
    const lids = new Set();
    for (const L of layouts) { if (!L || !/^[a-z][a-z0-9-]{0,30}$/.test(String(L.id || "")) || !L.name || lids.has(L.id)) { problems.push(`${rel}: each layout has its own id (a short word) and a name`); continue; } lids.add(L.id);
      const tabs = Array.isArray(L.tabs) ? L.tabs : []; if (!tabs.length) problems.push(`${rel}: layout ${L.id}: tabs lists its tabs, each with its blocks`);
      for (const t of tabs) if (!t || !/^[a-z][a-z0-9-]{0,30}$/.test(String(t.id || "")) || !t.name) problems.push(`${rel}: layout ${L.id}: each tab has an id (a short word starting with a letter) and a name`);
      for (const t of tabs) for (const b of (t && t.blocks) || []) { const k = b && b.block, form = k === "comments" ? "comments" : b.form || (F.length && ["record-form", "records", "report", "plan", "3d"].includes(k) ? id : null);
        if (!(k in BLOCKS)) { problems.push(`${rel}: ${L.id}/${t.id}: block ${k} is not one the app gives`); continue; }
        if (!hasCan(can, BLOCKS[k], form)) problems.push(`${rel}: ${L.id}/${t.id}: a ${k} block needs can ${BLOCKS[k]}${form ? ` (records:${form})` : ""}`);
        if (k === "custom" && !blocks.has(String(b.file || "").replace(/^blocks\//, ""))) problems.push(`${rel}: ${L.id}/${t.id}: its custom block ${b.file} is not in forms/${id}/blocks`);
        if (["record-form", "checklist"].includes(k) && !(form && existsSync(join(root, "forms", form)))) problems.push(`${rel}: ${L.id}/${t.id}: ${k} keeps records in a form that is not in forms/: ${form}`); } } } }
// roles/<id>/<version>.json (R272): role types, each a base role of the Studio and the grants it adds (forms, apps, shared design options)
for (const id of (() => { try { return readdirSync(join(root, "roles")); } catch { return []; } })()) { if (id === ".gitkeep" || id === "README.md") continue;
  if (!/^[a-z][a-z0-9-]*$/.test(id)) { problems.push(`roles/${id}: a role type's folder is its id, lower case with hyphens`); continue; }
  for (const f of readdirSync(join(root, "roles", id))) { const rel = `roles/${id}/${f}`, m = /^(\d+\.\d+\.\d+)\.json$/.exec(f); if (!m) { problems.push(`${rel}: a role type is kept as <version>.json`); continue; }
    let r = null; try { r = JSON.parse(readFileSync(join(root, rel), "utf8")); } catch (e) { problems.push(`${rel}: not JSON (${e.message})`); continue; }
    if (r.id !== `${id}@${m[1]}`) problems.push(`${rel}: its id is ${r.id}, kept as ${id}@${m[1]}`);
    for (const x of roleTypeProblems(r)) problems.push(`${rel}: ${x}`);
    for (const g of Array.isArray(r.grants) ? r.grants : []) { const fm = /^form:([a-z][a-z0-9-]*):/.exec(String(g)); if (fm && !existsSync(join(root, "forms", fm[1]))) problems.push(`${rel}: ${g}: there is no form ${fm[1]} in forms/`); } } }
// look/firm.json (R207): how shared pages look; a logo is an SVG with no script
for (const f of (() => { try { return readdirSync(join(root, "look")); } catch { return []; } })()) { const rel = `look/${f}`;
  if (f === "firm.json") { try { const L = JSON.parse(readFileSync(join(root, rel), "utf8")); for (const k of ["accent", "ink", "paper", "chip"]) if (L[k] != null && !/^#[0-9a-f]{6}$/i.test(String(L[k]))) problems.push(`${rel}: ${k} is #rrggbb`); if (L.logo && !existsSync(join(root, L.logo))) problems.push(`${rel}: its logo ${L.logo} is not there`); } catch (e) { problems.push(`${rel}: not JSON (${e.message})`); } }
  else if (/\.svg$/.test(f)) { const t = readFileSync(join(root, rel), "utf8"); if (/<script|\son\w+\s*=/i.test(t)) problems.push(`${rel}: a logo has no script`); }
  else if (f !== "README.md") problems.push(`${rel}: look holds firm.json and SVG logos`); }
// apps/<id>/<version>.json (R239): an app, a job set up for Innowa; its skills are in skills/, its instructions in its own folder
for (const id of (() => { try { return readdirSync(join(root, "apps")); } catch { return []; } })()) { if (id === ".gitkeep" || id === "README.md") continue;
  if (!/^[a-z][a-z0-9-]*$/.test(id)) { problems.push(`apps/${id}: an app's folder is its id, lower case with hyphens`); continue; }
  for (const f of readdirSync(join(root, "apps", id))) { const rel = `apps/${id}/${f}`;
    if (/^[a-z0-9-]+\.(md|html)$/.test(f)) continue; const m = /^(\d+\.\d+\.\d+)\.json$/.exec(f); if (!m) { if (/^[a-z0-9-]+\.json$/.test(f)) continue; problems.push(`${rel}: an app's folder holds <version>.json, its instructions (.md) and, for a site, its page (.html) and starting words (.json)`); continue; }
    let a = null; try { a = JSON.parse(readFileSync(join(root, rel), "utf8")); } catch { continue; } // not JSON: said above
    for (const p of appProblems(a)) problems.push(`${rel}: ${p}`);
    if (a && a.id && a.id !== `${id}@${m[1]}`) problems.push(`${rel}: its id is ${a.id}, but it is kept as ${id}@${m[1]}`);
    for (const k of (a && Array.isArray(a.skills) ? a.skills : [])) if (!existsSync(join(root, "skills", String(k), "SKILL.md"))) problems.push(`${rel}: names skill ${k}, which is not in skills/`);
    if (a && a.instructions && !existsSync(join(root, "apps", id, String(a.instructions)))) problems.push(`${rel}: its instructions ${a.instructions} are not in its folder`);
    if (a && a.site && !siteProblems(a.site).length) { const S = a.site, t = join(root, "apps", id, String(S.template)); // R260: the page fills from the starting words
      if (!existsSync(t)) problems.push(`${rel}: its page ${S.template} is not in its folder`);
      else { let st = {}; if (S.start) { try { st = JSON.parse(readFileSync(join(root, "apps", id, String(S.start)), "utf8")); } catch (e) { problems.push(`${rel}: its starting words ${S.start} are missing or not JSON`); } }
        for (const k of Object.keys(st || {})) if (!S.sections.some((x) => x.key === k)) problems.push(`${rel}: its starting words have ${k}, which is no section`);
        try { const html = fill(readFileSync(t, "utf8"), { ...cleanContent(S, st), year: "2026" }); if (/<script/i.test(html)) problems.push(`${rel}: its page has a script: a site's page is words and pictures`); }
        catch (e) { problems.push(`${rel}: its page ${S.template}: ${e.message}`); } } } } }
// R226: the drawings traced so far, replayed with the newest trace-plan and scored against what each drawing shows
{ const r = replayDrawings(root); for (const p of r.problems) problems.push(p); }
for (const p of problems.slice(said)) console.log("FAIL", p);
console.log(`content: ${problems.length} problem${problems.length === 1 ? "" : "s"}`); process.exit(problems.length ? 1 : 0);
