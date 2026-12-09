// checks/flows.mjs — what an app keeps on a project and how it moves (R267, R268), as the content's own check reads it.
// Keep in step with the app's managers/apps/flows.js (dataProblems). See that file for what each key means:
//   data (on things a rule picks, or a list on the project), flows (statuses and steps), settings, rights, roles, locks.

export const FIELD_TYPES = ["text", "longtext", "phone", "email", "date", "number", "choice", "things"];
export const SETTING_TYPES = ["hours", "number", "yesno", "text"];
const ID = /^[a-z][a-z0-9-]{0,39}$/;

/** What is wrong with what an app keeps and how it moves, in words (nothing: none). @param {any} a */
export function dataProblems(a) {
  const out = [], D = a.data, F = a.flows || {}, S = a.settings || {}, R = a.rights || {};
  const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
  if (D == null) { for (const k of ["flows", "rights", "roles", "locks"]) if (a[k] != null) out.push(`${k}: only for an app that keeps data.`); return out; }
  if (!obj(D) || !Object.keys(D).length) return ["data: {<name>: {name, on, fields}}, at least one."];
  if (a.flows != null && !obj(a.flows)) out.push("flows is {<name>: {first, statuses, steps}}.");
  if (a.settings != null && !obj(a.settings)) out.push("settings is {<key>: {name, type, default}}.");
  if (a.rights != null && !obj(a.rights)) out.push("rights is {<id>: {name}}.");
  for (const [k, s] of Object.entries(S)) { if (!ID.test(k) && !/^[a-z][a-zA-Z0-9]{0,39}$/.test(k)) out.push(`settings.${k}: a short name.`); if (!obj(s) || !s.name) { out.push(`settings.${k}: name is missing.`); continue; }
    if (!SETTING_TYPES.includes(s.type)) out.push(`settings.${k}: type is ${SETTING_TYPES.join(", ")}.`);
    if ((s.type === "hours" || s.type === "number") && (typeof s.default !== "number" || (s.min != null && s.default < s.min) || (s.max != null && s.default > s.max))) out.push(`settings.${k}: a number default, within min and max.`);
    if (s.type === "yesno" && typeof s.default !== "boolean") out.push(`settings.${k}: default is true or false.`); }
  for (const [k, r] of Object.entries(R)) { if (!ID.test(k)) out.push(`rights.${k}: lower case, with hyphens.`); if (!obj(r) || !r.name) out.push(`rights.${k}: name is missing.`); }
  for (const [k, r] of Object.entries(a.roles || {})) { if (!ID.test(k)) out.push(`roles.${k}: lower case, with hyphens.`);
    if (!obj(r) || !r.name || !Array.isArray(r.rights) || !r.rights.length) out.push(`roles.${k}: {name, rights: [..]}.`); else for (const x of r.rights) if (!R[x]) out.push(`roles.${k}: there is no right ${x}.`); }
  for (const [name, fl] of Object.entries(F)) { const P = `flows.${name}`; if (!obj(fl)) { out.push(`${P}: {first, statuses, steps}.`); continue; }
    const st = Array.isArray(fl.statuses) ? fl.statuses : [], ids = new Set(st.map((s) => s && s.id)); if (!st.length) out.push(`${P}.statuses: at least one.`);
    for (const s of st) { if (!s || !ID.test(String(s.id)) || !s.name) out.push(`${P}.statuses: each {id, name, color}.`); else if (s.color != null && !/^#[0-9a-fA-F]{6}$/.test(s.color)) out.push(`${P}.statuses.${s.id}: color is #rrggbb.`); }
    if (!ids.has(fl.first)) out.push(`${P}.first: one of its statuses.`);
    const steps = obj(fl.steps) ? fl.steps : {}; if (!Object.keys(steps).length) out.push(`${P}.steps: at least one.`);
    for (const [k, s] of Object.entries(steps)) { const Q = `${P}.steps.${k}`; if (!ID.test(k)) out.push(`${Q}: lower case, with hyphens.`); if (!obj(s) || !s.name) { out.push(`${Q}: name is missing.`); continue; }
      if (!Array.isArray(s.from) || !s.from.length || s.from.some((f) => !ids.has(f))) out.push(`${Q}.from: statuses of the flow.`); if (!ids.has(s.to)) out.push(`${Q}.to: a status of the flow.`);
      if (!R[s.who]) out.push(`${Q}.who: one of the app's rights.`); }
    for (const s of st) if (s && s.ends) { if (!obj(s.ends) || !S[s.ends.after] || S[s.ends.after].type !== "hours") out.push(`${P}.statuses.${s.id}.ends.after: a setting of type hours.`);
      const e = steps[s.ends && s.ends.step]; if (!e || !e.from.includes(s.id)) out.push(`${P}.statuses.${s.id}.ends.step: a step from ${s.id}.`); } }
  for (const [name, d] of Object.entries(D)) { const P = `data.${name}`; if (!ID.test(name)) out.push(`${P}: lower case, with hyphens.`); if (!obj(d) || !d.name) { out.push(`${P}: name is missing.`); continue; }
    if (d.on !== "project" && !(obj(d.on) && obj(d.on.space) && (d.on.space.use == null || Array.isArray(d.on.space.use)))) out.push(`${P}.on: "project", or {"space": {"use": [..]}}.`);
    const fs = Array.isArray(d.fields) ? d.fields : []; if (!Array.isArray(d.fields)) out.push(`${P}.fields: a list.`); const keys = new Set();
    for (const f of fs) { if (!f || !ID.test(String(f.key)) || !f.name) { out.push(`${P}.fields: each {key, name, type}.`); continue; } if (keys.has(f.key)) out.push(`${P}.fields: ${f.key} twice.`); keys.add(f.key);
      if (!FIELD_TYPES.includes(f.type)) out.push(`${P}.fields.${f.key}: type is ${FIELD_TYPES.join(", ")}.`);
      if (f.type === "choice" && (!Array.isArray(f.options) || !f.options.length)) out.push(`${P}.fields.${f.key}: a choice needs options.`);
      if (f.type === "things" && (!D[f.of] || D[f.of].on === "project")) out.push(`${P}.fields.${f.key}: of names data on things.`); }
    if (d.on === "project" && !R[d.who]) out.push(`${P}.who: the right that keeps it (one of the app's rights).`);
    if (d.flow != null) { const fl = F[d.flow]; if (!fl) out.push(`${P}.flow: one of the flows.`); else if (d.on === "project") out.push(`${P}.flow: a flow is for data on things.`);
      else for (const [k, s] of Object.entries(fl.steps || {})) for (const x of [...(s.needs || []), ...(s.sets || [])]) if (!keys.has(x)) out.push(`${P}: the step ${k} names the field ${x}, which ${name} does not have.`); } }
  for (const [k, L] of (Array.isArray(a.locks) ? a.locks : a.locks == null ? [] : [null]).entries()) { const d = L && D[L.data], fl = d && F[d.flow];
    if (!L || !d || !fl || L.keep !== "outline" || !Array.isArray(L.when) || L.when.some((w) => !fl.statuses.some((s) => s.id === w))) out.push(`locks[${k}]: {data (on things, with a flow), when: [its statuses], keep: "outline"}.`); }
  return out;
}
