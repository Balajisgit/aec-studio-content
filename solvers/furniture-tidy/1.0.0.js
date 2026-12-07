// solvers/furniture-tidy 1.0.0: Furniture tidy-up, clash free. Proposed from BuilderPluss Studio ("ok").
function solve(input, geo) {
  var S = input.settings || {};
  var maxMove = S.maxMove || 600, gap = S.gap == null ? 10 : S.gap, sillAbove = S.sillAbove || 1200;
  var m = input.model || input.project || input;
  function arr(x) { if (!x) return []; if (Array.isArray(x)) return x; return Object.keys(x).map(function (k) { var v = x[k]; if (v && v.id == null) v.id = k; return v; }); }
  var nodes = {}; arr(m.nodes).forEach(function (n) { nodes[n.id] = n; });
  var segs = {}; arr(m.segments).forEach(function (s) { segs[s.id] = s; });
  var pls = arr(m.placements);
  var lib = {}; arr((input.library && (input.library.objects || input.library)) || []).forEach(function (o) { if (o && o.id) lib[o.id] = o; });
  function pnum(p, key, dflt) {
    if (p.params && p.params[key] != null) return p.params[key];
    var o = lib[p.objectRef] || lib[String(p.objectRef || '').split('@')[0]];
    if (o && o.params) { var d = o.params[key]; if (d != null) return typeof d === 'object' ? (d.default != null ? d.default : dflt) : d; }
    return dflt;
  }
  var walls = [], doors = [], windows = [], items = [];
  pls.forEach(function (p) {
    var on = p.on || {};
    if (p.kind === 'wall' && on.segment && segs[on.segment]) {
      var s = segs[on.segment], a = nodes[s.a], b = nodes[s.b];
      if (a && b) walls.push({ id: p.id, a: a, b: b, t: pnum(p, 'thickness', 115), level: s.level });
    }
  });
  var wallById = {}; walls.forEach(function (w) { wallById[w.id] = w; });
  function along(w, at) { var dx = w.b.x - w.a.x, dy = w.b.y - w.a.y, L = Math.hypot(dx, dy) || 1; return { x: w.a.x + dx * at / L, y: w.a.y + dy * at / L, ux: dx / L, uy: dy / L }; }
  pls.forEach(function (p) {
    var on = p.on || {}, kind = p.kind || '';
    if ((kind === 'door' || kind === 'window') && on.host && wallById[on.host]) {
      var w = wallById[on.host];
      var o = { id: p.id, w: w, c: along(w, on.at || 0), width: on.width || pnum(p, 'width', 900), sill: pnum(p, 'sill', 900) };
      (kind === 'door' ? doors : windows).push(o);
    } else if (on.node && nodes[on.node] && /furniture|sanitary|fixture|appliance/.test(kind)) {
      var n = nodes[on.node], rot = ((p.rotation || 0) % 360 + 360) % 360;
      var W = pnum(p, 'width', 600), D = pnum(p, 'depth', 600), H = pnum(p, 'height', 800);
      var turned = rot === 90 || rot === 270, name = String(p.objectRef || '').toLowerCase();
      items.push({ id: p.id, node: n.id, level: n.level, x: n.x, y: n.y, hx: (turned ? D : W) / 2, hy: (turned ? W : D) / 2, h: H, name: name, counter: /counter|kitchen/.test(name) });
    }
  });
  function box(it, x, y) { return { x0: x - it.hx, x1: x + it.hx, y0: y - it.hy, y1: y + it.hy }; }
  function overlap(a, b, g) { return a.x0 < b.x1 + g && b.x0 < a.x1 + g && a.y0 < b.y1 + g && b.y0 < a.y1 + g; }
  function wallBox(w) { var h = w.t / 2; return { x0: Math.min(w.a.x, w.b.x) - h, x1: Math.max(w.a.x, w.b.x) + h, y0: Math.min(w.a.y, w.b.y) - h, y1: Math.max(w.a.y, w.b.y) + h }; }
  function straight(w) { return w.a.x === w.b.x || w.a.y === w.b.y; }
  function swings(d) {
    var nx = -d.c.uy, ny = d.c.ux, h = d.width / 2, t = d.w.t / 2, out = [];
    [1, -1].forEach(function (sg) {
      var pts = [[-h, t], [h, t], [-h, t + d.width], [h, t + d.width]].map(function (q) { return { x: d.c.x + d.c.ux * q[0] + nx * q[1] * sg, y: d.c.y + d.c.uy * q[0] + ny * q[1] * sg }; });
      var xs = pts.map(function (q) { return q.x; }), ys = pts.map(function (q) { return q.y; });
      out.push({ x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) });
    });
    return out;
  }
  var placed = {};
  function clashes(it, x, y) {
    var b = box(it, x, y), why = [];
    walls.forEach(function (w) { if (w.level === it.level && straight(w) && overlap(b, wallBox(w), gap - 1)) why.push('wall ' + w.id); });
    doors.forEach(function (d) { if (d.w.level === it.level && swings(d).some(function (s) { return overlap(b, s, 0); })) why.push('door ' + d.id); });
    items.forEach(function (o) { if (o === it || o.level !== it.level) return; var q = placed[o.id] || o; if (overlap(b, box(o, q.x, q.y), gap - 1)) why.push('item ' + o.id); });
    return why;
  }
  function crosses(it, x, y) {
    return walls.some(function (w) {
      if (w.level !== it.level || !straight(w)) return false;
      var wb = wallBox(w), horiz = w.a.y === w.b.y;
      if (horiz) { var wy = w.a.y; return (it.y - wy) * (y - wy) < 0 && Math.max(it.x, x) > wb.x0 && Math.min(it.x, x) < wb.x1; }
      var wx = w.a.x; return (it.x - wx) * (x - wx) < 0 && Math.max(it.y, y) > wb.y0 && Math.min(it.y, y) < wb.y1;
    });
  }
  var ops = [], rows = [], findings = [], step = 25;
  items.forEach(function (it) {
    var now = clashes(it, it.x, it.y);
    if (!now.length) return;
    var best = null;
    for (var r = step; r <= maxMove && !best; r += step) {
      var tries = [];
      for (var k = 0; k < 16; k++) { var a = k * Math.PI / 8; tries.push({ x: Math.round(it.x + r * Math.cos(a)), y: Math.round(it.y + r * Math.sin(a)), axis: k % 4 === 0 }); }
      tries.sort(function (p, q) { return (q.axis ? 1 : 0) - (p.axis ? 1 : 0); });
      for (var i = 0; i < tries.length; i++) { var t = tries[i]; if (!crosses(it, t.x, t.y) && !clashes(it, t.x, t.y).length) { best = t; break; } }
    }
    if (best) {
      placed[it.id] = best;
      ops.push({ op: 'move_node', input: { id: it.node, x: best.x, y: best.y } });
      rows.push({ item: it.id, what: it.name, was: 'in ' + now.join(', '), change: 'moved ' + Math.round(Math.hypot(best.x - it.x, best.y - it.y)) + ' mm' });
    } else {
      findings.push({ severity: 'note', message: it.id + ' (' + it.name + ') is in ' + now.join(', ') + ' with no free place within ' + maxMove + ' mm: left where it is.' });
    }
  });
  windows.forEach(function (wd) {
    var done = false;
    items.forEach(function (it) {
      if (done || !it.counter || it.level !== wd.w.level) return;
      var q = placed[it.id] || it, b = box(it, q.x, q.y);
      var near = { x0: wd.c.x - wd.width / 2, x1: wd.c.x + wd.width / 2, y0: wd.c.y - wd.width / 2, y1: wd.c.y + wd.width / 2 };
      if (overlap(b, near, wd.w.t) && wd.sill < Math.max(it.h, 900) + 50) {
        done = true;
        ops.push({ op: 'edit_placement', input: { id: wd.id, params: { sill: sillAbove } } });
        rows.push({ item: wd.id, what: 'window over ' + it.name, was: 'sill ' + wd.sill + ' mm', change: 'sill ' + sillAbove + ' mm' });
      }
    });
  });
  items.forEach(function (it) {
    if (it.counter) return;
    var q = placed[it.id] || it, b = box(it, q.x, q.y);
    windows.forEach(function (wd) {
      if (wd.w.level !== it.level) return;
      var near = { x0: wd.c.x - wd.width / 2, x1: wd.c.x + wd.width / 2, y0: wd.c.y - wd.width / 2, y1: wd.c.y + wd.width / 2 };
      if (overlap(b, near, wd.w.t) && it.h > wd.sill) findings.push({ severity: 'note', message: it.id + ' (' + it.name + ') stands in front of window ' + wd.id + ' and is taller than its sill: left for the owner.' });
    });
  });
  var label = rows.length ? 'Tidied furniture: ' + rows.length + ' change(s)' : 'Furniture as it is: no clashes found';
  if (!ops.length) ops.push({ op: 'set_project', input: {} });
  return { candidates: [{ label: label, note: label, operations: ops, ops: ops, rows: rows, findings: findings }], note: label, rows: rows, findings: findings };
}
