// solvers/bar-schedule 1.1.0 (1.1.0: a pile cap's own piles' bars too, R292; each member's parameters as the Studio works them out) — Bar schedule (R284): the reinforcement of a project's concrete members, from the bars each
// member's Object carries as settings (footings, pile caps, piles, columns, beams, ground beams), as a schedule: each member's
// bars (mark, diameter, how many, cut length each, total metres, kg) and totals by diameter and in all. Nothing is changed.
// A member's settings are its Placement's, else its Object's own (the Library's, read). Cover by member and laps (bar
// diameters) are the settings, as the BuilderPluss Standards give them (IS 456 nominal cover). Cut lengths are straight
// lengths plus the usual allowances (a lap where a bar runs past the stock length, a hook on ties and stirrups, an anchorage
// into what a member stands on): indicative, for the engineer's own schedule.

function solve(input) {
  const S = input.settings || {}, num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
  const cover = { footing: num(S.coverFooting, 50), "pile-cap": num(S.coverFooting, 50), pile: num(S.coverPile, 50), column: num(S.coverColumn, 40), beam: num(S.coverBeam, 25), "ground-beam": num(S.coverBeam, 25) };
  const lapD = num(S.lapBars, 50), stock = num(S.barStock, 12000), anchorD = num(S.anchorBars, 40), hookD = 10; // a hook: 10 bar diameters each end on a tie
  const lib = input.library || [], own = (ref) => { const o = lib.find((x) => x.id === ref) || lib.find((x) => ref && x.contract === String(ref).split("@")[0]); return (o && o.params) || {}; };
  const levels = new Map((input.levels || []).map((l) => [l.id, l]));
  const KINDS = ["footing", "pile-cap", "pile", "column", "beam", "ground-beam"], rows = [], findings = [], byDia = new Map(); let members = 0;
  const kg = (dia, m) => (m * dia * dia) / 162; // steel: d²/162 kg per metre
  const r2 = (v) => Math.round(v * 100) / 100, withLaps = (L, d) => L + Math.max(0, Math.ceil(L / stock) - 1) * lapD * d; // a lap wherever a bar runs past the stock length
  const bar = (member, kind, mark, dia, count, cut) => { if (!(dia > 0 && count > 0 && cut > 0)) return; const each = cut / 1000, tot = each * count, w = kg(dia, tot);
    rows.push({ Member: member, Kind: kind, Bar: mark, "Dia mm": dia, Count: count, "Cut m": r2(each), "Total m": r2(tot), kg: r2(w) });
    const t = byDia.get(dia) || { m: 0, kg: 0 }; t.m += tot; t.kg += w; byDia.set(dia, t); };
  const tie = (a, b, d) => 2 * (a + b) + 2 * hookD * d; // a closed tie round a core a × b, with its hooks
  for (const p of (input.placements || []).filter((x) => KINDS.includes(x.kind))) {
    const P = { ...own(p.objectRef), ...(p.objectParams || {}), ...(p.params || {}) }, c = cover[p.kind], id = p.id, k = p.kind;
    if (k === "footing" || k === "pile-cap") { const w = num(P.width, 0), d = num(P.depth, 0), dia = num(P.bar_dia, 0), sp = num(P.bar_spacing, 0);
      if (!dia || !sp) { findings.push({ message: `${id} (${k}) carries no bar settings: give it a version that does (Isolated footing 1.1.0, Pile cap 1.1.0).`, severity: "note" }); continue; }
      bar(id, k, "bottom, across its width", dia, Math.floor((d - 2 * c) / sp) + 1, w - 2 * c); bar(id, k, "bottom, across its depth", dia, Math.floor((w - 2 * c) / sp) + 1, d - 2 * c);
      if (k === "pile-cap" && num(P.piles, 0) > 0 && num(P.pile_main_bars, 0) > 0) { const n = Math.round(num(P.piles, 1)), L = num(P.pile_length, 0), md = num(P.pile_main_dia, 0), td = num(P.pile_tie_dia, 0), ts = num(P.pile_tie_spacing, 0), cp = cover.pile; // R292: its own piles
        bar(id, k, `its ${n} piles: main`, md, n * num(P.pile_main_bars, 0), withLaps(L + anchorD * md, md)); if (td && ts) bar(id, k, `its ${n} piles: ties`, td, n * (Math.floor(L / ts) + 1), Math.PI * (num(P.pile_dia, 0) - 2 * cp) + 2 * hookD * td); }
      members++; continue; }
    if (k === "pile") { const D = num(P.diameter, 0), L = num(P.length, 0), n = num(P.main_bars, 0), dia = num(P.main_dia, 0), td = num(P.tie_dia, 0), ts = num(P.tie_spacing, 0);
      if (!n || !dia) { findings.push({ message: `${id} (pile) carries no bar settings: give it Under-reamed pile 1.1.0.`, severity: "note" }); continue; }
      bar(id, k, "main, down its length", dia, n, withLaps(L + anchorD * dia, dia)); if (td && ts) bar(id, k, "ties", td, Math.floor(L / ts) + 1, Math.PI * (D - 2 * c) + 2 * hookD * td); members++; continue; }
    if (k === "column") { const lv = levels.get(p.where && p.where.level), H = num(P.height, 0) > 0 ? num(P.height, 0) : num(lv && lv.height, 3000), w = num(P.width, 0), d = num(P.depth, 0) || w;
      const n = num(P.main_bars, 0), dia = num(P.main_dia, 0), td = num(P.tie_dia, 0), ts = num(P.tie_spacing, 0);
      if (!n || !dia) { findings.push({ message: `${id} (column) carries no bar settings: give it Column 1.3.0.`, severity: "note" }); continue; }
      bar(id, k, "main, with a lap above", dia, n, withLaps(H + lapD * dia, dia)); if (td && ts) bar(id, k, "ties", td, Math.floor(H / ts) + 1, tie(w - 2 * c, d - 2 * c, td)); members++; continue; }
    // beams and ground beams: along their line, anchored into what they meet at each end
    const a = p.where && p.where.a, b = p.where && p.where.b; if (!a || !b) continue; const L = Math.hypot(b.x - a.x, b.y - a.y), w = num(P.width, 0), d = num(P.depth, 0);
    const tn = num(P.top_bars, 0), tdia = num(P.top_dia, 0), bn = num(P.bottom_bars, 0), bdia = num(P.bottom_dia, 0), sd = num(P.stirrup_dia, 0), ss = num(P.stirrup_spacing, 0);
    if (!tn && !bn) { findings.push({ message: `${id} (${k}) carries no bar settings: give it Beam 1.3.0 or Ground beam 1.1.0.`, severity: "note" }); continue; }
    bar(id, k, "top", tdia, tn, withLaps(L + 2 * anchorD * tdia, tdia)); bar(id, k, "bottom", bdia, bn, withLaps(L + 2 * anchorD * bdia, bdia));
    if (sd && ss) bar(id, k, "stirrups", sd, Math.floor(L / ss) + 1, tie(w - 2 * c, d - 2 * c, sd)); members++;
  }
  const dias = [...byDia.keys()].sort((x, y) => x - y); let allM = 0, allKg = 0;
  for (const dia of dias) { const t = byDia.get(dia); allM += t.m; allKg += t.kg; rows.push({ Member: "Total", Kind: "", Bar: `${dia} mm bars`, "Dia mm": dia, Count: "", "Cut m": "", "Total m": r2(t.m), kg: r2(t.kg) }); }
  if (dias.length) rows.push({ Member: "Total", Kind: "", Bar: "all bars", "Dia mm": "", Count: "", "Cut m": "", "Total m": r2(allM), kg: r2(allKg) });
  return {
    note: members ? `${members} members: ${r2(allKg)} kg of steel in ${r2(allM)} m of bars (${dias.map((d) => `${d} mm ${r2(byDia.get(d).kg)} kg`).join(", ")}). Cover ${cover.footing} footings and piles, ${cover.column} columns, ${cover.beam} beams; laps of ${lapD} diameters past ${stock / 1000} m. Indicative, for the engineer.` : "No concrete member carries bar settings yet: footings, piles, columns and beams list their bars once their Objects carry them (Column 1.3.0, Beam 1.3.0, Isolated footing 1.1.0…).",
    rows,
    findings,
  };
}
