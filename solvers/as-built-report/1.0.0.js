// solvers/as-built-report 1.0.0: The as-built report (R185).
// Run on a project's As built design option, with Site photos (or another add-on with a verdict) in use: for each level and
// kind of thing, how many there are, how many have been checked on site and with which verdict, and how many are not yet;
// then, as findings, each thing found to differ or not built (its note and photos), each thing changed in the model against
// the chosen design with no record about it, and the things added on site. Nothing is changed.
function solve(input) {
  const s = input.settings || {}, R = input.records || { addons: [], records: [] }, D = input.designs || [];
  const addonId = String(s.addon || "site-photos"), a = (R.addons || []).find((x) => x.id.split("@")[0] === addonId);
  if (!a) return { note: "This project does not use the add-on " + addonId + ": switch it on (project page, Add-ons) and record on site first.", rows: [], findings: [] };
  const fkey = String(s.field || "verdict"), F = a.fields.find((f) => f.key === fkey && f.type === "choice");
  if (!F) return { note: a.name + " has no choice field " + fkey + " to report by.", rows: [], findings: [] };
  const pf = a.fields.find((f) => f.type === "photos"), cap = a.fields.find((f) => f.type === "text"), note = a.fields.find((f) => f.type === "longtext");
  const lv = {}; for (const l of input.levels || []) lv[l.id] = l.name;
  const skip = new Set(String(s.leaveOut || "slab,stair-flight,lift-car,tank,raft").split(",").map((x) => x.trim()).filter(Boolean));
  const things = (input.placements || []).filter((p) => !skip.has(p.kind) && p.where);
  // what a record is about, as the things counted: a Placement itself, or the line or point it stands on (a wall selected by its line)
  const onSeg = {}, onNode = {}; for (const p of things) { if (p.where.segment && !p.where.host) (onSeg[p.where.segment] = onSeg[p.where.segment] || []).push(p.id); if (p.where.node) (onNode[p.where.node] = onNode[p.where.node] || []).push(p.id); }
  const ids = new Set(things.map((p) => p.id)), latest = {};
  const recs = (R.records || []).filter((r) => r.addon === addonId).sort((x, y) => String(x.at).localeCompare(String(y.at)));
  for (const r of recs) for (const t of r.about || []) for (const id of ids.has(t) ? [t] : onSeg[t] || onNode[t] || []) latest[id] = r; // the newest record about a thing says where it stands
  const opts = F.options, groups = {};
  for (const p of things) { const k = (lv[p.where.level] || p.where.level || "") + "|" + p.kind; const g = groups[k] = groups[k] || { level: lv[p.where.level] || p.where.level || "", kind: p.kind, n: 0, by: {}, unchecked: 0 };
    g.n++; const r = latest[p.id]; if (r) { const v = r.data[fkey] || F.default || "?"; g.by[v] = (g.by[v] || 0) + 1; } else g.unchecked++; }
  const rows = Object.values(groups).sort((x, y) => (x.level < y.level ? -1 : x.level > y.level ? 1 : x.kind < y.kind ? -1 : 1)).map((g) => {
    const row = { Level: g.level, Kind: g.kind, Things: g.n, Checked: g.n - g.unchecked }; for (const o of opts) row[o.name] = g.by[o.id] || 0; row.Unchecked = g.unchecked; return row; });
  const total = things.length, checked = Object.keys(latest).length;
  const allRow = { Level: "All", Kind: "all", Things: total, Checked: checked }; for (const o of opts) allRow[o.name] = Object.values(latest).filter((r) => r.data[fkey] === o.id).length; allRow.Unchecked = total - checked; rows.push(allRow);
  const findings = [], name = (id) => opts.find((o) => o.id === id) || { name: id };
  const words = (r) => [cap && r.data[cap.key], note && r.data[note.key], pf && (r.data[pf.key] || []).length ? (r.data[pf.key] || []).length + " photo" + ((r.data[pf.key] || []).length === 1 ? "" : "s") + ": " + r.data[pf.key].join(", ") : ""].filter(Boolean).join(" · ");
  const bad = new Set(String(s.report || "differs,not-built,added-on-site").split(",").map((x) => x.trim()));
  for (const p of things) { const r = latest[p.id]; if (!r || !bad.has(r.data[fkey])) continue;
    findings.push({ message: (lv[p.where.level] || "") + ": " + p.kind + " " + p.id + " — " + name(r.data[fkey]).name.toLowerCase() + (words(r) ? ": " + words(r) : "") + " (" + r.by + ", " + String(r.at).slice(0, 10) + ")", severity: r.data[fkey] === "not-built" ? "warning" : "note" }); }
  // against the chosen design: what changed in this model with no record about it
  const chosen = D.filter((d) => !d.current && d.model).find((d) => d.preferred) || D.find((d) => !d.current && d.first && d.model);
  if (chosen) { const was = {}; for (const p of chosen.model.placements || []) was[p.id] = p; let quiet = 0;
    for (const p of things) { const q = was[p.id]; const moved = !q || JSON.stringify(q.where) !== JSON.stringify(p.where) || JSON.stringify(q.params) !== JSON.stringify(p.params) || q.objectRef !== p.objectRef;
      if (moved && !latest[p.id]) { quiet++; if (quiet <= 150) findings.push({ message: (lv[p.where.level] || "") + ": " + p.kind + " " + p.id + " is " + (q ? "changed" : "new") + " against " + chosen.name + ", with no record about it.", severity: "warning" }); } }
    if (quiet > 150) findings.push({ message: (quiet - 150) + " more things changed against " + chosen.name + " with no record about them.", severity: "warning" }); }
  else findings.push({ message: "No chosen design to compare with: mark one preferred (project page, design options) to see what changed with no record.", severity: "note" });
  if (findings.length > 200) findings.length = 200;
  const pc = total ? Math.round((checked / total) * 100) : 0;
  return { note: checked + " of " + total + " things checked on site (" + pc + "%)" + opts.map((o) => ", " + allRow[o.name] + " " + o.name.toLowerCase()).join("") + "; " + (total - checked) + " not yet." + (chosen ? " Against " + chosen.name + "." : ""), rows, findings };
}
