// checks/site.mjs — a website kept by an app (R260), as the content's own check reads it: the site in an app's definition,
// its starting words and its page template filled by plain code. A copy of the app's managers/apps/site.js: keep the two in step.

const KEY = /^[a-z][a-zA-Z0-9_]{0,30}$/, FILE = /^[a-z0-9-]+\.(html|json)$/;
/** What a field may hold: a line, a few lines, a link (https, mailto, tel or #part), a picture. */
export const FIELD_KINDS = ["text", "long", "link", "picture"];
const MAX = { text: 200, long: 1200, link: 400, picture: 60 };
/** A picture's name on the site: p/<20 hex>.<ext>. */
export const PICTURE = /^p\/[a-f0-9]{20}\.(jpg|png|webp|gif)$/;
/** At most this many items in a list, unless the section says fewer. */
export const LIST_MAX = 24;

/** What is wrong with an app's site, in words (empty: it is fine). @param {any} s */
export function siteProblems(s) {
  if (s == null) return [];
  if (typeof s !== "object" || Array.isArray(s)) return ["site is an object: publishTo, template, start, sections."];
  const out = [];
  if (s.publishTo != null) { let u = null; try { u = new URL(String(s.publishTo)); } catch { u = null; }
    if (!u || u.protocol !== "https:" || !/\.php$/.test(u.pathname)) out.push("site.publishTo is the receiver's https link (https://example.com/studio-publish.php)."); }
  if (!FILE.test(String(s.template || "")) || !/\.html$/.test(String(s.template))) out.push("site.template names an HTML file in the app's folder (page.html).");
  if (s.start != null && (!FILE.test(String(s.start)) || !/\.json$/.test(String(s.start)))) out.push("site.start names a JSON file in the app's folder (start.json).");
  const S = Array.isArray(s.sections) ? s.sections : [], keys = new Set();
  if (!S.length) out.push("site.sections lists what the page holds, each with its fields.");
  for (const [k, sec] of S.entries()) { const at = `site.sections[${k}]`;
    if (!sec || !KEY.test(String(sec.key || ""))) { out.push(`${at}: key is a short word (hero).`); continue; }
    if (keys.has(sec.key)) out.push(`${at}: ${sec.key} is there twice.`); keys.add(sec.key);
    if (!String(sec.name || "").trim()) out.push(`${at}: name is required.`);
    if (sec.max != null && (!Number.isInteger(sec.max) || sec.max < 1 || sec.max > LIST_MAX)) out.push(`${at}: max is a whole number from 1 to ${LIST_MAX}.`);
    const F = Array.isArray(sec.fields) ? sec.fields : [], fk = new Set();
    if (!F.length) out.push(`${at}: fields lists what it holds.`);
    for (const f of F) { if (!f || !KEY.test(String(f.key || ""))) { out.push(`${at}: a field's key is a short word (title).`); continue; }
      if (fk.has(f.key)) out.push(`${at}.${f.key} is there twice.`); fk.add(f.key);
      if (!String(f.name || "").trim()) out.push(`${at}.${f.key}: name is required.`);
      if (!FIELD_KINDS.includes(f.kind || "text")) out.push(`${at}.${f.key}: kind is one of ${FIELD_KINDS.join(", ")}.`);
      if (f.max != null && (!Number.isInteger(f.max) || f.max < 1 || f.max > MAX[f.kind || "text"])) out.push(`${at}.${f.key}: max is a whole number from 1 to ${MAX[f.kind || "text"]}.`); } }
  if (s.contact != null) { const c = s.contact, field = (ref) => { const [a, b] = String(ref || "").split("."), sec = S.find((x) => x && x.key === a); return sec && !sec.list && (sec.fields || []).find((f) => f && f.key === b); };
    if (!c || typeof c !== "object" || !field(c.to)) out.push("site.contact.to names the field that holds the address the site's form writes to (pilot.email).");
    if (c && c.subject != null && !field(c.subject)) out.push("site.contact.subject names a field (pilot.subject)."); } // R340
  return out;
}

/** An email address the site's form may write to. @param {string} v */
export const safeEmail = (v) => /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/.test(String(v || ""));
/** Where the site's quote form writes (R340): the address and subject in the site's words, sent with Publish, never from the form. @param {any} site @param {any} c @returns {{to: string, subject: string}|null} */
export function contactOf(site, c) {
  const k = (site || {}).contact; if (!k) return null; const cc = cleanContent(site, c), get = (ref) => { const [a, b] = String(ref || "").split("."); return cc[a] && !Array.isArray(cc[a]) ? String(cc[a][b] || "") : ""; };
  const to = get(k.to).trim(); if (!safeEmail(to)) return null;
  return { to, subject: (get(k.subject) || "A request from the website").replace(/[\r\n]+/g, " ").slice(0, 120) };
}

/** Whether a link may go on the page: https or http, mailto, tel, a part of the page (#…) or a path on the site. @param {string} v */
export const safeLink = (v) => /^(https?:\/\/[^\s<>"]+|mailto:[^\s<>"]+|tel:[+0-9 ()-]+|#[A-Za-z0-9_-]*|\/[^\s<>"]*)$/i.test(v) && !/^\/\//.test(v);

/** A field's value kept to what its kind may hold. @param {any} f @param {any} v */
function cleanValue(f, v) {
  const kind = f.kind || "text", max = f.max || MAX[kind]; let s = v == null ? "" : String(v);
  if (kind === "long") s = s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  else s = s.replace(/\s+/g, " ").trim();
  s = s.slice(0, max);
  if (kind === "link" && s && !safeLink(s)) return "";
  if (kind === "picture" && s && !PICTURE.test(s)) return "";
  return s;
}

/** A site's words kept to its sections and fields: unknown keys dropped, values cleaned, lists cut to their most. @param {any} site @param {any} c */
export function cleanContent(site, c) {
  /** @type {Record<string, any>} */ const out = {}; const src = c && typeof c === "object" && !Array.isArray(c) ? c : {};
  for (const sec of (site || {}).sections || []) { const v = src[sec.key];
    const one = (x) => Object.fromEntries(sec.fields.map((f) => [f.key, cleanValue(f, x && typeof x === "object" ? x[f.key] : "")]));
    out[sec.key] = sec.list ? (Array.isArray(v) ? v : []).slice(0, sec.max || LIST_MAX).map(one) : one(v); }
  return out;
}

/** The pictures a site's words use. @param {any} site @param {any} c @returns {string[]} */
export function picturesOf(site, c) {
  const out = new Set(), cc = cleanContent(site, c);
  for (const sec of (site || {}).sections || []) { const pics = sec.fields.filter((f) => f.kind === "picture"); if (!pics.length) continue;
    for (const x of sec.list ? cc[sec.key] : [cc[sec.key]]) for (const f of pics) if (x[f.key]) out.add(x[f.key]); }
  return [...out].sort();
}

/** What changed between two versions of the words, section by section, in a few words. @param {any} site @param {any} a @param {any} b @returns {string[]} */
export function changesOf(site, a, b) {
  const A = cleanContent(site, a), B = cleanContent(site, b), out = [];
  for (const sec of (site || {}).sections || []) { if (JSON.stringify(A[sec.key]) === JSON.stringify(B[sec.key])) continue;
    if (sec.list && A[sec.key].length !== B[sec.key].length) out.push(`${sec.name}: ${A[sec.key].length} → ${B[sec.key].length} items`);
    else out.push(`${sec.name} changed`); }
  return out;
}

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/**
 * The page: the template's holes filled from the words, by plain code. {{a.b}} is a value, escaped; {{#list}}…{{/list}}
 * repeats for each item of a list (inside, {{field}} is the item's, {{@n}} its number, {{@nn}} its number in two digits),
 * or shows once when a value is not empty; {{^x}}…{{/x}} shows when it is empty. Nothing else: no code, no raw HTML.
 * @param {string} template @param {any} data @returns {string}
 */
export function fill(template, data) {
  const T = String(template), re = /\{\{\s*([#^/]?)\s*([A-Za-z@][\w.@-]*)\s*\}\}/g, root = { kids: /** @type {any[]} */ ([]) }, stack = [{ node: root, name: "" }];
  let last = 0, m;
  while ((m = re.exec(T))) { const top = stack[stack.length - 1].node; if (m.index > last) top.kids.push(T.slice(last, m.index)); last = re.lastIndex;
    if (m[1] === "#" || m[1] === "^") { const n = { kind: m[1], name: m[2], kids: [] }; top.kids.push(n); stack.push({ node: n, name: m[2] }); }
    else if (m[1] === "/") { if (stack.length < 2 || stack[stack.length - 1].name !== m[2]) throw new Error(`The template closes {{/${m[2]}}} that is not open.`); stack.pop(); }
    else top.kids.push({ kind: "v", name: m[2] }); }
  if (stack.length > 1) throw new Error(`The template leaves {{#${stack[stack.length - 1].name}}} open.`);
  if (last < T.length) root.kids.push(T.slice(last));
  const look = (scopes, name) => { for (let k = scopes.length - 1; k >= 0; k--) { let v = scopes[k], ok = true;
    for (const p of name.split(".")) { if (v != null && typeof v === "object" && p in v) v = v[p]; else { ok = false; break; } }
    if (ok) return v; } return undefined; };
  const empty = (v) => v == null || v === "" || v === false || (Array.isArray(v) && !v.length);
  const run = (kids, scopes) => kids.map((k) => { if (typeof k === "string") return k;
    const v = look(scopes, k.name);
    if (k.kind === "v") return v == null || typeof v === "object" ? "" : esc(v);
    if (k.kind === "^") return empty(v) ? run(k.kids, scopes) : "";
    if (empty(v)) return "";
    if (Array.isArray(v)) return v.map((x, i) => run(k.kids, [...scopes, { "@n": i + 1, "@nn": String(i + 1).padStart(2, "0") }, x])).join("");
    return run(k.kids, typeof v === "object" ? [...scopes, v] : scopes); }).join("");
  return run(root.kids, [data || {}]);
}
