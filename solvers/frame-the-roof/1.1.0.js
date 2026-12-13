// solvers/frame-the-roof 1.1.0 — Frame the roof (R279; 1.1.0: a Glass lantern on each court, R296): the steel under a hipped tile roof, as one layout to pick. In: the
// roof Placements (kind roof, on a ring: the walls' outline, with the roof's eave height, pitch, overhang and covering
// thickness), the courts on the same floor (spaces of use court: the roof is open over them) and the floors. Out: one
// candidate drawing each member on a reference line of its own (it splits nothing), the member's Object on it:
//   trusses   across the short span, wall head to wall head, on the long run between the hips, at most `trussSpacing` apart
//   hips      from each eave corner up to the ridge's end
//   ridge     a purlin along the top, from hip to hip
//   rafters   up each slope at most `rafterSpacing` apart, from the eave to the ridge or to a hip (jack rafters)
//   reepers   level along each slope at the tile gauge (IS 2858: 310 to 340 mm), between the hips
//   lantern   a ring round each court; the members that would cross it stop at it; and a Glass lantern on the court,
//             its glass sides from the roof's height there (unless the court has one already)
// Every member's centre line lies under the roof's covering, at the slope's height there. A roof that is not a rectangle
// square to the plan is framed over the rectangle round it (the note says so). Sizes are the Objects' own: indicative, for
// the engineer. The member list (count and metres of each) comes with the layout.

function solve(input, geo) {
  void geo; const S = input.settings || {}, trussGap = Math.max(1500, Number(S.trussSpacing) || 3000), rafterGap = Math.max(450, Number(S.rafterSpacing) || 1200), gauge = Math.min(340, Math.max(310, Number(S.gauge) || 325));
  const REF = { glass: "roof.lantern@1.0.0", truss: "structure.truss@1.0.0", hip: "structure.hip@1.0.0", rafter: "structure.rafter@1.0.0", ridge: "structure.purlin@1.0.0", reeper: "structure.reeper@1.0.0", lantern: "structure.lantern-ring@1.0.0" };
  const DEPTH = { truss: 75, hip: 150, rafter: 100, ridge: 150, reeper: 25, lantern: 150 }; // the Objects' own depths: a member's centre sits half of it under the covering
  const roofs = (input.placements || []).filter((p) => p.kind === "roof" && p.where && p.where.ring && p.where.outline && !/lantern/.test(p.objectRef || ""));
  if (!roofs.length) return { candidates: [], note: "There is no roof drawn yet: put a hipped roof on the top floor's plate first (the RCC frame with tiled roof construction does it), then frame it." };
  const ops = [], polys = [], list = new Map(), notes = [];
  const add = (kind, level, a, b, params) => { const L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 300) return; const r = (v) => Math.round(v);
    ops.push({ op: "draw_lines", input: { level, points: [{ x: r(a.x), y: r(a.y) }, { x: r(b.x), y: r(b.y) }], divides: "reference", as: { objectRef: REF[kind], params } } });
    const n = { x: -(b.y - a.y) / L * 40, y: (b.x - a.x) / L * 40 }; polys.push([{ x: a.x + n.x, y: a.y + n.y }, { x: b.x + n.x, y: b.y + n.y }, { x: b.x - n.x, y: b.y - n.y }, { x: a.x - n.x, y: a.y - n.y }]);
    const k = list.get(kind) || { n: 0, m: 0 }; k.n += 1; k.m += L / 1000; list.set(kind, k); };
  for (const roof of roofs) {
    const P = roof.params || {}, level = roof.where.level, eave = Number(P.eave) || 3000, pitch = Number(P.pitch) || 30, ov = Number(P.overhang) || 0, th = Number(P.thickness) || 60;
    const t = Math.tan((pitch * Math.PI) / 180), c = Math.cos((pitch * Math.PI) / 180), under = (kind) => (th + DEPTH[kind] / 2) / c; // how far under the surface a member's centre is
    const O = roof.where.outline, xs = O.map((p) => p.x), ys = O.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (O.length !== 4 || O.some((p) => Math.abs(p.x - x0) > 1 && Math.abs(p.x - x1) > 1)) notes.push(`${roof.id} is not a rectangle square to the plan: framed over the rectangle round it`);
    const along = x1 - x0 >= y1 - y0, W = along ? x1 - x0 : y1 - y0, D = along ? y1 - y0 : x1 - x0; // u: the long way, v: across
    const world = (u, v) => (along ? { x: x0 + u, y: y0 + v } : { x: x0 + v, y: y0 + u });
    const z = (s, kind) => Math.round(eave + t * s - under(kind)); // s: mm in from the eave line, on plan
    const H = D / 2 + ov; // from the eave line to the ridge
    // the courts under this roof (open: the members stop at them), as boxes in u, v
    const courts = (input.spaces || []).filter((f) => f.level === level && f.use === "court" && f.outline && f.outline.length >= 3).map((f) => { const U = f.outline.map((p) => (along ? p.x - x0 : p.y - y0)), V = f.outline.map((p) => (along ? p.y - y0 : p.x - x0)); return { u0: Math.min(...U), u1: Math.max(...U), v0: Math.min(...V), v1: Math.max(...V), ring: (f.edges || []).map((e) => e.segment).filter(Boolean), outline: f.outline }; }).filter((k) => k.u0 > -ov && k.u1 < W + ov && k.v0 > -ov && k.v1 < D + ov);
    /** the stretches of [a, b] (along one way) left when the courts that it passes through at `at` (the other way) are cut out */
    const open = (a, b, at, way) => { let spans = [[Math.min(a, b), Math.max(a, b)]]; for (const k of courts) { const [p0, p1, q0, q1] = way === "u" ? [k.u0, k.u1, k.v0, k.v1] : [k.v0, k.v1, k.u0, k.u1]; if (at <= q0 || at >= q1) continue;
      spans = spans.flatMap(([s, e]) => (e <= p0 || s >= p1 ? [[s, e]] : [[s, p0], [p1, e]].filter(([q, r]) => r - q > 300))); } return a <= b ? spans : spans.map(([s, e]) => [e, s]).reverse(); };
    // trusses: on the long run between the hips (u from D/2 to W - D/2), wall head to wall head
    const r0 = D / 2, r1 = W - D / 2, nT = Math.max(1, Math.ceil((r1 - r0) / trussGap));
    for (let i = 0; i <= nT; i++) { const u = r1 - r0 < 1 ? r0 : r0 + ((r1 - r0) * i) / nT; if (courts.some((k) => u > k.u0 && u < k.u1 && k.v0 < D && k.v1 > 0)) continue; // over a court: the lantern ring carries there
      add("truss", level, world(u, 0), world(u, D), { bearing: z(ov, "truss"), rise: Math.round(t * D / 2) }); if (r1 - r0 < 1) break; }
    // hips, from each eave corner to the ridge's ends; the ridge between them
    const top = (kind) => z(H, kind);
    for (const [cu, cv, ru] of [[-ov, -ov, r0], [-ov, D + ov, r0], [W + ov, -ov, r1], [W + ov, D + ov, r1]]) add("hip", level, world(cu, cv), world(ru, D / 2), { low: z(0, "hip"), high: top("hip") });
    if (r1 - r0 >= 300) for (const [a, b] of open(r0, r1, D / 2, "u")) add("ridge", level, world(a, D / 2), world(b, D / 2), { z: top("ridge") }); // stopping at a court
    // rafters: up the long slopes (along v) and the hip ends (along u), each from the eave to the ridge or its hip
    const nR = Math.max(1, Math.round((W + 2 * ov) / rafterGap));
    for (let i = 1; i < nR; i++) { const u = -ov + ((W + 2 * ov) * i) / nR, reach = Math.min(u + ov, W + ov - u, H); // in from the eave to where it stops (the ridge, or a hip)
      for (const [from, dir] of [[-ov, 1], [D + ov, -1]]) for (const [a, b] of open(from, from + dir * reach, u, "v")) add("rafter", level, world(u, a), world(u, b), { low: z(Math.abs(a - from), "rafter"), high: z(Math.abs(b - from), "rafter") }); }
    const nE = Math.max(1, Math.round((D + 2 * ov) / rafterGap));
    for (let i = 1; i < nE; i++) { const v = -ov + ((D + 2 * ov) * i) / nE, reach = Math.min(v + ov, D + ov - v);
      for (const [from, dir] of [[-ov, 1], [W + ov, -1]]) for (const [a, b] of open(from, from + dir * reach, v, "u")) add("rafter", level, world(a, v), world(b, v), { low: z(Math.abs(a - from), "rafter"), high: z(Math.abs(b - from), "rafter") }); }
    // reepers: level along each slope at the tile gauge (measured up the slope), between the hips
    const step = gauge * c;
    for (let s = 0; s < H - step / 2; s += step) {
      for (const v of [-ov + s, D + ov - s]) for (const [a, b] of open(-ov + s, W + ov - s, v, "u")) add("reeper", level, world(a, v), world(b, v), { z: z(s, "reeper") });
      for (const u of [-ov + s, W + ov - s]) for (const [a, b] of open(-ov + s, D + ov - s, u, "v")) add("reeper", level, world(u, a), world(u, b), { z: z(s, "reeper") }); }
    // a ring round each court, at the roof's height where it is lowest round it
    for (const k of courts) { const s = Math.min(k.v0 + ov, D + ov - k.v1, k.u0 + ov, W + ov - k.u1), zr = z(s, "lantern"), C = [world(k.u0, k.v0), world(k.u1, k.v0), world(k.u1, k.v1), world(k.u0, k.v1)];
      for (let j = 0; j < 4; j++) add("lantern", level, C[j], C[(j + 1) % 4], { z: zr });
      // R296: the Glass lantern on the court, its glass sides from the covering's height there, unless one stands on it already
      const inCourt = (q) => q.x > Math.min(...k.outline.map((p) => p.x)) && q.x < Math.max(...k.outline.map((p) => p.x)) && q.y > Math.min(...k.outline.map((p) => p.y)) && q.y < Math.max(...k.outline.map((p) => p.y));
      const has = (input.placements || []).some((p) => /lantern/.test(p.objectRef || "") && p.kind === "roof" && p.where && p.where.level === level && p.where.outline && inCourt(p.where.outline.reduce((a, q, _, A) => ({ x: a.x + q.x / A.length, y: a.y + q.y / A.length }), { x: 0, y: 0 })));
      if (!has && k.ring.length >= 3) { ops.push({ op: "place", input: { objectRef: REF.glass, on: { ring: k.ring }, params: { base: Math.round(eave + t * s) } } }); polys.push(k.outline); const g = list.get("glass") || { n: 0, m: 0 }; g.n += 1; list.set("glass", g); } }
  }
  if (!ops.length) return { candidates: [], note: "The roof is too small to frame." };
  const name = { glass: "glass lantern", truss: "trusses", hip: "hips", ridge: "ridge", rafter: "rafters", reeper: "reepers", lantern: "lantern ring" }, numbers = {};
  for (const [k, v] of list) { numbers[name[k]] = v.n; if (k !== "glass") numbers[`${name[k]} m`] = Math.round(v.m * 10) / 10; }
  return {
    note: `Trusses at most ${(trussGap / 1000).toFixed(1)} m apart, rafters about ${(rafterGap / 1000).toFixed(1)} m, reepers at a ${gauge} mm tile gauge. Sizes are indicative: the engineer sizes each member.${notes.length ? ` ${notes.join("; ")}.` : ""}`,
    context: { lines: roofs.flatMap((r) => r.where.outline.map((p, k, O) => [p, O[(k + 1) % O.length]])) },
    candidates: [{ label: `Framed: ${Object.entries(numbers).filter(([k]) => !k.endsWith(" m")).map(([k, v]) => `${v} ${k}`).join(", ")}`, numbers, preview: { polygons: polys }, ops }],
  };
}
