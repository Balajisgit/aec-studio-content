// checks/forms.mjs — a form's steps, settings, colour on the space and privacy (R273), as the content's own check reads them.
// Keep in step with the app's managers/projects/addons.js (stepProblems).

/**
 * R273: what is wrong with a form's steps, its settings, its colour on the space and its privacy, in words.
 *   private: true                 its records are seen only with its see grant (form:<form>:see; the lead sees all)
 *   settings: {<key>: {name, type: "hours"|"number", default, min?, max?}}   each project may change them (a hold's length)
 *   a choice field's steps: {<id>: {name, from: [options], to, needs?: [fields], sets?: [fields], clear?: true, confirm?}}
 *     with steps, the field moves only by them (form:<form>:step:<id> to take one), and a thing has one record of the form;
 *     an option's ends: {after: <setting of type hours>, step}: a record left there that long is moved by that step, by the Studio
 *   paints: <its choice field with steps>   the option's colour goes onto the space the record is about (R271)
 *   one: true                     one record of it on each thing (a stepped form is so already)
 * @param {any} a
 */
export function stepProblems(a) {
  const out = [], F = Array.isArray(a.fields) ? a.fields : [], S = a.settings == null ? {} : a.settings, obj = (v) => v && typeof v === "object" && !Array.isArray(v), keys = new Set(F.map((f) => f && f.key));
  if (a.private != null && typeof a.private !== "boolean") out.push("private is true (its records seen only with its see grant) or false.");
  if (a.one != null && typeof a.one !== "boolean") out.push("one is true (one record on each thing) or false.");
  if (!obj(S)) out.push("settings is {<key>: {name, type, default}}.");
  else for (const [k, s] of Object.entries(S)) { if (!/^[a-z][a-zA-Z0-9]{0,30}$/.test(k)) out.push(`settings.${k}: a short name (holdHours).`);
    if (!obj(s) || !String(s.name || "").trim() || !["hours", "number"].includes(s.type) || typeof s.default !== "number" || (s.min != null && s.default < s.min) || (s.max != null && s.default > s.max)) out.push(`settings.${k}: {name, type: hours|number, default (within min and max)}.`); }
  const stepped = F.filter((f) => f && f.type === "choice" && f.steps != null);
  if (stepped.length > 1) out.push("One choice field of a form moves by steps.");
  for (const f of stepped) { const w = `fields.${f.key}.steps`, ids = new Set((f.options || []).map((o) => o && o.id));
    if (!obj(f.steps) || !Object.keys(f.steps).length) { out.push(`${w}: {<id>: {name, from, to}}, at least one.`); continue; }
    if (f.default == null || !ids.has(f.default)) out.push(`fields.${f.key}.default: where a record starts (one of its options), for a field that moves by steps.`);
    if (!(a.on || []).includes("element")) out.push(`${w}: a form whose field moves by steps keeps its records on things (on: element).`);
    for (const [k, s] of Object.entries(f.steps)) { const v = `${w}.${k}`;
      if (!/^[a-z][a-z0-9-]{0,40}$/.test(k)) out.push(`${v}: lower case, with hyphens.`); if (!obj(s) || !String(s.name || "").trim()) { out.push(`${v}: name is missing.`); continue; }
      if (!Array.isArray(s.from) || !s.from.length || s.from.some((x) => !ids.has(x))) out.push(`${v}.from: options of ${f.key}.`); if (!ids.has(s.to)) out.push(`${v}.to: an option of ${f.key}.`);
      for (const x of [...(s.needs || []), ...(s.sets || [])]) if (!keys.has(x) || x === f.key) out.push(`${v}: ${x} is not one of the form's other fields.`);
      if (s.clear != null && typeof s.clear !== "boolean") out.push(`${v}.clear: true (its other fields are emptied).`);
      if (s.confirm != null && (typeof s.confirm !== "string" || !s.confirm.trim() || s.confirm.length > 200)) out.push(`${v}.confirm: the question asked before it is taken, in a few words.`); }
    for (const o of f.options || []) if (o && o.ends != null) { const st = obj(o.ends) && f.steps[o.ends.step];
      if (!obj(o.ends) || !S[o.ends.after] || S[o.ends.after].type !== "hours") out.push(`fields.${f.key}: ${o.id}'s ends.after names a setting of type hours.`);
      if (!st || !st.from.includes(o.id)) out.push(`fields.${f.key}: ${o.id}'s ends.step is a step from ${o.id}.`); } }
  if (a.paints != null && !stepped.some((f) => f.key === a.paints)) out.push("paints names the form's choice field that moves by steps (its option's colour goes onto the space).");
  if (a.paints != null && stepped.some((f) => f.key === a.paints && (f.options || []).some((o) => !o || !/^#[0-9a-f]{6}$/i.test(String(o.color || ""))))) out.push(`paints: each option of ${a.paints} has its color.`);
  return out;
}
