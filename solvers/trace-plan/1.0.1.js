// solvers/trace-plan 1.0.1 — Trace a plan (R220): a floor plan read from a drawing (by Claude or Innowa) as a short plan
// file, made into the model in one step with no tokens. In: settings.plan, the plan file (an object, or its JSON as text):
//   {objects: {alias: "id@version" | a whole Object entry (a Project Object made for this plan)},
//    uses?: [{id, name, room?}] (the spaces' uses when the project has no typology),
//    levels: [{id, name?, elevation, height, floor?: alias, slab?: alias,
//      walls: [{pts: [[x, y], ...], closed?, as?: alias | null (null or none: a bare line, an opening with nothing in it), params?}],
//      openings: [{at: [x, y], width, as: alias, params?}],
//      spaces: [{name, use?, at: [x, y], void?: true (no floor, no slab), floor?: alias | null, slab?: alias | null}],
//      items: [{as: alias, at: [x, y], rotation?, z?, params?}]}]}
// mm, x across, y up (kept as given, to the mm). Out: one candidate: the lines split where they meet, the walls on them, the openings centred where
// said, the spaces named, a floor (and a slab under it, on a floor above the lowest) on every space that is not a void, the
// items stood at their points. Lines join within settings.snap mm. Library Objects are named by id and pinned when the
// candidate is applied; an entry given whole is pinned as it is (a Project Object, for the owner to propose later).

function solve(input) {
  const S = input.settings || {}; let plan = S.plan; if (typeof plan === "string") { try { plan = JSON.parse(plan); } catch (e) { return { note: `The plan is not JSON: ${e.message}`, candidates: [] }; } }
  if (!plan || !Array.isArray(plan.levels) || !plan.levels.length) return { note: "Give the plan (settings.plan) with its levels.", candidates: [] };
  const snap = Math.max(1, Number(S.snap) || 5), ops = [], problems = [], objs = plan.objects || {}, lib = new Map((input.library || []).map((o) => [o.id, o]));
  const byContract = new Map((input.library || []).map((o) => [o.contract, o.id]));
  const ref = (alias) => { if (alias == null) return null; const v = objs[alias] != null ? objs[alias] : alias;
    if (typeof v === "object") return v.id; if (/@\d/.test(v)) return v; return byContract.get(v) || v; };
  for (const v of Object.values(objs)) if (v && typeof v === "object") ops.push({ op: "pin_object", input: { object: v } });
  for (const v of Object.values(objs)) if (typeof v === "string" && /@\d/.test(v) && input.library && !lib.has(v)) problems.push(`${v} is not in the Library.`);
  if (Array.isArray(plan.uses) && plan.uses.length) ops.push({ op: "set_project", input: { spaces: { name: plan.usesName || "plan", uses: plan.uses } } });
  const have = new Set((input.levels || []).map((l) => l.id)), taken = new Set([...(input.points || []).map((p) => p.id)]);
  const P = (x) => Math.round(x), /* 1.0.1: exact mm as drawn; snap only joins points that close */ key = (p) => `${p[0]},${p[1]}`;
  const levels = [...plan.levels].sort((a, b) => (a.elevation || 0) - (b.elevation || 0)); let nN = 0, nS = 0, rooms = 0, walls = 0, opens = 0, items = 0;
  const nid = () => { let id; do id = `TN${++nN}`; while (taken.has(id)); return id; }, sid = () => `TS${++nS}`;
  for (const [k, L] of levels.entries()) {
    const lv = L.id || `L${k}`;
    if (have.has(lv)) ops.push({ op: "edit_level", input: { id: lv, ...(L.name ? { name: L.name } : {}), elevation: L.elevation || 0, height: L.height || 3000 } });
    else ops.push({ op: "add_level", input: { id: lv, name: L.name || lv, elevation: L.elevation || 0, height: L.height || 3000, from: "empty" } });
    // the lines: each run's pieces, with what is on them
    const raw = [];
    for (const w of L.walls || []) { const pts = (w.pts || []).map((q) => [P(q[0]), P(q[1])]); const n = pts.length; if (n < 2) continue;
      for (let i = 0; i < (w.closed ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n]; if (a[0] === b[0] && a[1] === b[1]) continue; raw.push({ a, b, as: ref(w.as), params: w.params || null }); } }
    // the points: every end, every crossing, every space's corner that lies on a line
    const pts = new Map(); const addPt = (p) => { const q = [P(p[0]), P(p[1])]; for (const [kk, v] of pts) if (Math.abs(v[0] - q[0]) <= snap && Math.abs(v[1] - q[1]) <= snap) return kk; pts.set(key(q), q); return key(q); };
    for (const r of raw) { addPt(r.a); addPt(r.b); }
    const cross = (r, s) => { const [x1, y1] = r.a, [x2, y2] = r.b, [x3, y3] = s.a, [x4, y4] = s.b, d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); if (Math.abs(d) < 1e-9) return null;
      const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d, u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / d, e = 1e-9;
      return t > -e && t < 1 + e && u > -e && u < 1 + e ? [x1 + t * (x2 - x1), y1 + t * (y2 - y1)] : null; };
    for (let i = 0; i < raw.length; i++) for (let j = i + 1; j < raw.length; j++) { const c = cross(raw[i], raw[j]); if (c) addPt(c); }
    const onLine = (p, r) => { const [ax, ay] = r.a, [bx, by] = r.b, L2 = (bx - ax) ** 2 + (by - ay) ** 2, t = ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / L2;
      if (t <= 0 || t >= 1) return null; const qx = ax + t * (bx - ax), qy = ay + t * (by - ay); return Math.hypot(p[0] - qx, p[1] - qy) <= snap ? t : null; };
    // split each run at the points on it; a piece drawn twice is one line (a wall wins over a bare line)
    const node = new Map(), seg = new Map(), segs = []; const nodeOf = (kk) => { if (!node.has(kk)) { const id = nid(); node.set(kk, id); const q = pts.get(kk); ops.push({ op: "add_node", input: { id, level: lv, x: q[0], y: q[1] } }); } return node.get(kk); };
    const near = (p) => { for (const [kk, v] of pts) if (Math.abs(v[0] - p[0]) <= snap && Math.abs(v[1] - p[1]) <= snap) return kk; return null; };
    for (const r of raw) { const on = [[0, near(r.a)], [1, near(r.b)]]; for (const [kk, v] of pts) { const t = onLine(v, r); if (t != null) on.push([t, kk]); } on.sort((x, y) => x[0] - y[0]);
      for (let i = 0; i + 1 < on.length; i++) { const A = on[i][1], B = on[i + 1][1]; if (A === B) continue; const k2 = [A, B].sort().join("|"), was = seg.get(k2);
        if (was) { if (r.as && !was.as) { was.as = r.as; was.params = r.params; } continue; }
        const s = { id: sid(), A, B, as: r.as, params: r.params }; seg.set(k2, s); segs.push(s); } }
    for (const s of segs) { ops.push({ op: "add_segment", input: { id: s.id, level: lv, a: nodeOf(s.A), b: nodeOf(s.B) } }); if (s.as) { ops.push({ op: "place", input: { objectRef: s.as, on: { segment: s.id }, ...(s.params ? { params: s.params } : {}) } }); walls++; } }
    // the openings: on the line through their point, centred there
    for (const o of L.openings || []) { const p = [o.at[0], o.at[1]]; let best = null;
      for (const s of segs) { if (!s.as) continue; const a = pts.get(s.A), b = pts.get(s.B), t = onLine(p, { a, b }); if (t == null) continue; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); best = { s, station: Math.round(t * len), len }; break; }
      if (!best) { problems.push(`${lv}: no wall under the opening at ${p[0]}, ${p[1]}.`); continue; }
      const w = o.width || null; if (w && (best.station - w / 2 < -snap || best.station + w / 2 > best.len + snap)) problems.push(`${lv}: the opening at ${p[0]}, ${p[1]} runs past its wall's end (a line meets it there).`);
      ops.push({ op: "put_in", input: { segment: best.s.id, station: best.station, ...(w ? { width: w } : {}), objectRef: ref(o.as), ...(o.params ? { params: o.params } : {}) } }); opens++; }
    // the spaces: the rings the lines close (each one's lines in order), named at their points; floors and slabs on them
    const adj = new Map(); for (const s of segs) for (const [u, v] of [[s.A, s.B], [s.B, s.A]]) { if (!adj.has(u)) adj.set(u, []); adj.get(u).push({ to: v, s }); }
    const ang = (u, v) => { const a = pts.get(u), b = pts.get(v); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    for (const [u, list] of adj) list.sort((x, y) => ang(u, x.to) - ang(u, y.to));
    const used = new Set(), faces = [];
    for (const s of segs) for (const [u0, v0] of [[s.A, s.B], [s.B, s.A]]) { if (used.has(`${u0}>${v0}`)) continue; const ring = [], poly = []; let u = u0, v = v0, e = s, guard = 0;
      while (guard++ < 2000) { used.add(`${u}>${v}`); ring.push(e.id); poly.push(pts.get(u)); const list = adj.get(v), i = list.findIndex((x) => x.to === u);
        const nx = list[(i - 1 + list.length) % list.length]; u = v; v = nx.to; e = nx.s; if (u === u0 && v === v0) break; }
      let A2 = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; A2 += a[0] * b[1] - b[0] * a[1]; } if (A2 > 0) faces.push({ ring, poly, area: A2 / 2 }); }
    const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    for (const sp of L.spaces || []) { const f = faces.filter((x) => inside(sp.at, x.poly)).sort((a, b) => a.area - b.area)[0];
      if (!f) { problems.push(`${lv}: ${sp.name || "a space"} at ${sp.at} is in no closed area.`); continue; }
      ops.push({ op: "faces_from_lines", input: { level: lv, at: { x: Math.round(sp.at[0]), y: Math.round(sp.at[1]) }, ...(sp.name ? { name: sp.name } : {}), ...(sp.use ? { use: sp.use } : {}) } }); rooms++;
      if (sp.void) continue; const fl = sp.floor !== undefined ? sp.floor : L.floor, sl = sp.slab !== undefined ? sp.slab : k > 0 ? L.slab : null;
      if (sl) ops.push({ op: "place", input: { objectRef: ref(sl), on: { ring: f.ring } } }); if (fl) ops.push({ op: "place", input: { objectRef: ref(fl), on: { ring: f.ring } } }); }
    for (const it of L.items || []) { const id = nid(); ops.push({ op: "add_node", input: { id, level: lv, x: Math.round(it.at[0]), y: Math.round(it.at[1]) } });
      ops.push({ op: "place", input: { objectRef: ref(it.as), on: { node: id }, ...(it.rotation ? { rotation: it.rotation } : {}), ...(it.z ? { z: it.z } : {}), ...(it.params ? { params: it.params } : {}) } }); items++; }
  }
  return { note: `${levels.length} level(s): ${walls} walls, ${opens} doors and windows, ${rooms} spaces, ${items} items.${problems.length ? ` To look at: ${problems.slice(0, 8).join(" ")}` : ""}`,
    candidates: [{ label: `The plan as traced: ${rooms} spaces, ${walls} walls, ${opens} openings`, numbers: { levels: levels.length, walls, openings: opens, spaces: rooms, items, problems: problems.length }, ops }] };
}
