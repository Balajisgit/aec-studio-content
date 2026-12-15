// checks/roles.mjs — role types (R272: roles/<id>/<version>.json), as the content's own check reads them: a base role of
// the Studio and the grants it adds. Keep in step with the app's server/role-types.js (roleTypeProblems).

export const BASES = ["lead", "editor", "reviewer", "recorder", "commenter", "viewer", "guest"];
const ID = /^([a-z][a-z0-9-]{1,40})@(\d+\.\d+\.\d+)$/, SLUG = "[a-z][a-z0-9-]{0,40}";
const GRANT = new RegExp(`^(form:${SLUG}:(see|add|change|\\*|step:(${SLUG}|\\*))|app:${SLUG}:use|design:shared|discipline:${SLUG}:edit)$`);

/** What is wrong with a role type, in words (none: empty). @param {any} r */
export function roleTypeProblems(r) {
  const out = []; if (!r || typeof r !== "object" || Array.isArray(r)) return ["A role type is {id, name, base, grants}."];
  const m = ID.exec(String(r.id || "")); if (!m) out.push("id looks like sales@1.0.0.");
  else if (BASES.includes(m[1])) out.push(`${m[1]} is one of the Studio's base roles: give the role type a name of its own.`);
  if (!String(r.name || "").trim() || String(r.name).length > 60) out.push("name is what people see (Sales), in a few words.");
  if (!BASES.includes(r.base)) out.push(`base is the Studio role it is built on: ${BASES.join(", ")}.`);
  if (r.base === "lead") out.push("base: a role type adds to a base; the lead holds everything already.");
  if (!Array.isArray(r.grants)) out.push("grants lists what it adds to its base ([] for none).");
  else for (const g of r.grants) if (!GRANT.test(String(g))) out.push(`grants: ${g} is not a grant: form:<form>:see|add|change|step:<step>|*, app:<app>:use, design:shared, discipline:<discipline>:edit.`);
  if (r.about != null && typeof r.about !== "string") out.push("about says what it is for.");
  return out;
}
