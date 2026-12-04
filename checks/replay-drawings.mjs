// checks/replay-drawings.mjs — replayed drawings (R226): the drawings traced so far, kept as test cases and scored by plain
// code. Each is checks/drawings/<id>/ with plan.json (the plan file as traced) and expected.json (what the drawing shows:
// the numbers, the spaces on each level, the room each door opens into and, where it is known, the end it hangs from; the way each stair climbs and turns).
// The newest trace-plan script is run on each plan with the Library as it is here; nothing is read from a model.
//   node checks/replay-drawings.mjs [content folder]     prints the score of each drawing; exit 1 when one is off
// checks/validate.js runs it too, so a change to trace-plan or the Library that breaks a traced drawing fails the check.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const J = (f) => JSON.parse(readFileSync(f, "utf8")), dirs = (d) => { try { return readdirSync(d); } catch { return []; } };
const newest = (d) => dirs(d).map((f) => /^(\d+)\.(\d+)\.(\d+)\.js$/.exec(f)).filter(Boolean).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]).pop();

/** The Library as a script is given it (reads: library): each Object's newest version. @param {string} root */
export function libraryFor(root) { const out = [];
  for (const c of dirs(join(root, "library", "objects"))) for (const f of dirs(join(root, "library", "objects", c))) { if (!/^\d+\.\d+\.\d+\.json$/.test(f)) continue;
    const o = J(join(root, "library", "objects", c, f)); out.push({ id: o.id, name: o.name, contract: o.contract, kind: o.kind || o.role || null, on: o.on || "node" }); }
  return out; }

/**
 * Run every kept drawing. @param {string} root the content folder
 * @returns {{script: string, rows: {id: string, ok: boolean, score: string, problems: string[]}[], problems: string[]}}
 */
export function replayDrawings(root) {
  const v = newest(join(root, "solvers", "trace-plan")); if (!v) return { script: "", rows: [], problems: ["solvers/trace-plan: no script to replay the drawings with"] };
  const solve = new Function(`${readFileSync(join(root, "solvers", "trace-plan", v[0]), "utf8")}\nreturn solve;`)(), library = libraryFor(root), rows = [], all = [];
  for (const id of dirs(join(root, "checks", "drawings"))) { const dir = join(root, "checks", "drawings", id), rel = `checks/drawings/${id}`, bad = []; if (id === "README.md") continue;
    if (!existsSync(join(dir, "plan.json")) || !existsSync(join(dir, "expected.json"))) { all.push(`${rel}: a kept drawing is plan.json with expected.json`); continue; }
    let plan, want, out; try { plan = J(join(dir, "plan.json")); want = J(join(dir, "expected.json")); out = solve({ settings: { plan }, library }); } catch (e) { all.push(`${rel}: ${e.message}`); continue; }
    const c = (out.candidates || [])[0]; if (!c) { all.push(`${rel}: trace-plan gave no candidate: ${out.note}`); continue; }
    let checked = 0, right = 0; const say = (ok, text) => { checked++; if (ok) right++; else bad.push(text); };
    for (const [k, n] of Object.entries(want.numbers || {})) say((c.numbers || {})[k] === n, `${k}: ${(c.numbers || {})[k]} traced, ${n} on the drawing`);
    // what the operations make, read back plainly: points, lines, the spaces named and the doors put in
    const node = new Map(), seg = new Map(), named = {}, doors = [], stairs = [];
    for (const o of c.ops) { const i = o.input;
      if (o.op === "add_node") node.set(i.id, i); else if (o.op === "add_segment") seg.set(i.id, i);
      else if (o.op === "faces_from_lines" && i.name) (named[i.level] = named[i.level] || []).push(i.name);
      else if (o.op === "place" && i.on && i.on.node && /stair/.test(String(i.objectRef))) stairs.push({ level: (node.get(i.on.node) || {}).level, rotation: i.rotation || 0, mirror: !!i.mirror });
      else if (o.op === "put_in") { const s = seg.get(i.segment), a = node.get(s.a), b = node.get(s.b), len = Math.hypot(b.x - a.x, b.y - a.y), dx = (b.x - a.x) / len, dy = (b.y - a.y) / len;
        doors.push({ level: s.level, at: [a.x + dx * i.station, a.y + dy * i.station], a, dx, dy, station: i.station, width: i.width || 900, params: i.params || {} }); } }
    for (const [lv, names] of Object.entries(want.spaces || {})) say(JSON.stringify([...(named[lv] || [])].sort()) === JSON.stringify([...names].sort()), `${lv}: the spaces are ${(named[lv] || []).join(", ") || "none"}; the drawing has ${names.join(", ")}`);
    const pointOf = (lv, name) => { const L = (plan.levels || []).find((x) => x.id === lv), sp = L && (L.spaces || []).find((x) => x.name === name); return sp ? sp.at : null; };
    for (const d of want.doors || []) { const got = doors.find((x) => x.level === d.level && Math.hypot(x.at[0] - d.at[0], x.at[1] - d.at[1]) <= 10), what = `${d.level}: the door at ${d.at}`;
      if (!got) { say(false, `${what} was not placed`); continue; }
      if (!got.params.swing) { say(false, `${what} has no swing set`); continue; }
      const sgn = got.params.swing === "left" ? 1 : -1, p = pointOf(d.level, d.into);
      if (d.into === "outside") say(true, ""); else if (!p) say(false, `${what}: ${d.into} is not a space in the plan`);
      else { const side = Math.sign((p[0] - got.at[0]) * -got.dy + (p[1] - got.at[1]) * got.dx); say(side === sgn, `${what} swings away from ${d.into}`); }
      if (d.hinge) { const st = got.station + (got.params.hinge === "end" ? 1 : -1) * got.width / 2, h = [got.a.x + got.dx * st, got.a.y + got.dy * st];
        say(Math.hypot(h[0] - d.hinge[0], h[1] - d.hinge[1]) <= 60, `${what} hangs from ${Math.round(h[0])}, ${Math.round(h[1])}; the drawing shows ${d.hinge}`); } }
    // R224: each stair climbs the way the drawing's arrow points (up: degrees, 0 east, counter-clockwise) and turns to the side it shows
    for (const d of want.stairs || []) { const turn = (((Number(d.up) - 90) % 360) + 360) % 360, got = stairs.find((x) => x.level === d.level && Math.abs(x.rotation - turn) < 0.5 && (d.turn == null || x.mirror === (d.turn === "left")));
      say(!!got, `${d.level}: no stair climbs towards ${d.up}°${d.turn ? ` and turns ${d.turn}` : ""}`); }
    rows.push({ id, ok: !bad.length, score: `${right} of ${checked}`, problems: bad }); for (const b of bad) all.push(`${rel}: ${b}`); }
  return { script: `trace-plan@${v[0].replace(/\.js$/, "")}`, rows, problems: all };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const r = replayDrawings(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), ".."));
  console.log(`Replayed drawings with ${r.script}:`); for (const x of r.rows) { console.log(`  ${x.ok ? "ok  " : "OFF "} ${x.id}: ${x.score} right`); for (const p of x.problems) console.log(`       ${p}`); }
  for (const p of r.problems.filter((q) => !r.rows.some((x) => x.problems.some((b) => q.endsWith(b))))) console.log(`  ${p}`);
  process.exit(r.problems.length ? 1 : 0);
}
