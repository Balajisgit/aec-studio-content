// solvers/house-pack 1.0.0: the house pack (R201). The app gives each view of a stage's sheets already drawn at its scale
// (an SVG in paper mm), or a table's rows, the general notes, or what is missing; this script is the firm's layout: where
// each view goes on its sheet, the tables, the title block and the page. It changes nothing in the project.
function solve(input) {
  const P = input.pack, S = input.settings || {};
  if (!P || !Array.isArray(P.sheets)) return { note: "No sheets were given: this script reads pack.", files: [{ name: "pack.html", text: "<!doctype html><p>No sheets.</p>" }] };
  const W = P.size.w, H = P.size.h, M = 10, BW = W >= 800 ? 110 : W >= 590 ? 90 : 70, LABEL = 9, MAXC = Math.max(1, Math.min(6, Number(S.columns) || 4));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const r1 = (v) => Math.round(v * 10) / 10, cap = (s) => String(s || "").replace(/^./, (c) => c.toUpperCase());
  const area = { x: M + 4, y: M + 4, w: W - 2 * M - BW - 8, h: H - 2 * M - 8 };
  let clip = 0;

  // The grid of a sheet: the fewest columns (from the usual) that let every drawing fit at its scale; else the usual one.
  function gridOf(views) {
    const n = views.length, usual = n <= 1 ? 1 : n <= 4 ? 2 : 3, tries = [usual];
    for (let c = 1; c <= Math.min(MAXC, n); c++) if (!tries.includes(c)) tries.push(c);
    const cells = (cols) => { const rows = Math.ceil(n / cols), cw = area.w / cols, ch = area.h / rows;
      return views.map((v, k) => ({ x: area.x + (k % cols) * cw, y: area.y + Math.floor(k / cols) * ch, w: cw, h: ch, room: { w: cw - 8, h: ch - LABEL - 6 } })); };
    for (const cols of tries) { const C = cells(cols); if (views.every((v, k) => !v.svg || v.fit || (v.w <= C[k].room.w && v.h <= C[k].room.h))) return C; }
    return cells(usual);
  }

  // A table: the header bold over a rule, totals bold, columns as wide as their longest cell, the text smaller to fit.
  function table(rows, b) {
    const widths = rows[0].map((_, k) => Math.max(...rows.map((r) => String(r[k] == null ? "" : r[k]).length)) + 2), chars = widths.reduce((t, w) => t + w, 0);
    const fs = Math.max(1.8, Math.min(2.8, b.w / (chars * 0.56), b.h / (rows.length * 1.8))), lh = fs * 1.8, fit = Math.max(2, Math.floor(b.h / lh) - 1), shown = rows.slice(0, fit), out = [];
    const xs = []; let x = b.x; for (const w of widths) { xs.push(x); x += w * fs * 0.56; }
    shown.forEach((r, k) => { const y = b.y + lh * (k + 0.8), bold = k === 0 || /total$|^All floors$/.test(String(r[0]));
      if (k === 1) out.push(`<line x1="${r1(b.x)}" y1="${r1(b.y + lh * 1.15)}" x2="${r1(x)}" y2="${r1(b.y + lh * 1.15)}" stroke="#111" stroke-width="0.25"/>`);
      if (k > 0 && /^All floors$|^Plot area$/.test(String(r[0]))) out.push(`<line x1="${r1(b.x)}" y1="${r1(y - lh * 0.7)}" x2="${r1(x)}" y2="${r1(y - lh * 0.7)}" stroke="#9aa3ad" stroke-width="0.2"/>`);
      out.push(`<text y="${r1(y)}" font-size="${r1(fs)}"${bold ? ' font-weight="600"' : ""}>${r.map((c, j) => `<tspan x="${r1(xs[j])}">${esc(c)}</tspan>`).join("")}</text>`); });
    if (shown.length < rows.length) out.push(`<text x="${r1(b.x)}" y="${r1(b.y + lh * (fit + 0.8))}" font-size="${r1(fs)}" fill="#b3261e">… ${rows.length - shown.length} more lines: give this table a sheet of its own or a larger paper</text>`);
    return out.join("");
  }

  // The general notes, numbered, each wrapped to its place.
  function notes(list, c) {
    const fs = 2.6, lh = fs * 1.5, per = Math.max(20, Math.floor((c.w - 16) / (fs * 0.52))), out = [`<text x="${r1(c.x + 6)}" y="${r1(c.y + 8)}" font-size="3.4" font-weight="600">General notes</text>`]; let y = c.y + 14;
    list.forEach((t, k) => { const lines = [""]; for (const w of String(t).split(/\s+/)) { const L = lines[lines.length - 1]; if ((L + " " + w).trim().length > per && L) lines.push(w); else lines[lines.length - 1] = (L + " " + w).trim(); }
      lines.forEach((l, j) => { out.push(`<text x="${r1(c.x + (j ? 12 : 6))}" y="${r1(y)}" font-size="${fs}">${j ? "" : `<tspan font-weight="600">${k + 1}.</tspan> `}${esc(l)}</text>`); y += lh; }); y += lh * 0.4; });
    return out.join("");
  }

  // A framed place saying what is not there, and what to do.
  const framed = (c, text, colour, stroke) => `<rect x="${r1(c.x + 4)}" y="${r1(c.y + 2)}" width="${r1(c.room.w)}" height="${r1(c.room.h)}" fill="none" stroke="${stroke}" stroke-width="0.3" stroke-dasharray="3 2"/><text x="${r1(c.x + c.w / 2)}" y="${r1(c.y + 2 + c.room.h / 2)}" font-size="3" text-anchor="middle" fill="${colour}">${esc(cap(text))}</text>`;

  // The title block down the right: the firm's fields, the name small over the value; the revisions at the top.
  function titleBlock(sheet) {
    const x = W - M - BW, scales = [...new Set(sheet.views.filter((v) => v.scale && v.svg && !v.fit).map((v) => v.scale))], info = P.info || {};
    const val = Object.assign({ project: P.project.name, sheet: sheet.number, drawing: sheet.name, scale: scales.length === 1 ? `1:${scales[0]} on ${P.paper}` : scales.length ? `As shown, on ${P.paper}` : P.paper, stage: P.name }, info);
    const fields = P.titleBlock, rh = Math.min(16, (H - 2 * M) / fields.length), out = [];
    fields.forEach((f, k) => { const y = H - M - rh * (fields.length - k), big = f === "sheet" || f === "project", t = typeof val[f] === "string" || typeof val[f] === "number" ? String(val[f]) : "";
      out.push(`<line x1="${x}" y1="${r1(y)}" x2="${W - M}" y2="${r1(y)}" stroke="#111" stroke-width="0.25"/>`, `<text x="${x + 3}" y="${r1(y + 3.6)}" font-size="2.2" fill="#6b7480">${esc(cap(f))}</text>`);
      const size = big ? 4.2 : 3, per = Math.max(1, Math.floor((BW - 6) / (size * 0.55)));
      if (t) out.push(`<text x="${x + 3}" y="${r1(y + 3.6 + size + 1.5)}" font-size="${size}"${big ? ' font-weight="600"' : ""}>${esc(t.length > per * 2 ? t.slice(0, per * 2 - 1) + "…" : t.slice(0, per))}</text>${t.length > per && t.length <= per * 2 ? `<text x="${x + 3}" y="${r1(y + 3.6 + 2 * size + 2.5)}" font-size="${size}">${esc(t.slice(per))}</text>` : ""}`); });
    const issues = Array.isArray(info.issues) ? info.issues : [];
    if (issues.length) { const y0 = M + 4; out.push(`<text x="${x + 3}" y="${y0 + 2}" font-size="2.6" font-weight="600">Revisions</text>`, `<text x="${x + 3}" y="${y0 + 6}" font-size="2" fill="#6b7480"><tspan>Rev</tspan><tspan x="${x + 14}">Date</tspan><tspan x="${x + 34}">What changed</tspan></text>`);
      issues.slice(-10).forEach((r, k) => out.push(`<text x="${x + 3}" y="${r1(y0 + 10 + k * 4)}" font-size="2.2"><tspan font-weight="600">${esc(r.rev)}</tspan><tspan x="${x + 14}">${esc(String(r.at || "").slice(0, 10))}</tspan><tspan x="${x + 34}">${esc(String(r.note || "").slice(0, Math.max(10, Math.floor((BW - 36) / 1.2))))}</tspan></text>`)); }
    return out.join("");
  }

  // A sheet: the frame, each view in its place with its label, the title block.
  function sheetSvg(sheet) {
    const out = [`<rect x="${M}" y="${M}" width="${W - 2 * M}" height="${H - 2 * M}" fill="none" stroke="#111" stroke-width="0.5"/>`, `<line x1="${W - M - BW}" y1="${M}" x2="${W - M - BW}" y2="${H - M}" stroke="#111" stroke-width="0.35"/>`];
    const C = gridOf(sheet.views);
    sheet.views.forEach((v, k) => { const c = C[k], cx = c.x + c.w / 2, box = { x: c.x + 4, y: c.y + 2, w: c.room.w, h: c.room.h };
      out.push(`<text x="${r1(cx)}" y="${r1(c.y + c.h - 4)}" font-size="3.2" text-anchor="middle" font-weight="600">${esc(v.label)}${v.scale && v.svg && !v.fit ? `<tspan font-weight="400"> · 1:${v.scale}</tspan>` : ""}</text>`);
      if (v.missing) { out.push(framed(c, v.missing, "#8a5a12", "#c98a2b")); return; }
      if (v.empty) { out.push(`<text x="${r1(cx)}" y="${r1(c.y + c.h / 2)}" font-size="3" text-anchor="middle" fill="#6b7480">${esc(cap(v.empty))}.</text>`); return; }
      if (v.list) { out.push(notes(v.list, c)); return; }
      if (v.rows) { out.push(table(v.rows, box)); return; }
      if (!v.svg) return;
      const id = `k${++clip}`, k1 = v.fit ? Math.min(box.w / v.w, box.h / v.h) : 1, w = v.w * k1, h = v.h * k1, x = box.x + Math.max(0, (box.w - w) / 2), y = box.y + Math.max(0, (box.h - h) / 2);
      out.push(`<clipPath id="${id}"><rect x="${r1(box.x)}" y="${r1(box.y)}" width="${r1(box.w)}" height="${r1(box.h)}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${r1(x)} ${r1(y)})${k1 !== 1 ? ` scale(${Math.round(k1 * 1000) / 1000})` : ""}">${v.svg}</g></g>`);
      if (!v.fit && (v.w > box.w || v.h > box.h)) out.push(`<text x="${r1(cx)}" y="${r1(c.y + 6)}" font-size="2.6" text-anchor="middle" fill="#b3261e">Larger than its place on ${esc(P.paper)} at 1:${v.scale}: cut at the frame</text>`); });
    out.push(titleBlock(sheet));
    return `<svg xmlns="http://www.w3.org/2000/svg" class="sheet-svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}" font-family="system-ui, sans-serif" role="img" aria-label="${esc(sheet.number)} ${esc(sheet.name)}">${out.join("")}</svg>`;
  }

  const title = `${P.project.name} · ${P.name}`, pages = P.sheets.map((s) => `<div class="pg">${sheetSvg(s)}</div>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="${esc(P.css || "/shell/shell.css")}">
<style>@page { size: ${W}mm ${H}mm; margin: 0; } html, body { margin: 0; background: #e9ebee; color: #111; } .pg { width: ${W}mm; height: ${H}mm; background: #fff; overflow: hidden; break-after: page; page-break-after: always; }
.pg svg.sheet-svg { display: block; } .pg .sk-hit, .pg circle.sk-node { display: none; } .note { font: 13px system-ui, sans-serif; background: #fff8dc; border: 1px solid #e0d28a; padding: 8px 12px; margin: 8px; }
@media screen { .pg { margin: 12px auto; box-shadow: 0 1px 6px #0003; } } @media print { html, body { background: #fff; } .note { display: none; } }</style></head>
<body><p class="note">${esc(title)}: ${P.sheets.length} sheet${P.sheets.length === 1 ? "" : "s"} on ${esc(P.paper)} landscape, laid out by the house-pack script. Print at 100% ("actual size", no fit to page), or choose Save as PDF for the pack as one PDF.</p>${pages}</body></html>`;
  const file = `${P.project.name.replace(/[^\w.-]+/g, "-")} ${P.name} pack.html`.replace(/^[^\p{L}\p{N}]+/u, "");
  return { note: `${P.sheets.length} sheets of ${P.name} on ${P.paper}.`, files: [{ name: file.length > 80 ? `${P.name.replace(/[^\w.-]+/g, "-")} pack.html` : file, text: html }] };
}
