// solvers/compare-designs 1.0.0: Compare two design options (R185).
// What changed between the design option the run is on and another (the preferred one, the first, or one named), thing by
// thing, by id: design options are full copies, so a thing keeps its id in each. Added, removed, moved (by how much),
// resized or set differently (its parameters), swapped for another Object, a room renamed. Nothing is changed.
function solve(input) {
  const s = input.settings || {}, D = input.designs || [], here = D.find((d) => d.current) || { name: "this design" };
  const others = D.filter((d) => !d.current && d.model);
  const want = String(s.against || "preferred");
  const pick = want === "preferred" ? others.find((d) => d.preferred) || others.find((d) => d.first) || others[0]
    : want === "first" ? others.find((d) => d.first) || others[0] : others.find((d) => d.id === want || d.name === want);
  if (!pick) return { note: others.length ? "There is no design option " + want + " to compare with." : "This project has no other design option to compare with.", rows: [], findings: [] };
  const A = pick.model, B = input; // A: the one compared with (was); B: this one (now)
  const lv = {}; for (const l of [...(A.levels || []), ...(B.levels || [])]) lv[l.id] = l.name;
  const tol = Number(s.tolerance) > 0 ? Number(s.tolerance) : 5;
  const rows = [], count = { added: 0, removed: 0, moved: 0, changed: 0, swapped: 0, renamed: 0 };
  const row = (level, id, kind, change, was, now) => { count[change.split(" ")[0]] = (count[change.split(" ")[0]] || 0) + 1; rows.push({ Level: lv[level] || level || "", Thing: id, Kind: kind, Change: change, Was: was, Now: now }); };
  const pos = (w) => !w ? null : w.node != null || w.x != null ? [{ x: w.x, y: w.y }] : w.a && w.b ? [w.a, w.b] : w.outline ? w.outline : null;
  const far = (p, q) => { if (!p || !q) return 0; if (p.length !== q.length) return Infinity; let m = 0; for (let i = 0; i < p.length; i++) m = Math.max(m, Math.hypot(p[i].x - q[i].x, p[i].y - q[i].y)); return m; };
  const mm = (v) => Math.round(v) + " mm";
  const params = (p) => JSON.stringify(Object.keys(p || {}).sort().reduce((o, k) => { o[k] = p[k]; return o; }, {}));
  const diffKeys = (p, q) => [...new Set([...Object.keys(p || {}), ...Object.keys(q || {})])].filter((k) => JSON.stringify((p || {})[k]) !== JSON.stringify((q || {})[k]));
  const byA = {}, byB = {}; for (const p of A.placements || []) byA[p.id] = p; for (const p of B.placements || []) byB[p.id] = p;
  for (const id in byB) { const q = byB[id], p = byA[id], w = q.where || {};
    if (!p) { row(w.level, id, q.kind, "added", "", (q.objectRef || "").split("@")[0]); continue; }
    if ((p.objectRef || "") !== (q.objectRef || "")) row(w.level, id, q.kind, "swapped", p.objectRef || "", q.objectRef || "");
    const d = far(pos(p.where), pos(q.where)); if (d > tol) row(w.level, id, q.kind, "moved", d === Infinity ? "its shape" : "", d === Infinity ? "changed shape" : "by " + mm(d));
    if (params(p.params) !== params(q.params)) { const ks = diffKeys(p.params, q.params); row(w.level, id, q.kind, "changed " + ks.join(", "), ks.map((k) => k + " " + JSON.stringify((p.params || {})[k])).join("; "), ks.map((k) => k + " " + JSON.stringify((q.params || {})[k])).join("; ")); } }
  for (const id in byA) if (!byB[id]) { const p = byA[id]; row((p.where || {}).level, id, p.kind, "removed", (p.objectRef || "").split("@")[0], ""); }
  const sA = {}; for (const x of A.spaces || []) sA[x.id] = x;
  for (const x of B.spaces || []) { const y = sA[x.id]; if (!y) { if (x.name) row(x.level, x.id, "room", "added", "", x.name); continue; } if ((y.name || "") !== (x.name || "")) row(x.level, x.id, "room", "renamed", y.name || "", x.name || ""); }
  for (const id in sA) if (!(B.spaces || []).some((x) => x.id === id) && sA[id].name) row(sA[id].level, id, "room", "removed", sA[id].name, "");
  rows.sort((p, q) => (p.Level < q.Level ? -1 : p.Level > q.Level ? 1 : p.Kind < q.Kind ? -1 : p.Kind > q.Kind ? 1 : 0));
  const n = rows.length, parts = Object.entries(count).filter(([, v]) => v).map(([k, v]) => v + " " + k);
  const findings = []; if (rows.length > 2000) { findings.push({ message: "Only the first 2000 of " + rows.length + " changes are listed.", severity: "note" }); rows.length = 2000; }
  return { note: n ? here.name + " against " + pick.name + ": " + n + " change" + (n === 1 ? "" : "s") + " (" + parts.join(", ") + "). Moves under " + tol + " mm are not counted." : here.name + " is the same as " + pick.name + ", to " + tol + " mm.", rows, findings };
}
