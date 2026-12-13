// solvers/foundation-check 1.0.0 — Foundation check (R294): how far apart a project's piles and footings are. Every pile
// (an Under-reamed pile, and each of a pile cap's own piles, laid out by its number as the cap draws them) is measured to
// every other, centre to centre, against IS 2911 Part 3: at least 2 bulb diameters (or 2 stems with no bulb), never under
// 1.5; and every footing and pile cap against every other, plan box to box: overlapping, or closer than the gap set. Piles
// in one cap are the cap's own check (the codes); here they are listed with the rest. Nothing is changed.

function solve(input) {
  const S = input.settings || {}, usual = Number(S.usual) || 2, least = Number(S.least) || 1.5, gap = Number(S.gap) || 0;
  const P = input.placements || [], piles = [], pads = [], r0 = (v) => Math.round(v);
  const mid = (b) => ({ x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 });
  const capPattern = (n, s) => ({ 1: [[0, 0]], 2: [[-s / 2, 0], [s / 2, 0]], 3: [[-s / 2, -s * 0.2887], [s / 2, -s * 0.2887], [0, s * 0.5774]], 4: [[-s / 2, -s / 2], [s / 2, -s / 2], [-s / 2, s / 2], [s / 2, s / 2]],
    5: [[-s / 2, -s / 2], [s / 2, -s / 2], [-s / 2, s / 2], [s / 2, s / 2], [0, 0]], 6: [[-s, -s / 2], [0, -s / 2], [s, -s / 2], [-s, s / 2], [0, s / 2], [s, s / 2]] })[n] || [[0, 0]];
  for (const p of P) { const q = p.objectParams || p.params || {}, b = p.drawn && p.drawn.box; if (!b) continue; const c = mid(b);
    if (p.kind === "pile") piles.push({ id: p.id, of: p.id, x: c.x, y: c.y, size: Math.max(Number(q.bulbs) > 0 ? Number(q.bulb) || 0 : 0, Number(q.diameter) || 0) });
    if (p.kind === "pile-cap") { const n = Math.max(1, Math.min(6, Math.round(Number(q.piles) || 1))), t = ((Number(p.rotation) || 0) * Math.PI) / 180, size = Math.max(Number(q.pile_bulbs) > 0 ? Number(q.pile_bulb) || 0 : 0, Number(q.pile_dia) || 0);
      if (q.piles != null) capPattern(n, Number(q.spacing) || 0).forEach(([x, y], k) => piles.push({ id: `${p.id} pile ${k + 1}`, of: p.id, x: c.x + x * Math.cos(t) - y * Math.sin(t), y: c.y + x * Math.sin(t) + y * Math.cos(t), size })); }
    if (p.kind === "footing" || p.kind === "pile-cap") pads.push({ id: p.id, kind: p.kind, b }); }
  const rows = [], findings = [];
  for (let i = 0; i < piles.length; i++) for (let j = i + 1; j < piles.length; j++) { const a = piles[i], c = piles[j], d = Math.hypot(a.x - c.x, a.y - c.y), D = Math.max(a.size, c.size); if (!D || d > usual * D * 1.5) continue;
    const say = d < least * D ? "too close" : d < usual * D ? "closer than usual" : "ok"; if (say === "ok" && a.of === c.of) continue;
    rows.push({ What: "piles", First: a.id, Second: c.id, "Apart mm": r0(d), "Asks mm": `${r0(usual * D)} (${r0(least * D)} at least)`, Says: say });
    if (say !== "ok") findings.push({ message: `${a.id} and ${c.id} are ${r0(d)} mm apart, centre to centre: IS 2911 Part 3 asks ${r0(usual * D)} mm (${usual} bulb diameters), never under ${r0(least * D)}.`, severity: say === "too close" ? "error" : "note" }); }
  for (let i = 0; i < pads.length; i++) for (let j = i + 1; j < pads.length; j++) { const a = pads[i].b, c = pads[j].b, gx = Math.max(a.x0 - c.x1, c.x0 - a.x1), gy = Math.max(a.y0 - c.y1, c.y0 - a.y1);
    const clear = gx > 0 && gy > 0 ? Math.hypot(gx, gy) : Math.max(gx, gy); if (clear >= Math.max(gap, 1) + 300) continue; const say = clear <= 0 ? "overlap" : clear < gap ? "closer than the gap" : "ok";
    rows.push({ What: "footings", First: pads[i].id, Second: pads[j].id, "Apart mm": r0(clear), "Asks mm": gap ? `${gap} clear` : "not to overlap", Says: say });
    if (say !== "ok") findings.push({ message: say === "overlap" ? `${pads[i].id} and ${pads[j].id} overlap by ${r0(-clear)} mm: join them as one combined footing, or move one.` : `${pads[i].id} and ${pads[j].id} are ${r0(clear)} mm clear, under the ${gap} mm set.`, severity: say === "overlap" ? "error" : "note" }); }
  const bad = findings.filter((f) => f.severity === "error").length;
  return { note: piles.length + pads.length ? `${piles.length} piles and ${pads.length} footings and caps measured: ${bad ? `${bad} too close or overlapping` : "none too close"}, ${findings.length - bad} closer than usual. Piles at least ${usual} bulb diameters apart (${least} at the least).` : "No piles or footings are placed yet.", rows, findings };
}
