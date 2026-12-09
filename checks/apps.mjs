// checks/apps.mjs — an app's definition (R239), as the content's own check reads it: apps/<id>/<version>.json. An app is a
// job set up for Innowa: what it is for, the skills it follows, whether Claude's own web search and page fetch may be
// used in it, and what it collects (finds, filed on a grid). Keep in step with the app's managers/apps/apps.js.
import { siteProblems } from "./site.mjs";

const ID = /^[a-z][a-z0-9-]{1,40}@\d+\.\d+\.\d+$/, KEY = /^[a-z][a-z0-9_]{0,30}$/, SITE = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const BARS = { label: 1, room: 2, size: 2, choice: 2, object: 3 }, CAPS = { searches: 10, pages: 30, saves: 60 };
/** R240: the blocks an app's page may have. */
const BLOCKS = ["grid", "finds", "gaps", "site", "plots", "customers", "chat"];

/** What is wrong with an app's definition, in words (empty: it is fine). @param {any} a */
export function appProblems(a) {
  const out = []; if (!a || typeof a !== "object" || Array.isArray(a)) return ["An app is an object."];
  if (!ID.test(String(a.id || ""))) out.push("id looks like find-floor-plans@1.0.0.");
  if (!String(a.name || "").trim()) out.push("name is required.");
  if (!String(a.about || "").trim()) out.push("about says what it is for.");
  if (a.skills != null && (!Array.isArray(a.skills) || a.skills.some((s) => !/^[a-z][a-z0-9-]*$/.test(String(s))))) out.push("skills lists skill names (find-floor-plans).");
  if (a.instructions != null && !/^[a-z0-9-]+\.md$/.test(String(a.instructions))) out.push("instructions names a Markdown file in the app's folder (instructions.md).");
  const w = a.web;
  if (w != null) {
    if (typeof w !== "object" || Array.isArray(w)) out.push("web is an object: search, fetch, blocked, caps.");
    else {
      if (w.blocked != null && (!Array.isArray(w.blocked) || w.blocked.some((s) => !SITE.test(String(s))))) out.push("web.blocked lists sites by name (youtube.com).");
      for (const [k, v] of Object.entries(w.caps || {})) if (!(k in CAPS) || !Number.isInteger(v) || /** @type {number} */ (v) < 1 || /** @type {number} */ (v) > 500) out.push(`web.caps.${k}: one of ${Object.keys(CAPS).join(", ")}, a whole number from 1 to 500.`);
    }
  }
  if (a.page != null) { const B = a.page && a.page.blocks; // R240
    if (typeof a.page !== "object" || Array.isArray(a.page) || !Array.isArray(B) || !B.length || B.some((b) => !BLOCKS.includes(b)) || new Set(B).size !== B.length) out.push(`page.blocks lists the blocks of the app's page, each once: ${BLOCKS.join(", ")}.`);
    else { if (!a.finds && B.some((b) => ["grid", "finds", "gaps"].includes(b))) out.push("page.blocks: an app that collects nothing has only the chat block (and site, when it keeps a site, or plots and customers, when it sells plots).");
      if (!a.site && B.includes("site")) out.push("page.blocks: the site block is for an app that keeps a site.");
      if (!a.sales && B.some((b) => b === "plots" || b === "customers")) out.push("page.blocks: the plots and customers blocks are for an app that sells plots (sales)."); } }
  // R265: an app that sells a plotted development's plots
  if (a.sales != null && (typeof a.sales !== "object" || Array.isArray(a.sales) || a.sales.what !== "plots" || (a.sales.public != null && typeof a.sales.public !== "boolean"))) out.push('sales is {"what": "plots", "public"?: true}: an app that sells plots (public: it may switch on the public availability page).');
  out.push(...siteProblems(a.site)); // R260
  const f = a.finds;
  if (f != null) {
    if (typeof f !== "object" || Array.isArray(f)) return [...out, "finds is an object: what, grid, query, min, bars."];
    if (!String(f.what || "").trim()) out.push("finds.what says what a find is (floor plan).");
    const G = Array.isArray(f.grid) ? f.grid : [], keys = new Set();
    if (!G.length) out.push("finds.grid lists what a find is filed by (plot, facing…).");
    for (const [k, ax] of G.entries()) { const at = `finds.grid[${k}]`;
      if (!ax || !KEY.test(String(ax.key || ""))) { out.push(`${at}: key is a short word (plot).`); continue; }
      if (keys.has(ax.key)) out.push(`${at}: ${ax.key} is there twice.`); keys.add(ax.key);
      if (!String(ax.name || "").trim()) out.push(`${at}: name is required.`);
      const V = Array.isArray(ax.values) ? ax.values : [], ids = new Set();
      if (!V.length) out.push(`${at}: values lists what it may be.`);
      for (const v of V) { const id = String((v && v.id) || "");
        if (!/^[a-z0-9][a-z0-9-]{0,30}$/.test(id)) { out.push(`${at}: a value's id is a short word (30x40).`); continue; }
        if (ids.has(id)) out.push(`${at}: ${id} is there twice.`); ids.add(id);
        if (!Array.isArray(v.says) || !v.says.length || v.says.some((s) => !String(s || "").trim())) out.push(`${at}.${id}: says lists how people write it, the commonest first.`); } }
    if (G.length && G.length < 2) out.push("finds.grid has at least two entries: the table of what is found is the first across the second.");
    const q = f.query || {};
    if (!Array.isArray(q.base) || !q.base.length) out.push("finds.query.base lists the words every search ends with (house plan).");
    for (const k of ["with", "without"]) if (q[k] != null && !Array.isArray(q[k])) out.push(`finds.query.${k} is a list of words.`);
    for (const [k, v] of Object.entries(f.bars || {})) if (!(k in BARS) || !Number.isInteger(v) || /** @type {number} */ (v) < 1) out.push(`finds.bars.${k}: one of ${Object.keys(BARS).join(", ")}, a whole number from 1.`);
    if (f.min != null && (typeof f.min !== "object" || ["width", "height"].some((k) => f.min[k] != null && !(Number(f.min[k]) > 0)))) out.push("finds.min is {width, height} in pixels.");
  }
  return out;
}
