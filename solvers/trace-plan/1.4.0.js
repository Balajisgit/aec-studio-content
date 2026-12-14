// solvers/trace-plan 1.4.0 — Trace a plan (1.4.0, R323: free shapes for a concept model, each a ring of points with an Object on it, a concept mass; 1.3.2: a point already in the project, or one an item stands on, is used, never added again within the snap; R220; R241: a use that says it is not a room, on a space a floor is laid on, is said; R223: door swings; R225: counts and sizes checked against the drawing;
// R224: an item mirrored, and a stair placed by where it starts and which way is up; R228: an item stood with its back
// to a wall as its Object says, a room set placed by one line, a size that does not fit its Object pulled back and said): a floor plan read from a drawing (by Claude or Innowa) as a short plan
// file, made into the model in one step with no tokens. In: settings.plan, the plan file (an object, or its JSON as text):
//   {objects: {alias: "id@version" | a whole Object entry (a Project Object made for this plan)},
//    uses?: [{id, name, open?: "semi" | "open", room?}] (the spaces' uses when the project has no typology; open: semi for a
//      roofed room open at a side, a portico, a sit-out, a balcony; open for a terrace or a courtyard; room: false only for
//      what is not a room at all, a plot or a footprint: it is listed apart from the rooms and counts in no area, R241),
//    levels: [{id, name?, elevation, height, floor?: alias, slab?: alias,
//      walls: [{pts: [[x, y], ...], closed?, as?: alias | null (null or none: a bare line, an opening with nothing in it), params?}],
//      openings: [{at: [x, y], width, as: alias, params?, opensInto?: a space's name on this level (R223: a door swings into it;
//        "outside" for none of them), hingeAt?: [x, y] (a point nearer the hinge end; not given: the end nearer the room's
//        side wall), swing?: false (a door with no swing to set)}],
//      spaces: [{name, use?, at: [x, y], void?: true (no floor, no slab), floor?: alias | null, slab?: alias | null}],
//      items: [{as: alias, at: [x, y], rotation?, mirror?: true (flipped left to right, R224), z?, params?}
//        or, a stair (R224): {as: alias, start: [x, y] (the middle of the first step's front edge), up: "north" | "south" |
//        "east" | "west" | degrees (0 east, counter-clockwise) | [dx, dy] (the way the first flight climbs), turn?: "left" |
//        "right" (a dog-leg: the side the second flight comes back on, seen walking up; right when not said), params}],
//      shapes?: [{as: alias (an Object on a face: mass.concept), pts: [[x, y], ...] (its outline, three points or more), params?,
//        name?}] (1.4.0, R323: a free shape for a concept model: a ramp, a canopy, a pool, a lawn, a mass; drawn on lines that
//        divide nothing, so it makes no space and splits no wall; keep its outline off the wall lines),
//      sets?: [{as: a Layout's id or contract (layout.toilet-set), at: [x, y] (its origin), rotation?, mirror?: true}] (R228: a room
//        set, placed as its Objects),
//      counts?: {doors, windows, items} (R225: as counted on the drawing, before writing the entries),
//      dims?: [{a: [x, y], b: [x, y], is: mm}] (a dimension written on the drawing, between the two points it measures)}],
//    spaces may carry size: [mm, mm] (the room size written on the drawing), measured as sizes says: "clear" (wall face to
//    wall face; the default) or "centre" (line to line); thickness?: {alias: mm} for the walls when sizes are clear}
// mm, x across, y up (kept as given, to the mm). Out: one candidate: the lines split where they meet, the walls on them, the openings centred where
// said, the spaces named, a floor (and a slab under it, on a floor above the lowest) on every space that is not a void, the
// items stood at their points. Lines join within settings.snap mm. Library Objects are named by id and pinned when the
// candidate is applied; an entry given whole is pinned as it is (a Project Object, for the owner to propose later).
// R228: an item with no rotation whose Object stands against a wall (its card's stands) and is drawn at one is turned so
// its back is to that wall and moved to touch its face (free: true leaves it as given; a rotation given is kept). A setting
// outside its Object's limits is pulled back to the limit and listed, and an opening wider or narrower than its Object fits
// is listed.
// R223: a door's hinge and swing are worked out from the room it opens into (left and right are of its line, start to end);
// a door that names no room is reported. R225: an opening or item whose Object is not in the Library or the plan is not
// placed and is listed; a stair given by its start has its point, its turn and its mirror worked out (the stair Objects it
// knows are in STARTS, until an Object says where it starts itself, R228); the counts, the written dimensions and the room sizes are compared with what was traced, and
// anything more than settings.tolerance mm off is listed. The whole list is in the answer's context.problems.

// R224: where a stair starts in its own frame, from its settings: x (left of its middle is minus) and its length along the
// climb; the first flight of a dog-leg is on the left, so its second comes back on the right unless it is mirrored.
const STARTS = {
  "structure.stair": { needs: ["length"], x: () => 0, length: (p) => p.length, turns: false },
  "structure.stair-dogleg": { needs: ["width", "gap", "going", "landing", "steps"], x: (p) => -(p.width + p.gap) / 2, length: (p) => p.landing + Math.ceil(p.steps / 2) * p.going, turns: true },
};
const WAYS = { east: 0, north: 90, west: 180, south: 270 };

function solve(input) {
  const S = input.settings || {}; let plan = S.plan; if (typeof plan === "string") { try { plan = JSON.parse(plan); } catch (e) { return { note: `The plan is not JSON: ${e.message}`, candidates: [] }; } }
  if (!plan || !Array.isArray(plan.levels) || !plan.levels.length) return { note: "Give the plan (settings.plan) with its levels.", candidates: [] };
  const snap = Math.max(1, Number(S.snap) || 5), ops = [], problems = [], objs = plan.objects || {}, lib = new Map((input.library || []).map((o) => [o.id, o]));
  const byContract = new Map((input.library || []).map((o) => [o.contract, o.id])), tol = Math.max(0, Number(S.tolerance) >= 0 ? Number(S.tolerance) : 50);
  const whole = new Map(Object.values(objs).filter((v) => v && typeof v === "object" && v.id).map((v) => [v.id, v]));
  const kindOf = (id) => { const o = whole.get(id) || lib.get(id); return o ? o.kind || o.role || null : null; }, known = (id) => !input.library || whole.has(id) || lib.has(id);
  const entry = (id) => whole.get(id) || lib.get(id) || null;
  const thick = (s) => { const t = s.params && Number(s.params.thickness); if (t > 0) return t; const al = s.alias != null && plan.thickness ? Number(plan.thickness[s.alias]) : NaN; if (al > 0) return al; const own = Number(((entry(s.as) || {}).params || {}).thickness); return own > 0 ? own : null; };
  const sets = new Map(); for (const y of input.layouts || []) { sets.set(y.id, y); sets.set(y.contract, y); }
  let swings = 0, stairs = 0, stood = 0, fromSets = 0; const unplaced = [], off = [], notes = [];
  const ref = (alias) => { if (alias == null) return null; const v = objs[alias] != null ? objs[alias] : alias;
    if (typeof v === "object") return v.id; if (/@\d/.test(v)) return v; return byContract.get(v) || v; };
  for (const v of Object.values(objs)) if (v && typeof v === "object") ops.push({ op: "pin_object", input: { object: v } });
  for (const v of Object.values(objs)) if (typeof v === "string" && /@\d/.test(v) && input.library && !lib.has(v)) problems.push(`${v} is not in the Library.`);
  const notRoom = new Set((Array.isArray(plan.uses) ? plan.uses : []).filter((u) => u && u.room === false).map((u) => u.id)); // R241
  if (Array.isArray(plan.uses) && plan.uses.length) ops.push({ op: "set_project", input: { spaces: { name: plan.usesName || "plan", uses: plan.uses } } });
  const have = new Set((input.levels || []).map((l) => l.id)), taken = new Set([...(input.points || []).map((p) => p.id)]);
  const P = (x) => Math.round(x), /* 1.0.1: exact mm as drawn; snap only joins points that close */ key = (p) => `${p[0]},${p[1]}`;
  const levels = [...plan.levels].sort((a, b) => (a.elevation || 0) - (b.elevation || 0)); let nN = 0, nS = 0, rooms = 0, walls = 0, opens = 0, items = 0, shapes = 0;
  // 1.3.2: a project traced before keeps its TN/TS ids: this trace's are T2N/T2S (then T3…), so no line's id is taken either
  const gen = Math.max(0, ...[...taken].map((id) => { const m = /^T(\d*)N\d+$/.exec(id); return m ? Number(m[1] || 1) : 0; })), tag = gen ? `T${gen + 1}` : "T";
  const nid = () => { let id; do id = `${tag}N${++nN}`; while (taken.has(id)); return id; }, sid = () => `${tag}S${++nS}`;
  for (const [k, L] of levels.entries()) {
    const lv = L.id || `L${k}`; const count = {};
    // 1.3.2: the points already on this level (a plot drawn first, a column, an earlier trace): a traced point within the snap
    // of one is that point, as the kernel would refuse a second one there; an item stands on a point already made where it is
    const there = (input.points || []).filter((q) => q.level === lv), close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < snap;
    const existingAt = (q) => { const e = there.find((x) => close([x.x, x.y], q)); return e ? e.id : null; }; let reused = 0;
    const shapePts = []; // 1.4.0: a shape's corners made on this level
    const held = new Set((input.placements || []).map((p) => p.where && p.where.node).filter(Boolean)), itemPts = []; // a point holds one Object (the kernel's rule)
    if (have.has(lv)) ops.push({ op: "edit_level", input: { id: lv, ...(L.name ? { name: L.name } : {}), elevation: L.elevation || 0, height: L.height || 3000 } });
    else ops.push({ op: "add_level", input: { id: lv, name: L.name || lv, elevation: L.elevation || 0, height: L.height || 3000, from: "empty" } });
    // the lines: each run's pieces, with what is on them
    const raw = [];
    for (const w of L.walls || []) { const pts = (w.pts || []).map((q) => [P(q[0]), P(q[1])]); const n = pts.length; if (n < 2) continue;
      for (let i = 0; i < (w.closed ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n]; if (a[0] === b[0] && a[1] === b[1]) continue; raw.push({ a, b, as: ref(w.as), alias: w.as, params: w.params || null }); } }
    // the points: every end, every crossing, every space's corner that lies on a line
    const pts = new Map(); const addPt = (p) => { const q = [P(p[0]), P(p[1])]; for (const [kk, v] of pts) if (Math.abs(v[0] - q[0]) <= snap && Math.abs(v[1] - q[1]) <= snap) return kk; pts.set(key(q), q); return key(q); };
    for (const r of raw) { addPt(r.a); addPt(r.b); }
    const cross = (r, s) => { const [x1, y1] = r.a, [x2, y2] = r.b, [x3, y3] = s.a, [x4, y4] = s.b, d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); if (Math.abs(d) < 1e-9) return null;
      const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d, u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / d, e = 1e-9;
      return t > -e && t < 1 + e && u > -e && u < 1 + e ? [x1 + t * (x2 - x1), y1 + t * (y2 - y1)] : null; };
    for (let i = 0; i < raw.length; i++) for (let j = i + 1; j < raw.length; j++) { const c = cross(raw[i], raw[j]); if (c) addPt(c); }
    const onLine = (p, r) => { const [ax, ay] = r.a, [bx, by] = r.b, L2 = (bx - ax) ** 2 + (by - ay) ** 2, t = ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / L2;
      if (t <= 0 || t >= 1) return null; const qx = ax + t * (bx - ax), qy = ay + t * (by - ay); return Math.hypot(p[0] - qx, p[1] - qy) <= snap ? t : null; };
    // 1.3.2: a level drawn or traced already (half its points or more are there): left out and said, never drawn twice
    const already = [...pts.values()].filter((q) => existingAt(q)).length;
    if (pts.size && already * 2 >= pts.size) { problems.push(`${lv}: ${already} of its ${pts.size} points are in the project already: it looks traced or drawn before, so it was left out (its walls would be drawn twice). Undo the earlier trace, or trace into a new design option.`); continue; }
    // split each run at the points on it; a piece drawn twice is one line (a wall wins over a bare line)
    const node = new Map(), seg = new Map(), segs = []; const nodeOf = (kk) => { if (!node.has(kk)) { const q = pts.get(kk), was = existingAt(q); if (was) { node.set(kk, was); reused++; } else { const id = nid(); node.set(kk, id); ops.push({ op: "add_node", input: { id, level: lv, x: q[0], y: q[1] } }); } } return node.get(kk); };
    const near = (p) => { for (const [kk, v] of pts) if (Math.abs(v[0] - p[0]) <= snap && Math.abs(v[1] - p[1]) <= snap) return kk; return null; };
    for (const r of raw) { const on = [[0, near(r.a)], [1, near(r.b)]]; for (const [kk, v] of pts) { const t = onLine(v, r); if (t != null) on.push([t, kk]); } on.sort((x, y) => x[0] - y[0]);
      for (let i = 0; i + 1 < on.length; i++) { const A = on[i][1], B = on[i + 1][1]; if (A === B) continue; const k2 = [A, B].sort().join("|"), was = seg.get(k2);
        if (was) { if (r.as && !was.as) { was.as = r.as; was.alias = r.alias; was.params = r.params; } continue; }
        const s = { id: sid(), A, B, as: r.as, alias: r.alias, params: r.params }; seg.set(k2, s); segs.push(s); } }
    for (const s of segs) { ops.push({ op: "add_segment", input: { id: s.id, level: lv, a: nodeOf(s.A), b: nodeOf(s.B) } }); if (s.as) { ops.push({ op: "place", input: { objectRef: s.as, on: { segment: s.id }, ...(s.params ? { params: s.params } : {}) } }); walls++; } }
    // the areas the lines close (each one's lines in order), and the area each named space is in
    const adj = new Map(); for (const s of segs) for (const [u, v] of [[s.A, s.B], [s.B, s.A]]) { if (!adj.has(u)) adj.set(u, []); adj.get(u).push({ to: v, s }); }
    const ang = (u, v) => { const a = pts.get(u), b = pts.get(v); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    for (const [u, list] of adj) list.sort((x, y) => ang(u, x.to) - ang(u, y.to));
    const used = new Set(), faces = [];
    for (const s of segs) for (const [u0, v0] of [[s.A, s.B], [s.B, s.A]]) { if (used.has(`${u0}>${v0}`)) continue; const ring = [], poly = []; let u = u0, v = v0, e = s, guard = 0;
      while (guard++ < 2000) { used.add(`${u}>${v}`); ring.push(e.id); poly.push(pts.get(u)); const list = adj.get(v), i = list.findIndex((x) => x.to === u);
        const nx = list[(i - 1 + list.length) % list.length]; u = v; v = nx.to; e = nx.s; if (u === u0 && v === v0) break; }
      let A2 = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; A2 += a[0] * b[1] - b[0] * a[1]; } if (A2 > 0) faces.push({ ring, poly, area: A2 / 2 }); }
    const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const faceAt = (p) => faces.filter((x) => inside(p, x.poly)).sort((a, b) => a.area - b.area)[0] || null;
    const placed = (L.spaces || []).map((sp) => ({ sp, f: faceAt(sp.at) })), same = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
    // R223: the side of its line a door swings to (the room it opens into) and the end it hangs from (given, or the end
    // nearer that room's side wall, so the leaf rests against it)
    const swingOf = (o, hit, w) => { const a = pts.get(hit.s.A), b = pts.get(hit.s.B), dx = (b[0] - a[0]) / hit.len, dy = (b[1] - a[1]) / hit.len, c = [a[0] + dx * hit.station, a[1] + dy * hit.station];
      const L2 = [c[0] - dy * 25, c[1] + dx * 25], R2 = [c[0] + dy * 25, c[1] - dx * 25], what = `the door at ${o.at[0]}, ${o.at[1]}`; let side = null, room = null;
      if (same(o.opensInto, "outside")) { const l = faceAt(L2), r = faceAt(R2); if (!l === !r) return { problem: `${lv}: ${what} opens outside, but ${l ? "both" : "neither"} of its sides ${l ? "are" : "is"} inside the plan.` }; side = l ? "right" : "left"; room = l || r; }
      else { const named = placed.filter((x) => same(x.sp.name, o.opensInto) && x.f); if (!named.length) return { problem: `${lv}: ${what} opens into ${o.opensInto}, which is not a space on this level.` };
        for (const x of named) { if (inside(L2, x.f.poly)) { side = "left"; room = x.f; break; } if (inside(R2, x.f.poly)) { side = "right"; room = x.f; break; } }
        if (!side) return { problem: `${lv}: ${what} is not on a wall of ${o.opensInto}.` }; }
      const half = (w || 900) / 2, s0 = hit.station - half, s1 = hit.station + half; let hinge = null;
      if (Array.isArray(o.hingeAt)) { const t = (o.hingeAt[0] - a[0]) * dx + (o.hingeAt[1] - a[1]) * dy; hinge = Math.abs(t - s0) <= Math.abs(t - s1) ? "start" : "end"; }
      else if (room) { let lo = -Infinity, hi = Infinity; const n = room.poly.length; // the room's corners on this wall's line, each side of the door
        for (let i = 0; i < n; i++) { const q = room.poly[i], pr = room.poly[(i - 1 + n) % n], nx = room.poly[(i + 1) % n];
          if (Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) > snap) continue; if (Math.abs((q[0] - pr[0]) * (nx[1] - q[1]) - (q[1] - pr[1]) * (nx[0] - q[0])) < 1) continue;
          const t = (q[0] - a[0]) * dx + (q[1] - a[1]) * dy; if (t <= s0 + snap) lo = Math.max(lo, t); if (t >= s1 - snap) hi = Math.min(hi, t); }
        hinge = s0 - lo <= hi - s1 ? "start" : "end"; }
      return { params: { swing: side, ...(hinge ? { hinge } : {}) } }; };
    // the openings: on the line through their point, centred there
    for (const o of L.openings || []) { const p = [o.at[0], o.at[1]], id = ref(o.as), kind = kindOf(id); let best = null;
      if (!id || !known(id)) { unplaced.push(`${lv}: the opening at ${p[0]}, ${p[1]} (${o.as}): its Object is not in the Library or the plan.`); continue; }
      for (const s of segs) { if (!s.as) continue; const a = pts.get(s.A), b = pts.get(s.B), t = onLine(p, { a, b }); if (t == null) continue; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); best = { s, station: Math.round(t * len), len }; break; }
      if (!best) { unplaced.push(`${lv}: the opening at ${p[0]}, ${p[1]} (${o.as}): no wall under it.`); continue; }
      { const rg = (entry(id) || {}).length; if (o.width && rg && ((rg.min != null && o.width < rg.min) || (rg.max != null && o.width > rg.max))) off.push(`${lv}: the opening at ${p[0]}, ${p[1]} is ${o.width} wide on the drawing; ${(entry(id) || {}).name || "its Object"} fits ${rg.min} to ${rg.max}.`); }
      const w = o.width || null; if (w && (best.station - w / 2 < -snap || best.station + w / 2 > best.len + snap)) problems.push(`${lv}: the opening at ${p[0]}, ${p[1]} runs past its wall's end (a line meets it there).`);
      let set = null; if (kind === "door" && o.swing !== false) { if (o.opensInto == null) problems.push(`${lv}: the door at ${p[0]}, ${p[1]} does not say which room it opens into (opensInto): its swing is the Object's own.`);
        else { const r = swingOf(o, best, w); if (r.problem) problems.push(r.problem); else { set = r.params; swings++; } } }
      const params = { ...(set || {}), ...(o.params || {}) }; // what the plan says outright wins
      ops.push({ op: "put_in", input: { segment: best.s.id, station: best.station, ...(w ? { width: w } : {}), objectRef: id, ...(Object.keys(params).length ? { params } : {}) } }); opens++; count[kind === "door" ? "doors" : kind === "window" ? "windows" : "other openings"] = (count[kind === "door" ? "doors" : kind === "window" ? "windows" : "other openings"] || 0) + 1; }
    // the spaces: named at their points; floors and slabs on them
    const segById = new Map(segs.map((s) => [s.id, s]));
    for (const { sp, f } of placed) {
      if (!f) { problems.push(`${lv}: ${sp.name || "a space"} at ${sp.at} is in no closed area.`); continue; }
      ops.push({ op: "faces_from_lines", input: { level: lv, at: { x: Math.round(sp.at[0]), y: Math.round(sp.at[1]) }, ...(sp.name ? { name: sp.name } : {}), ...(sp.use ? { use: sp.use } : {}) } }); rooms++;
      if (Array.isArray(sp.size) && sp.size.length === 2) { // R225: the room size written on the drawing against the one traced
        const xs = f.poly.map((q) => q[0]), ys = f.poly.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        if (Math.abs((x1 - x0) * (y1 - y0) - f.area) > 0.02 * f.area) notes.push(`${lv}: ${sp.name}: not a rectangle, its size was not checked.`);
        else { let w = x1 - x0, d = y1 - y0, blind = false;
          if (plan.sizes !== "centre") { const side = (i, v) => { const on = f.ring.map((r) => segById.get(r)).filter((s) => Math.abs(pts.get(s.A)[i] - v) <= snap && Math.abs(pts.get(s.B)[i] - v) <= snap && s.as); if (!on.length) return 0; const t = thick(on[0]); if (t == null) { blind = true; return 0; } return t / 2; };
            w -= side(0, x0) + side(0, x1); d -= side(1, y0) + side(1, y1); }
          const got = [w, d].sort((a, b) => a - b), want = sp.size.map(Number).sort((a, b) => a - b);
          if (blind) notes.push(`${lv}: ${sp.name}: its size was not checked (give the walls' thickness: thickness: {alias: mm}).`);
          else if (Math.abs(got[0] - want[0]) > tol || Math.abs(got[1] - want[1]) > tol) off.push(`${lv}: ${sp.name} is ${Math.round(got[0])} x ${Math.round(got[1])} as traced, ${want[0]} x ${want[1]} on the drawing.`); } }
      if (sp.void) continue; const fl = sp.floor !== undefined ? sp.floor : L.floor, sl = sp.slab !== undefined ? sp.slab : k > 0 ? L.slab : null;
      // R241: a use that says it is not a room (room: false) is for what holds the building, a plot or a footprint; a space a floor is laid on is a room
      if (fl && notRoom.has(sp.use)) problems.push(`${lv}: ${sp.name} is used as ${sp.use}, which the plan file says is not a room (room: false), yet a floor is laid on it. A portico, a sit-out, a verandah, a balcony or a car porch is a room that is open at a side: give its use "open": "semi" and leave room out. Keep room: false for a plot or a footprint, with "floor": null.`);
      if (sl) ops.push({ op: "place", input: { objectRef: ref(sl), on: { ring: f.ring } } }); if (fl) ops.push({ op: "place", input: { objectRef: ref(fl), on: { ring: f.ring } } }); }
    // R228: a room set is placed as its Objects, each where the set puts it (turned and mirrored with the set)
    const fromSet = []; for (const st of L.sets || []) { const key = objs[st.as] != null ? objs[st.as] : st.as, Y = sets.get(key) || sets.get(String(key).split("@")[0]);
      if (!Y || !Array.isArray(st.at)) { unplaced.push(`${lv}: the set ${st.as}${Array.isArray(st.at) ? ` at ${st.at[0]}, ${st.at[1]}` : ""}: ${Y ? "no point given (at)" : "it is not a room set in the Library"}.`); continue; }
      const r0 = Number(st.rotation) || 0, r = (r0 * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r), flip = st.mirror === true; fromSets++;
      for (const q of Y.items || []) { const px = (flip ? -1 : 1) * q.at.x, py = q.at.y, own = Number(q.rotation) || 0;
        fromSet.push({ as: q.object, at: [st.at[0] + px * c - py * sn, st.at[1] + px * sn + py * c], rotation: ((((flip ? -own : own) + r0) % 360) + 360) % 360, ...(flip !== (q.mirror === true) ? { mirror: true } : {}), ...(q.z ? { z: q.z } : {}), ...(q.params ? { params: q.params } : {}) }); } }
    const wallsHere = segs.filter((sg) => sg.as && kindOf(sg.as) === "wall");
    for (const it0 of [...(L.items || []), ...fromSet]) { let it = it0; const oid = ref(it.as), where = it.at || it.start || ["?", "?"]; if (!oid || !known(oid)) { unplaced.push(`${lv}: ${it.as} at ${where[0]}, ${where[1]}: its Object is not in the Library or the plan.`); continue; }
      const E = entry(oid) || {}, lim = E.limits || {};
      // a setting outside its Object's limits is pulled back to the limit, and said
      if (it.params) { const P = { ...it.params }; for (const [k, v] of Object.entries(P)) { const l = lim[k]; if (!l || typeof v !== "number") continue; const to = l.min != null && v < l.min ? l.min : l.max != null && v > l.max ? l.max : v;
        if (to !== v) { P[k] = to; off.push(`${lv}: ${it.as} at ${where[0]}, ${where[1]}: its ${k} is ${v} on the drawing; ${E.name || "the Object"} takes ${l.min != null ? l.min : "any"} to ${l.max != null ? l.max : "any"}, so it was placed at ${to}.`); } } it = { ...it, params: P }; }
      // its back to the wall it is drawn at, when its Object stands that way and no rotation was given
      if (Array.isArray(it.at) && it.rotation === undefined && it.free !== true && E.stands && E.stands.against === "wall" && wallsHere.length) {
        const P = { ...(E.params || {}), ...(it.params || {}) }, D = Number(P.depth) || (E.size && Number(E.size.d)) || 0, preset = typeof P.size === "string" && P.size !== "custom"; let best = null;
        for (const sg of wallsHere) { const a = pts.get(sg.A), b = pts.get(sg.B), L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((it.at[0] - a[0]) * (b[0] - a[0]) + (it.at[1] - a[1]) * (b[1] - a[1])) / L2)), f = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], d = Math.hypot(it.at[0] - f[0], it.at[1] - f[1]);
          if (!best || d < best.d) best = { d, f, half: (thick(sg) || 0) / 2 }; }
        if (best && best.d > 1 && best.d - best.half - D / 2 <= 300) { const w = [(best.f[0] - it.at[0]) / best.d, (best.f[1] - it.at[1]) / best.d];
          const deg = ((E.stands.back === "+y" ? Math.atan2(-w[0], w[1]) : Math.atan2(w[0], -w[1])) * 180) / Math.PI, turn = ((Math.round(deg * 100) / 100) % 360 + 360) % 360;
          it = { ...it, rotation: turn, ...(D > 0 && !preset ? { at: [best.f[0] - w[0] * (best.half + D / 2), best.f[1] - w[1] * (best.half + D / 2)] } : {}) }; stood++; } }
      let at = it.at, rotation = it.rotation || 0, mirror = it.mirror === true;
      if (Array.isArray(it.start)) { // R224: a stair by where it starts and which way is up
        const S0 = STARTS[String(oid).split("@")[0]], own = (whole.get(oid) || {}).params || {}, p = { ...own, ...(it.params || {}) }, what = `${lv}: ${it.as} starting at ${it.start[0]}, ${it.start[1]}`;
        const deg = Array.isArray(it.up) ? (Math.atan2(it.up[1], it.up[0]) * 180) / Math.PI : typeof it.up === "string" ? WAYS[it.up.toLowerCase()] : Number(it.up);
        if (!S0) { unplaced.push(`${what}: start is for a stair this script knows (${Object.keys(STARTS).join(", ")}); give its middle (at) and rotation instead.`); continue; }
        if (!Number.isFinite(deg)) { unplaced.push(`${what}: say which way is up (up: north, south, east, west, degrees or [dx, dy]).`); continue; }
        const lack = S0.needs.filter((k) => !(Number(p[k]) > 0)); if (lack.length) { unplaced.push(`${what}: give its ${lack.join(", ")} (params), to work out where its middle is.`); continue; }
        if (it.turn != null && !["left", "right"].includes(it.turn)) problems.push(`${what}: turn is left or right.`);
        mirror = S0.turns && it.turn === "left"; rotation = (((deg - 90) % 360) + 360) % 360;
        const r = (rotation * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r), lx = (mirror ? -1 : 1) * S0.x(p), ly = -S0.length(p) / 2;
        at = [it.start[0] - (lx * c - ly * sn), it.start[1] - (lx * sn + ly * c)]; stairs++; }
      if (!Array.isArray(at)) { unplaced.push(`${lv}: ${it.as}: no point given (at, or start for a stair).`); continue; }
      // 1.3.2: on a traced point, a point already in the project, or another item's point, when it is within the snap of one
      const q = [Math.round(at[0]), Math.round(at[1])], onWall = near(q), mine = itemPts.find((x) => close(x.q, q));
      let id = onWall && node.has(onWall) ? node.get(onWall) : existingAt(q) || (mine && mine.id);
      if (id && held.has(id)) { unplaced.push(`${lv}: ${it.as} at ${q[0]}, ${q[1]}: another Object stands at that point already (one Object on a point); move it a little.`); continue; }
      if (!id) { id = nid(); ops.push({ op: "add_node", input: { id, level: lv, x: q[0], y: q[1] } }); itemPts.push({ q, id }); } held.add(id);
      ops.push({ op: "place", input: { objectRef: oid, on: { node: id }, ...(rotation ? { rotation: Math.round(rotation * 100) / 100 } : {}), ...(mirror ? { mirror: true } : {}), ...(it.z ? { z: it.z } : {}), ...(it.params ? { params: it.params } : {}) } }); items++; count.items = (count.items || 0) + 1; }
    // 1.4.0 (R323): free shapes, each on its own ring of lines that divide nothing (no space, no wall split by them); a corner
    // on a traced point, a point already there or another shape's is that point
    for (const sh of L.shapes || []) { const oid = ref(sh.as), q0 = (sh.pts || []).filter((q) => Array.isArray(q)).map((q) => [P(q[0]), P(q[1])]), what = `${lv}: the shape ${sh.name || sh.as}`;
      if (q0.length < 3) { unplaced.push(`${what}: give its outline (pts), three points or more.`); continue; }
      if (!oid || !known(oid)) { unplaced.push(`${what}: its Object is not in the Library or the plan.`); continue; }
      if (entry(oid) && entry(oid).on && entry(oid).on !== "face") { unplaced.push(`${what}: ${oid} does not go on a ring of lines (on: face).`); continue; }
      const ids = []; for (const q of q0) { const kk = near(q); let id = kk && node.has(kk) ? node.get(kk) : existingAt(q); const m = !id && shapePts.find((x) => close(x.q, q));
        if (!id && m) id = m.id; if (!id) { id = nid(); ops.push({ op: "add_node", input: { id, level: lv, x: q[0], y: q[1] } }); shapePts.push({ q, id }); } if (ids[ids.length - 1] !== id) ids.push(id); }
      if (ids.length > 2 && ids[0] === ids[ids.length - 1]) ids.pop(); if (ids.length < 3) { unplaced.push(`${what}: its points are too close together.`); continue; }
      const ring = ids.map((a, i) => { const id = sid(); ops.push({ op: "add_segment", input: { id, level: lv, a, b: ids[(i + 1) % ids.length], divides: "reference" } }); return id; });
      ops.push({ op: "place", input: { objectRef: oid, on: { ring }, ...(sh.params ? { params: sh.params } : {}) } }); shapes++; }
    // R225: what the drawing says against what was traced: the counts, and each written dimension
    for (const [what, n] of Object.entries(L.counts || {})) if ((count[what] || 0) !== Number(n)) off.push(`${lv}: ${n} ${what} counted on the drawing, ${count[what] || 0} placed.`);
    for (const dm of L.dims || []) { if (!Array.isArray(dm.a) || !Array.isArray(dm.b) || !(Number(dm.is) > 0)) continue; const got = Math.hypot(dm.b[0] - dm.a[0], dm.b[1] - dm.a[1]);
      if (Math.abs(got - dm.is) > tol) off.push(`${lv}: the dimension ${dm.is} is ${Math.round(got)} as traced (${dm.a} to ${dm.b}).`); }
  }
  const all = [...unplaced.map((x) => `Not placed: ${x}`), ...off, ...problems];
  return { note: `${levels.length} level(s): ${walls} walls, ${opens} doors and windows (${swings} swings set), ${rooms} spaces, ${items} items${shapes ? `, ${shapes} shapes` : ""}.${unplaced.length ? ` ${unplaced.length} not placed.` : ""}${off.length ? ` ${off.length} off the drawing.` : ""}${all.length ? ` To look at: ${all.slice(0, 6).join(" ")}` : ""}`,
    context: { problems: all.slice(0, 200), notes: notes.slice(0, 50) },
    candidates: [{ label: `The plan as traced: ${rooms} spaces, ${walls} walls, ${opens} openings${all.length ? `, ${all.length} to look at` : ""}`, numbers: { levels: levels.length, walls, openings: opens, swings, spaces: rooms, items, ...(shapes ? { shapes } : {}), ...(stairs ? { "stairs by their start": stairs } : {}), ...(stood ? { "stood against a wall": stood } : {}), ...(fromSets ? { "room sets": fromSets } : {}), "not placed": unplaced.length, "off the drawing": off.length, problems: problems.length }, ops }] };
}
