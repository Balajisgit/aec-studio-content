// solvers/beam-check 1.0.0 — Beam check (R295): each beam's and ground beam's bars against IS 456:2000, from the bar
// settings its Object carries (Beam 1.3.0, Ground beam 1.1.0): the bottom steel at least 0.85/fy of b·d (26.5.1.1), neither
// face over 4 percent of b·D, stirrups no further apart than 0.75 d or 300 mm (26.5.1.5), and its span over its effective
// depth within the basic ratio (23.2.1: 20 simply supported, 26 continuous). A first look, for the engineer: it knows no
// loads. Nothing is changed.

function solve(input) {
  const S = input.settings || {}, fy = Number(S.fy) || 500, cover = Number(S.cover) || 25, ratio = String(S.support || "continuous") === "simply supported" ? 20 : 26;
  const rows = [], findings = [], r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, area = (n, d) => n * Math.PI * d * d / 4; let n = 0;
  for (const p of (input.placements || []).filter((x) => x.kind === "beam" || x.kind === "ground-beam")) {
    const q = p.objectParams || p.params || {}, a = p.where && p.where.a, c = p.where && p.where.b; if (!a || !c) continue;
    const L = Math.hypot(c.x - a.x, c.y - a.y), b = Number(q.width) || 0, D = Number(q.depth) || 0, tb = Number(q.top_bars) || 0, td = Number(q.top_dia) || 0, bb = Number(q.bottom_bars) || 0, bd = Number(q.bottom_dia) || 0, sd = Number(q.stirrup_dia) || 0, ss = Number(q.stirrup_spacing) || 0;
    if (!bb || !bd) { findings.push({ message: `${p.id} (${p.kind}) carries no bar settings: give it Beam 1.3.0 or Ground beam 1.1.0.`, severity: "note" }); continue; }
    const d = D - cover - sd - bd / 2, As = area(bb, bd), At = area(tb, td), minP = 0.85 / fy, pB = As / (b * d), maxS = Math.min(0.75 * d, 300), Ld = L / d, says = [];
    if (pB < minP) says.push(`bottom steel ${r2(pB * 100)} % is under the least ${r2(minP * 100)} %`);
    if (As > 0.04 * b * D || At > 0.04 * b * D) says.push("a face over 4 % steel");
    if (ss > maxS) says.push(`stirrups ${ss} apart, over ${Math.round(maxS)}`);
    if (Ld > ratio) says.push(`span ${r1(L / 1000)} m is ${r1(Ld)} times its depth, over ${ratio}`);
    rows.push({ Beam: p.id, Kind: p.kind, "Span m": r2(L / 1000), "b × D mm": `${b} × ${D}`, "Bottom %": r2(pB * 100), "Least %": r2(minP * 100), "Top %": r2((At / (b * d)) * 100), "Stirrups mm": `${sd} @ ${ss}`, "Most apart mm": Math.round(maxS), "L/d": r1(Ld), "Up to": ratio, Says: says.length ? says.join("; ") : "ok" });
    for (const s of says) findings.push({ message: `${p.id}: ${s} (IS 456).`, severity: "note" }); n++;
  }
  return { note: n ? `${n} beams checked against IS 456 (Fe ${fy}, ${cover} mm cover, ${ratio === 20 ? "simply supported" : "continuous"}): ${findings.length ? `${findings.length} to look at` : "all within"}. It knows no loads: a first look for the engineer.` : "No beam carries bar settings yet.", rows, findings };
}
