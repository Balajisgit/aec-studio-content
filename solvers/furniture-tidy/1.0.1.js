// solvers/furniture-tidy 1.0.1: Furniture tidy-up, clash free (R249). Reads what the Studio draws (drawn.box, drawn.pieces),
// never the raw model: 1.0.0 read nodes and segments a script is not given, and so found nothing.
function solve(input) {
  var S = input.settings || {}, maxMove = Number(S.maxMove) || 600, tol = S.tolerance == null ? 5 : Number(S.tolerance), sillAbove = Number(S.sillAbove) || 1200;
  var P = input.placements || [], spaces = input.spaces || [];
  var SKIP = /rug|art|light|lamp|mirror|fan|curtain/; // pieces that lie under or hang over others
  function name(p) { return String(p.objectRef || p.kind || p.id).split('@')[0]; }
  function short(it) { return it.name.split('.').pop() + ' ' + it.id; }
  function hit(A, B) { for (var i = 0; i < A.length; i++) for (var j = 0; j < B.length; j++) if (pierce(A[i], B[j])) return true; return false; }
  function pierce(a, b) { return Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > tol && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > tol; }
  function shift(bs, dx, dy) { return bs.map(function (b) { return { x0: b.x0 + dx, y0: b.y0 + dy, x1: b.x1 + dx, y1: b.y1 + dy }; }); }
  // a piece as its filled parts when they make its whole outline (an L counter, a sofa with its return), else its outline
  function partsOf(d) { var fills = (d.pieces || []).map(boxOf); if (!fills.length) return [d.box]; var u = fills.reduce(function (a, b) { return { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) }; });
    return Math.abs(u.x0 - d.box.x0) <= 2 && Math.abs(u.y0 - d.box.y0) <= 2 && Math.abs(u.x1 - d.box.x1) <= 2 && Math.abs(u.y1 - d.box.y1) <= 2 ? fills : [d.box]; }
  function inside(pt, poly) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }
  function roomOf(lv, pt) { for (var i = 0; i < spaces.length; i++) if (spaces[i].level === lv && spaces[i].outline && inside(pt, spaces[i].outline)) return spaces[i]; return null; }
  function boxOf(pts) { var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }; pts.forEach(function (q) { b.x0 = Math.min(b.x0, q.x); b.y0 = Math.min(b.y0, q.y); b.x1 = Math.max(b.x1, q.x); b.y1 = Math.max(b.y1, q.y); }); return b; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  // what the Studio draws: walls as their solid pieces (gaps at openings), a door with its swing, a piece's footprint
  var walls = [], doors = [], windows = [], items = [];
  P.forEach(function (p) {
    var w = p.where || {}, d = p.drawn || {}, o = p.objectParams || {};
    if (w.segment && !w.host && d.pieces && (p.kind === 'wall' || p.kind === 'railing' || p.kind === 'fence')) d.pieces.forEach(function (pc) { walls.push({ id: p.id, level: w.level, box: [boxOf(pc)] }); });
    else if (w.host && p.kind === 'door' && d.box) { if (o.type !== 'sliding' && o.swing !== 'none') doors.push({ id: p.id, level: w.level, box: [d.box] }); }
    else if (w.host && p.kind === 'window' && d.box) windows.push({ id: p.id, level: w.level, box: [d.box], sill: Number(o.sill) || 0 });
    else if (w.node && d.box && !p.z && !SKIP.test(name(p))) items.push({ id: p.id, node: w.node, level: w.level, x: w.x, y: w.y, box: partsOf(d), h: Number(o.height) || 0, name: name(p),
      counter: /counter/.test(name(p)), chair: /chair|stool/.test(name(p)), table: /table|desk/.test(name(p)) });
  });
  var floors = {}; items.forEach(function (it) { floors[it.level] = 1; });
  var read = 'Read ' + plural(items.length, 'piece') + ', ' + plural(walls.length, 'wall piece') + ', ' + plural(doors.length, 'door swing') + ' and ' + plural(windows.length, 'window') + ' on ' + plural(Object.keys(floors).length, 'floor') + '.';

  var at = {}; items.forEach(function (it) { at[it.id] = it.box; });
  function clashes(it, b) {
    var why = [];
    walls.forEach(function (w) { if (w.level === it.level && hit(b, w.box) && why.indexOf('a wall') < 0) why.push('a wall'); });
    doors.forEach(function (d) { if (d.level === it.level && hit(b, d.box)) why.push('the swing of door ' + d.id); });
    items.forEach(function (o) {
      if (o === it || o.level !== it.level || (it.chair && o.table) || (it.table && o.chair)) return; // a chair tucks under a table
      if (hit(b, at[o.id])) why.push(short(o));
    });
    return why;
  }

  // biggest first, so a sofa finds its place before a chair moves round it; straight moves before slanting ones
  function area(it) { return it.box.reduce(function (s, b) { return s + (b.x1 - b.x0) * (b.y1 - b.y0); }, 0); }
  var order = items.slice().sort(function (a, b) { return area(b) - area(a); });
  var dirs = []; for (var k = 0; k < 16; k++) dirs.push({ c: Math.cos(k * Math.PI / 8), s: Math.sin(k * Math.PI / 8), straight: k % 4 === 0 });
  dirs.sort(function (a, b) { return (b.straight ? 1 : 0) - (a.straight ? 1 : 0); });
  var ops = [], done = [], left = [], movedN = 0;
  var stuck = [];
  function tidy(it, first) {
    var now = clashes(it, at[it.id]); if (!now.length) return;
    var room = roomOf(it.level, { x: it.x, y: it.y }), best = null;
    for (var r = 5; r <= maxMove && !best; r += 5) for (var i = 0; i < dirs.length && !best; i++) {
      var dx = Math.round(r * dirs[i].c), dy = Math.round(r * dirs[i].s), nb = shift(it.box, dx, dy);
      if (room && roomOf(it.level, { x: it.x + dx, y: it.y + dy }) !== room) continue; // never into another room
      if (!clashes(it, nb).length) best = { dx: dx, dy: dy, box: nb };
    }
    if (!best) { if (first) stuck.push(it); else left.push(short(it) + ' is in ' + now.join(', ') + ', with no free place within ' + maxMove + ' mm in its room: left where it is.'); return; }
    at[it.id] = best.box; movedN++;
    ops.push({ op: 'move_node', input: { id: it.node, x: it.x + best.dx, y: it.y + best.dy } });
    done.push(short(it) + ' out of ' + now.join(', ') + ': moved ' + Math.round(Math.hypot(best.dx, best.dy)) + ' mm');
  }
  order.forEach(function (it) { tidy(it, true); });
  stuck.forEach(function (it) { tidy(it, false); }); // a piece stuck at first may be clear once the others have moved

  // a window behind a counter: its sill goes above the worktop; a tall piece in front of a window is said, not moved
  var raised = [];
  windows.forEach(function (wd) {
    var near = [{ x0: wd.box[0].x0 - 100, y0: wd.box[0].y0 - 100, x1: wd.box[0].x1 + 100, y1: wd.box[0].y1 + 100 }];
    items.forEach(function (it) {
      if (it.level !== wd.level || !hit(at[it.id], near)) return;
      if (it.counter) { if (wd.sill < it.h + 150 && raised.indexOf(wd.id) < 0) { raised.push(wd.id); ops.push({ op: 'edit_placement', input: { id: wd.id, params: { sill: sillAbove } } });
        done.push('window ' + wd.id + ' behind ' + short(it) + ': sill ' + wd.sill + ' to ' + sillAbove + ' mm'); } }
      else if (it.h > wd.sill) left.push(short(it) + ' stands in front of window ' + wd.id + ' and is taller than its sill: left for you.');
    });
  });

  var note = read + ' ' + (ops.length ? plural(done.length, 'change') + ': ' + done.join('; ') + '.' : 'Nothing to tidy: no piece is in a wall, on another piece or in a door\'s swing.') + (left.length ? ' Left: ' + left.join(' ') : '');
  return { note: note.slice(0, 590), context: { notes: [read].concat(done), problems: left },
    candidates: ops.length ? [{ label: 'Furniture tidied: ' + plural(done.length, 'change'), numbers: { pieces: items.length, moved: movedN, 'sills raised': raised.length, 'left for you': left.length }, ops: ops }] : [] };
}
