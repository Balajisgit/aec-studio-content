// .github/scripts/template-proposals.mjs — run by .github/workflows/template-proposals.yml (R77).
//   open            for every record in library/templates/proposals/ on main without a branch yet: a branch template/<id>-<version>
//                   that adds library/templates/<id>/<version>.json (and, when asked, makes it the default in library/templates/default.json),
//                   or template/default-<id> that only changes the default; the record removed; a pull request for the owner;
//                   the content checks run on it.
//   closed <branch> its pull request was closed without merging: remove its record from main and delete the branch.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";

const run = (cmd, ...a) => execFileSync(cmd, a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const git = (...a) => run("git", ...a), tryGit = (...a) => { try { return git(...a); } catch { return null; } };
const gh = (...a) => run(process.env.GH_BIN || "gh", ...a);
const DIR = "library/templates/proposals", NEW = /^([a-z][a-z0-9-]*)@(\d+\.\d+\.\d+)\.json$/, DEF = /^default-([a-z][a-z0-9-]*)\.json$/;
// R155 step 2: a piece (a construction, the standards) changed where it was seen: piece-<kind>-<id>@<version>.json holds its
// next version and the next version of each template made with it; one branch piece/<kind>-<id>-<version>, one pull request.
const PIECE = /^piece-(construction|standards|typology)-([a-z][a-z0-9-]*)@(\d+\.\d+\.\d+)\.json$/, PIECE_DIR = { construction: "library/constructions", standards: "library/standards", typology: "library/typologies" };
/** What the owner reads for a piece's change. */
function pieceBody(rec) {
  const p = rec.piece, lines = [`Proposed from the Library: **${p.data.name}** as \`${p.data.id}\`.`, "", rec.note || "", ""];
  if ((rec.also || []).length) { lines.push("What builds on it takes the new version too:", ""); for (const a of rec.also) lines.push(`- ${a.data.name}: \`${a.data.id}\``); lines.push(""); }
  if ((rec.templates || []).length) { lines.push("The templates made with it take the new version, each as its own next version:", ""); for (const t of rec.templates) lines.push(`- ${t.name}: \`${t.id}\``); lines.push(""); }
  const f = rec.from || {}; lines.push(`Made${f.piece ? ` from ${f.piece}` : ""}${f.by ? ` by ${f.by}` : ""}.`, "");
  lines.push("Nothing is changed in place: earlier versions stay, and a project moves only when someone moves it to the newer template. Merge to add it; close to turn it down (the proposal is then removed).");
  return lines.join("\n");
}
git("config", "user.name", "github-actions[bot]"); git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com");

/** What the owner reads (often on a phone): what it is, what each line is built as, and where it came from. */
function body(rec, name) {
  const t = rec.template, lines = [];
  if (t) {
    lines.push(`Proposed from AEC Studio: the template **${t.name}** as \`${t.id}\`${rec.makeDefault ? ", and the default for new projects" : ""}.`, "");
    if (t.about) lines.push(t.about, "");
    for (const p of t.presets || []) lines.push(`- ${p.name}: ${p.objectRef || `a ${p.kind || p.role} with no Object yet`}${p.params && p.params.thickness ? `, ${p.params.thickness} mm` : ""}`);
    for (const f of (t.rules && t.rules.faces) || []) lines.push(`- Every area: ${f.kind || f.role}${f.objectRef ? `, ${f.objectRef}` : ""}`);
    const o = Object.entries(t.openings || {}); if (o.length) lines.push(`- Put in offers first: ${o.map(([k, v]) => `${k} ${v}`).join(", ")}`);
    if (t.levels && t.levels.height) lines.push(`- Floor to floor: ${t.levels.height} mm`);
    lines.push("");
  } else lines.push(`Proposed from AEC Studio: make **${name}** the template new projects start with.`, "");
  const f = rec.from || {}; const src = [f.project ? `the project ${f.project.name}` : null, f.template ? `from ${f.template}` : null, f.by ? `by ${f.by}` : null].filter(Boolean);
  if (src.length) lines.push(`Made ${src.join(", ")}.`, "");
  lines.push("Projects on other templates or versions stay as they are; a project switches when someone chooses it. Merge to add it; close to turn it down (the proposal is then removed).");
  return lines.join("\n");
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "open") {
  const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".json")).sort() : []; let opened = 0, failed = 0;
  for (const file of files) {
    let rec; try { rec = JSON.parse(readFileSync(join(DIR, file), "utf8")); } catch (e) { console.log(`::error file=${DIR}/${file}::not valid JSON (${e.message})`); failed++; continue; }
    const pc = PIECE.exec(file);
    if (pc) { const [, kind, id, version] = pc, branch = `piece/${kind}-${id}-${version}`, target = `${PIECE_DIR[kind]}/${id}/${version}.json`;
      if (!rec.piece || !rec.piece.data || rec.piece.data.id !== `${id}@${version}`) { console.log(`::error file=${DIR}/${file}::piece.data.id must be ${id}@${version}`); failed++; continue; }
      if (tryGit("ls-remote", "--exit-code", "--heads", "origin", branch) !== null) { console.log(`${file}: its pull request is already open (branch ${branch}).`); continue; }
      if (existsSync(target)) { console.log(`::warning file=${DIR}/${file}::${target} is already there; this record can be removed.`); continue; }
      const tfiles = (rec.templates || []).map((t) => { const [ti, tv] = String(t.id).split("@"); return { t, dir: join("library/templates", ti), file: `library/templates/${ti}/${tv}.json` }; });
      const bad = (rec.also || []).find((a) => !PIECE_DIR[a.kind] || !a.data || a.data.id !== `${a.id}@${a.version}` || existsSync(`${PIECE_DIR[a.kind]}/${a.id}/${a.version}.json`)); if (bad) { console.log(`::error file=${DIR}/${file}::also: ${bad.id}@${bad.version} is not sound or is already there`); failed++; continue; }
      const clash = tfiles.find((x) => existsSync(x.file)); if (clash) { console.log(`::error file=${DIR}/${file}::${clash.file} is already there: propose the change again from the Library`); failed++; continue; }
      git("checkout", "-q", "-B", branch, "origin/main");
      mkdirSync(join(PIECE_DIR[kind], id), { recursive: true }); writeFileSync(target, JSON.stringify(rec.piece.data, null, 2) + "\n"); const add = [target];
      // R163: the kinds that build on a changed building kind take its new version, each as its own next version
      for (const a of rec.also || []) { const af = `${PIECE_DIR[a.kind]}/${a.id}/${a.version}.json`; mkdirSync(join(PIECE_DIR[a.kind], a.id), { recursive: true }); writeFileSync(af, JSON.stringify(a.data, null, 2) + "\n"); add.push(af); }
      for (const x of tfiles) { mkdirSync(x.dir, { recursive: true }); writeFileSync(x.file, JSON.stringify(x.t, null, 2) + "\n"); add.push(x.file); }
      git("rm", "-q", join(DIR, file)); git("add", ...add);
      const title = `Library: ${rec.piece.data.name} ${version}${rec.note ? ` (${String(rec.note).replace(/^[^:]*:\s*/, "").replace(/\.$/, "").slice(0, 80)})` : ""}`;
      git("commit", "-q", "-m", title); git("push", "-q", "origin", `HEAD:refs/heads/${branch}`);
      const url = gh("pr", "create", "--base", "main", "--head", branch, "--title", title, "--body", pieceBody(rec));
      try { gh("workflow", "run", "checks.yml", "--ref", branch); } catch (e) { console.log(`::warning::Could not start the checks on ${branch}: ${e.message}`); }
      console.log(`${file}: ${url}`); opened++;
      git("checkout", "-q", "main"); git("reset", "-q", "--hard", "origin/main"); continue; }
    const n = NEW.exec(file), d = DEF.exec(file); if (!n && !d) { console.log(`::error file=${DIR}/${file}::name it <id>@<version>.json or default-<id>.json`); failed++; continue; }
    const id = n ? n[1] : d[1], branch = n ? `template/${id}-${n[2]}` : `template/default-${id}`, target = n ? `library/templates/${id}/${n[2]}.json` : null;
    if (n && (!rec.template || rec.template.id !== `${id}@${n[2]}`)) { console.log(`::error file=${DIR}/${file}::template.id must be ${id}@${n[2]}`); failed++; continue; }
    if (tryGit("ls-remote", "--exit-code", "--heads", "origin", branch) !== null) { console.log(`${file}: its pull request is already open (branch ${branch}).`); continue; }
    if (target && existsSync(target)) { console.log(`::warning file=${DIR}/${file}::${target} is already there; this record can be removed.`); continue; }
    if (!n && !existsSync(join("library/templates", id))) { console.log(`::error file=${DIR}/${file}::there is no template ${id}`); failed++; continue; }
    git("checkout", "-q", "-B", branch, "origin/main");
    const add = [];
    if (target) { mkdirSync(join("library/templates", id), { recursive: true }); writeFileSync(target, JSON.stringify(rec.template, null, 2) + "\n"); add.push(target); }
    if (rec.makeDefault || !n) { const df = "library/templates/default.json"; let cur = {}; try { cur = JSON.parse(readFileSync(df, "utf8")); } catch {}
      writeFileSync(df, JSON.stringify({ ...cur, template: id }, null, 2) + "\n"); add.push(df); }
    git("rm", "-q", join(DIR, file)); git("add", ...add);
    const name = rec.template ? rec.template.name : id, title = n ? `Template: add ${name} (${id}@${n[2]})${rec.makeDefault ? " as the default" : ""}` : `Template: make ${id} the default`;
    git("commit", "-q", "-m", title); git("push", "-q", "origin", `HEAD:refs/heads/${branch}`);
    const url = gh("pr", "create", "--base", "main", "--head", branch, "--title", title, "--body", body(rec, id));
    try { gh("workflow", "run", "checks.yml", "--ref", branch); } catch (e) { console.log(`::warning::Could not start the checks on ${branch}: ${e.message}`); }
    console.log(`${file}: ${url}`); opened++;
    git("checkout", "-q", "main"); git("reset", "-q", "--hard", "origin/main");
  }
  console.log(`template proposals: ${opened} opened, ${failed} with problems, ${files.length} on main`); process.exit(failed ? 1 : 0);
} else if (cmd === "closed") {
  const pm = /^piece\/(construction|standards|typology)-(.+)-(\d+\.\d+\.\d+)$/.exec(arg || "");
  if (pm) { const file = join(DIR, `piece-${pm[1]}-${pm[2]}@${pm[3]}.json`);
    if (existsSync(file)) { rmSync(file); git("add", "-A", DIR); git("commit", "-q", "-m", `Library: ${file} was not merged; its proposal is removed`); git("push", "-q", "origin", "HEAD:main"); console.log(`${file}: removed from main.`); } else console.log(`${file}: no record on main.`);
    tryGit("push", "-q", "origin", "--delete", arg); process.exit(0); }
  const m = /^template\/(?:default-([a-z][a-z0-9-]*)|(.+)-(\d+\.\d+\.\d+))$/.exec(arg || ""); if (!m) { console.log(`${arg}: not a template proposal branch`); process.exit(0); }
  const file = join(DIR, m[1] ? `default-${m[1]}.json` : `${m[2]}@${m[3]}.json`);
  if (existsSync(file)) { rmSync(file); git("add", "-A", DIR); git("commit", "-q", "-m", `Template: ${file} was not merged; its proposal is removed`); git("push", "-q", "origin", "HEAD:main"); console.log(`${file}: removed from main.`); }
  else console.log(`${file}: no record on main.`);
  tryGit("push", "-q", "origin", "--delete", arg);
} else { console.log("usage: template-proposals.mjs open | closed <branch>"); process.exit(2); }
