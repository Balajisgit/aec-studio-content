// checks/on-forms.mjs — an app on a project's forms (R274, R275: uses, layout, list, public), as the content's own check
// reads it. Keep in step with the app's managers/apps/on-forms.js (onFormsProblems).

const OBJ = (v) => !!v && typeof v === "object" && !Array.isArray(v), SLUG = /^[a-z][a-z0-9-]{0,40}$/, COLOR = /^#[0-9a-fA-F]{6}$/;

/** What is wrong with what an app declares about forms, in words. @param {any} a */
export function onFormsProblems(a) {
  const out = [], U = a.uses, forms = OBJ(U) && Array.isArray(U.forms) ? U.forms : null, inUse = (f) => !!forms && forms.includes(f);
  if (U != null && (!forms || !forms.length || forms.some((f) => !SLUG.test(String(f))))) out.push("uses.forms lists the forms a project uses for the app (sales-record).");
  const L = a.layout; if (L != null) { if (!OBJ(L) || !inUse(L.form)) out.push("layout.form is one of the forms it uses.");
    if (OBJ(L) && L.underlay != null && typeof L.underlay !== "boolean") out.push("layout.underlay is true (the project's traced plan, a flyer, drawn under the layout) or false.");
    if (!OBJ(L) || !OBJ(L.of) || !Array.isArray(L.of.use) || !L.of.use.length || L.of.use.some((u) => !SLUG.test(String(u)))) out.push("layout.of is {use: [the uses of the spaces it shows]}."); }
  const T = a.list; if (T != null && (!OBJ(T) || !Array.isArray(T.forms) || !T.forms.length || T.forms.some((f) => !inUse(f)))) out.push("list.forms are forms it uses.");
  const P = a.public; if (P != null) { const w = "public";
    if (!OBJ(P)) return [...out, `${w} is {role, labels, shows, facts?, ask?}.`];
    if (!L) out.push(`${w}: a public page shows the app's layout: declare layout.`);
    if (!SLUG.test(String(P.role || ""))) out.push(`${w}.role names the role type its link carries (plot-public).`);
    if (P.title != null && (typeof P.title !== "string" || P.title.length > 80)) out.push(`${w}.title: a few words.`);
    if (P.brand != null && typeof P.brand !== "boolean") out.push(`${w}.brand is true (the project's brand: its logo and line at the top, its developer's at the foot; R277) or false.`);
    if (!OBJ(P.labels) || !Object.keys(P.labels).length) out.push(`${w}.labels: {<label>: {name, color}}.`); else for (const [k, l] of Object.entries(P.labels)) if (!OBJ(l) || !String(/** @type {any} */ (l).name || "").trim() || !COLOR.test(String(/** @type {any} */ (l).color))) out.push(`${w}.labels.${k}: {name, color: #rrggbb}.`);
    if (!OBJ(P.shows) || Object.values(P.shows).some((x) => !OBJ(P.labels) || !P.labels[String(x)])) out.push(`${w}.shows: {<status>: <label>}, each one of the labels.`);
    if (P.facts != null && !(Array.isArray(P.facts) && P.facts.every((x) => typeof x === "string"))) out.push(`${w}.facts: the ids of the typology's facts it shows.`);
    const Q = P.ask; if (Q != null) { if (!OBJ(Q) || !inUse(Q.form)) out.push(`${w}.ask.form is one of the forms it uses.`);
      if (!OBJ(Q) || !Array.isArray(Q.fields) || !Q.fields.length || Q.fields.some((k) => !/^[a-z][a-z0-9_]{0,30}$/.test(String(k)))) out.push(`${w}.ask.fields: the form's fields the page asks for.`);
      if (OBJ(Q) && Q.required != null && (!Array.isArray(Q.required) || Q.required.some((k) => !(Q.fields || []).includes(k)))) out.push(`${w}.ask.required: some of its fields.`);
      if (OBJ(Q) && Q.sets != null && !OBJ(Q.sets)) out.push(`${w}.ask.sets: {<field>: value}.`);
      if (OBJ(Q) && Q.thing != null && !/^[a-z][a-z0-9_]{0,30}$/.test(String(Q.thing))) out.push(`${w}.ask.thing: the field the thing asked about goes in.`); } }
  return out;
}
