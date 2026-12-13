// checks/facts.mjs — what a typology reads off each space of the drawing (R269), as the content's own check reads it.
// Keep in step with the app's managers/projects/facts.js (factProblems); see that file for what each kind means.

export const FACT_KINDS = ["area", "sides", "corner", "touches", "length", "direction", "zone", "doors"];
const ID = /^[a-z][a-z0-9-]*$/, AREA = { "m²": 1, "sq ft": 10.7639, "sq yd": 1.19599 }, LEN = { m: 1, ft: 3.28084 };

/** What is wrong with a typology's facts, in words (none: empty). @param {any} list */
export function factProblems(list) {
  if (list == null) return []; if (!Array.isArray(list)) return ["facts is a list: [{id, name, is}]."];
  const out = [], seen = new Set();
  for (const [k, f] of list.entries()) { const at = `facts[${k}]`;
    if (!f || typeof f !== "object") { out.push(`${at} is {id, name, is}.`); continue; }
    if (!ID.test(String(f.id || ""))) { out.push(`${at}: id is lower case with hyphens (corner).`); continue; }
    if (seen.has(f.id)) out.push(`${at}: ${f.id} is there twice.`); seen.add(f.id);
    if (!String(f.name || "").trim()) out.push(`${at} (${f.id}): it needs a name.`);
    if (!FACT_KINDS.includes(f.is)) out.push(`${at} (${f.id}): is is ${FACT_KINDS.join(", ")}.`);
    if (f.of != null && !(f.of && typeof f.of === "object" && Array.isArray(f.of.use) && f.of.use.length)) out.push(`${at} (${f.id}): of is {"use": [the uses it is about]}.`);
    if (["sides", "corner", "touches", "length"].includes(f.is) && !(Array.isArray(f.touching) && f.touching.length && f.touching.every((u) => typeof u === "string"))) out.push(`${at} (${f.id}): touching names the uses (["road"]).`);
    if (f.within != null && !(Array.isArray(f.within) && f.within.length && f.within.every((u) => typeof u === "string"))) out.push(`${at} (${f.id}): within names the uses that hold it (["plot"]).`);
    if (f.is === "doors" && f.kinds != null && !(Array.isArray(f.kinds) && f.kinds.length && f.kinds.every((u) => typeof u === "string"))) out.push(`${at} (${f.id}): kinds names the Objects' kinds that count (["door"]).`);
    if (f.is === "doors" && f.touching != null && !(Array.isArray(f.touching) && f.touching.every((u) => typeof u === "string"))) out.push(`${at} (${f.id}): touching names the uses (["road"]).`);
    if (f.is === "area" && f.unit != null && !AREA[f.unit]) out.push(`${at} (${f.id}): unit is ${Object.keys(AREA).join(", ")}.`);
    if (f.is === "length" && f.unit != null && !LEN[f.unit]) out.push(`${at} (${f.id}): unit is ${Object.keys(LEN).join(", ")}.`);
    if (f.compass != null && ![4, 8].includes(f.compass)) out.push(`${at} (${f.id}): compass is 4 or 8.`);
    if (f.min != null && !(typeof f.min === "number" && f.min >= 0)) out.push(`${at} (${f.id}): min is mm, 0 or more.`); }
  return out;
}
