// LABO42_WIDGET · module du widget Labo 42 pour Scriptable (iPhone).
// Ce fichier est téléchargé par le petit script « Labo 42 » que tu as collé dans Scriptable :
// il se met à jour tout seul quand l'appli évolue. Rien à modifier ici.
const PLAN = {"cours": [["2 h", "1 h de Python, 30 min de lecture de code, 30 min de bilan"], ["45 min", "Exercices de C (France-IOI ou CS50)"], ["45 min", "Terminal et Git (Bandit)"], ["1 h 30", "Projet en cours"], ["45 min", "Exercices de C"], ["Repos", "Seulement 10 min de fiches (Apprendre › Réviser)"], ["3 h", "2 h de projet, 1 h de cours CS50"]], "vacances": [["30 min", "Bilan de la semaine"], ["4 h", "2 h de notion et d’exercices, 2 h de projet"], ["4 h", "2 h de notion et d’exercices, 2 h de projet"], ["4 h", "2 h de notion et d’exercices, 2 h de projet"], ["4 h", "2 h de notion et d’exercices, 2 h de projet"], ["4 h", "2 h de notion et d’exercices, 2 h de projet"], ["2 h", "Python ou exploration d’un domaine"]]};
const EXOS = [["ex1", "ft_print_alphabet"], ["ex11", "ft_print_reverse_alphabet"], ["ex2", "ft_print_numbers"], ["ex3", "ft_is_negative"], ["ex12", "ft_print_comb"], ["ex4", "ft_swap"], ["ex13", "ft_div_mod"], ["ex5", "ft_strlen"], ["ex6", "ft_putstr"], ["ex7", "ft_rev_int_tab"], ["ex19", "ft_sort_int_tab"], ["ex17", "ft_strcpy"], ["ex18", "ft_strncpy"], ["ex14", "ft_str_is_alpha"], ["ex15", "ft_str_is_numeric"], ["ex16", "ft_strupcase"], ["ex20", "ft_strcapitalize"], ["ex8", "ft_strcmp"], ["ex21", "ft_strcat"], ["ex22", "ft_strstr"], ["ex9", "ft_putnbr"], ["ex10", "ft_atoi"], ["ex27", "ft_putnbr_base"], ["ex23", "ft_iterative_factorial"], ["ex24", "ft_recursive_power"], ["ex25", "ft_fibonacci"], ["ex26", "ft_is_prime"], ["ex28", "ft_strdup"], ["ex29", "ft_range"], ["ex30", "ft_split"]];
const DATES = [["2027-01-23", "Fin de la qualification Prologin", "Questionnaire en ligne"]];
const KEY = "labo42.widget";
const C = {bg: "#0b0e0c", card: "#111712", ink: "#d6e2d8", mute: "#84998c", line: "#233128", acc: "#4ade80", y: "#e5c07b", r: "#f07178"};
const LV = ["#151c17", "#0e4429", "#006d32", "#26a641", "#39d353"];
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const col = h => new Color(h);
const mono = (s, b) => b ? Font.boldMonospacedSystemFont(s) : Font.regularMonospacedSystemFont(s);
const pad = n => String(n).padStart(2, "0");
const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return addDays(x, -((x.getDay() + 6) % 7)); };
const hm = m => { m = Math.round(m || 0); const h = Math.floor(m / 60), r = m % 60; return h ? h + " h" + (r ? " " + pad(r) : "") : r + " min"; };
const hashS = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
const defiMinute = (date, jour) => { const we = jour === 0 || jour === 6; return (we ? 600 : 1020) + hashS("defi42-" + date) % ((we ? 600 : 210) + 1); };
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), "labo42-widget-cache.json");

function parseCode(raw) {
  raw = String(raw || "").trim();
  if (raw.indexOf("L42SYNC-") !== 0) return null;
  try {
    const o = JSON.parse(Data.fromBase64String(raw.slice(8).replace(/\s/g, "")).toRawString());
    if (o && o.r && o.k) return {repo: String(o.r), token: String(o.k)};
  } catch (e) {}
  return null;
}
function getCfg() { try { return Keychain.contains(KEY) ? JSON.parse(Keychain.get(KEY)) : null; } catch (e) { return null; } }

async function askCode(again) {
  let clip = "";
  try { clip = Pasteboard.paste() || ""; } catch (e) {}
  const a = new Alert();
  a.title = again ? "Code refusé" : "Relier le widget à Labo 42";
  a.message = (again ? "Ce code n'est pas valable. " : "") + "Dans Labo 42 : Réglages › Widget › « Copier mon code », puis colle-le ici.";
  a.addTextField("L42SYNC-…", clip.indexOf("L42SYNC-") === 0 ? clip.trim() : "");
  a.addAction("Relier");
  a.addCancelAction("Annuler");
  if (await a.present() === -1) return null;
  const cfg = parseCode(a.textFieldValue(0));
  if (!cfg) return askCode(true);
  Keychain.set(KEY, JSON.stringify(cfg));
  return cfg;
}

async function ghFile(cfg, name) {
  const r = new Request("https://api.github.com/repos/" + cfg.repo + "/contents/" + name);
  r.headers = {Authorization: "Bearer " + cfg.token, Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28"};
  r.timeoutInterval = 15;
  const txt = await r.loadString();
  const st = r.response && r.response.statusCode;
  if (st === 404) return null;
  if (st === 401 || st === 403) throw new Error("auth");
  if (st !== 200) throw new Error("http " + st);
  return JSON.parse(txt);
}

async function load(cfg) {
  let data = null, err = "";
  try {
    const p = await ghFile(cfg, "parcours.json");
    let mentor = [];
    try { mentor = (await ghFile(cfg, "mentor.json")) || []; } catch (e) {}
    let actu = null;
    try {
      const r = new Request("https://diiriix.github.io/labo42/actus.json?t=" + Date.now());
      r.timeoutInterval = 10;
      const a = await r.loadJSON();
      if (Array.isArray(a) && a.length) actu = a.slice().sort((x, y) => (y.importance || 0) - (x.importance || 0) || String(y.ts || y.date).localeCompare(String(x.ts || x.date)))[0];
    } catch (e) {}
    data = {p: p || {}, mentor: Array.isArray(mentor) ? mentor : [], actu, at: Date.now()};
    fm.writeString(cachePath, JSON.stringify(data));
  } catch (e) {
    err = String(e.message || e) === "auth" ? "auth" : "offline";
    if (fm.fileExists(cachePath)) { try { data = JSON.parse(fm.readString(cachePath)); } catch (x) {} }
  }
  return {data, err};
}

function compute(d) {
  const st = (d.p.data && d.p.data.state) || {}, J = (d.p.data && d.p.data.journal) || {};
  const E = [];
  for (const k in J) for (const e of ((J[k] && J[k].entries) || [])) if (e && e.d) E.push(e);
  const S = E.filter(e => e.kind !== "bilan");
  const t = new Date(), today = ymd(t), m0 = monday(t), a = ymd(m0), b = ymd(addDays(m0, 6));
  const minDay = new Map();
  for (const e of S) minDay.set(e.d, (minDay.get(e.d) || 0) + (Number(e.min) || 0));
  const days = new Set(E.map(e => e.d).concat(Array.isArray(st.old) ? st.old : []));
  for (const k in (st.act || {})) days.add(k);
  for (const k in (st.defi || {})) days.add(k);
  const gelUsed = new Set((st.gel && Array.isArray(st.gel.used)) ? st.gel.used : []), gelN = Math.max(0, Number(st.gel && st.gel.n) || 0);
  let streak = 0, cur = new Date(t), guard = 0;
  if (!days.has(today)) cur = addDays(cur, -1);
  while (guard++ < 4000) { const k = ymd(cur); if (days.has(k)) streak++; else if (!gelUsed.has(k)) break; cur = addDays(cur, -1); }
  const nowMin = t.getHours() * 60 + t.getMinutes(), defiOut = nowMin >= defiMinute(today, t.getDay()), defiDone = !!(st.defi || {})[today];
  const week = S.filter(e => e.d >= a && e.d <= b).reduce((s, e) => s + (Number(e.min) || 0), 0);
  const set = st.settings || {}, goal = Math.max(1, Number(set.goal) || 10) * 60, mode = set.mode === "vacances" ? "vacances" : "cours";
  const srs = st.srs || {}, checks = st.checks || {};
  const due = Object.keys(srs).filter(k => Array.isArray(srs[k]) && String(srs[k][1]) <= today).length;
  const ex = EXOS.find(x => !checks[x[0]]);
  const plan = PLAN[mode][t.getDay()];
  const next = DATES.find(x => x[0] >= today);
  const m = d.mentor[0];
  const mentorNew = m && m.date && (t - new Date(m.date + "T12:00:00")) < 3 * 86400000;
  const lvl = ds => { if (!days.has(ds)) return 0; const n = minDay.get(ds) || 0; return n >= 120 ? 4 : n >= 60 ? 3 : n >= 30 ? 2 : 1; };
  return {streak, week, goal, due, ex, plan, next, mentor: mentorNew ? m : null, actu: d.actu, lvl, today, workedToday: days.has(today), at: d.at, gelN, defiOut, defiDone, hour: t.getHours()};
}

function bar(w, h, pct) {
  const dc = new DrawContext();
  dc.size = new Size(w, h); dc.opaque = false; dc.respectScreenScale = true;
  const p1 = new Path(); p1.addRoundedRect(new Rect(0, 0, w, h), h / 2, h / 2);
  dc.addPath(p1); dc.setFillColor(col(C.line)); dc.fillPath();
  const fw = Math.max(pct > 0 ? h : 0, Math.min(1, pct) * w);
  if (fw > 0) { const p2 = new Path(); p2.addRoundedRect(new Rect(0, 0, fw, h), h / 2, h / 2); dc.addPath(p2); dc.setFillColor(col(pct >= 1 ? C.acc : "#2f9e5c")); dc.fillPath(); }
  return dc.getImage();
}

function heat(x, weeks, cell, gap) {
  const dc = new DrawContext();
  const w = weeks * (cell + gap) - gap, h = 7 * (cell + gap) - gap;
  dc.size = new Size(w, h); dc.opaque = false; dc.respectScreenScale = true;
  const start = addDays(monday(new Date()), -(weeks - 1) * 7);
  for (let i = 0; i < weeks; i++) for (let k = 0; k < 7; k++) {
    const d = addDays(start, i * 7 + k), ds = ymd(d);
    if (ds > x.today) continue;
    const p = new Path(); p.addRoundedRect(new Rect(i * (cell + gap), k * (cell + gap), cell, cell), 2, 2);
    dc.addPath(p); dc.setFillColor(col(LV[x.lvl(ds)])); dc.fillPath();
    if (ds === x.today) { const q = new Path(); q.addRoundedRect(new Rect(i * (cell + gap), k * (cell + gap), cell, cell), 2, 2); dc.addPath(q); dc.setStrokeColor(col(C.y)); dc.setLineWidth(1.5); dc.strokePath(); }
  }
  return dc.getImage();
}

function txt(st, s, size, color, bold, lines) {
  const t = st.addText(s);
  t.font = mono(size, bold); t.textColor = col(color || C.ink);
  if (lines) t.lineLimit = lines;
  t.minimumScaleFactor = 0.7;
  return t;
}

function left(st, x, small) {
  const v = st.addStack(); v.layoutVertically();
  txt(v, "~/labo42", 11, C.mute, true);
  v.addSpacer(small ? 6 : 8);
  const row = v.addStack(); row.layoutHorizontally(); row.bottomAlignContent();
  txt(row, String(x.streak), small ? 34 : 38, x.streak ? C.acc : C.mute, true);
  row.addSpacer(4);
  txt(row, x.streak > 1 ? "jours" : "jour", 12, C.mute);
  const ms = x.workedToday ? ["série validée [^‿^]", C.acc] : !x.streak ? ["lance ta série", C.mute] : x.hour >= 21 ? ["série en danger [°o°]", C.r] : x.hour >= 18 ? ["fais une chose ce soir", C.y] : ["d'affilée · à toi de jouer", C.mute];
  txt(v, ms[0] + (x.gelN ? "  ❄" + x.gelN : ""), 10, ms[1], false, 1);
  v.addSpacer(small ? 8 : 10);
  const img = v.addImage(bar(small ? 124 : 132, 6, x.week / x.goal)); img.imageSize = new Size(small ? 124 : 132, 6);
  v.addSpacer(4);
  txt(v, hm(x.week) + " / " + hm(x.goal), 11, C.ink, false, 1);
  return v;
}

function weekDots(x) {
  const dc = new DrawContext(), n = 7, cw = 18, gap = 4;
  dc.size = new Size(n * (cw + gap) - gap, 30); dc.opaque = false; dc.respectScreenScale = true;
  const m0 = monday(new Date()), L = ["L", "M", "M", "J", "V", "S", "D"];
  dc.setFont(mono(9, true)); dc.setTextAlignedCenter();
  for (let i = 0; i < n; i++) {
    const ds = ymd(addDays(m0, i)), xx = i * (cw + gap);
    dc.setTextColor(col(ds === x.today ? C.y : C.mute));
    dc.drawTextInRect(L[i], new Rect(xx, 0, cw, 12));
    const p = new Path(); p.addRoundedRect(new Rect(xx + 2, 14, cw - 4, cw - 4), 3, 3);
    dc.addPath(p); dc.setFillColor(col(ds > x.today ? "#0f1511" : LV[x.lvl(ds)])); dc.fillPath();
  }
  return dc.getImage();
}

function right(st, x, large) {
  const v = st.addStack(); v.layoutVertically();
  txt(v, "aujourd'hui", 10, C.mute);
  txt(v, x.plan[0] + " · " + x.plan[1], 12, C.ink, true, large ? 3 : 2);
  v.addSpacer(6);
  const r1 = v.addStack(); r1.layoutHorizontally();
  txt(r1, "fiches ", 11, C.mute); txt(r1, x.due ? String(x.due) + " à revoir" : "à jour", 11, x.due ? C.y : C.acc, true, 1);
  const r0 = v.addStack(); r0.layoutHorizontally();
  txt(r0, "défi   ", 11, C.mute); txt(r0, x.defiDone ? "relevé" : x.defiOut ? "⚡ à relever !" : "heure surprise", 11, x.defiDone ? C.acc : x.defiOut ? C.y : C.ink, true, 1);
  const r2 = v.addStack(); r2.layoutHorizontally();
  txt(r2, "exo    ", 11, C.mute); txt(r2, x.ex ? x.ex[0] + " " + x.ex[1] : "tous réussis", 11, C.ink, true, 1);
  v.addSpacer(6);
  const img = v.addImage(weekDots(x)); img.imageSize = new Size(150, 30);
  return v;
}

function build(x, err, family) {
  const w = new ListWidget();
  w.backgroundColor = col(C.bg);
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  if (family === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    const v = w.addStack(); v.layoutVertically(); v.centerAlignContent();
    const a = v.addText(String(x.streak)); a.font = Font.boldSystemFont(20); a.centerAlignText();
    const b = v.addText("jours"); b.font = Font.systemFont(9); b.centerAlignText();
    return w;
  }
  if (family === "accessoryInline") { w.addText("Labo 42 · " + x.streak + " j" + (x.defiOut && !x.defiDone ? " · ⚡ défi" : " · " + x.due + " fiche" + (x.due > 1 ? "s" : ""))); return w; }
  if (family === "accessoryRectangular") {
    const t1 = w.addText("Labo 42 · " + x.streak + " j d'affilée"); t1.font = Font.boldSystemFont(13);
    const t2 = w.addText(hm(x.week) + " / " + hm(x.goal) + " cette semaine"); t2.font = Font.systemFont(12);
    const t3 = w.addText(x.defiOut && !x.defiDone ? "⚡ Défi 42 à relever" : (x.due ? x.due + " fiches · " : "") + (x.ex ? x.ex[0] : "exos finis")); t3.font = Font.systemFont(12);
    return w;
  }
  w.setPadding(14, 14, 12, 14);
  if (family === "small") {
    left(w, x, true);
    w.addSpacer(4);
    if (x.defiOut && !x.defiDone) txt(w, "⚡ défi à relever", 11, C.y, true, 1);
    else txt(w, (x.due ? x.due + " fiches · " : "") + (x.ex ? x.ex[0] : "exos finis"), 11, x.due ? C.y : C.ink, false, 1);
  } else {
    const top = w.addStack(); top.layoutHorizontally(); top.topAlignContent();
    left(top, x, false); top.addSpacer(14); right(top, x, family !== "medium");
    if (family !== "medium") {
      w.addSpacer(12);
      txt(w, "activité --18-semaines", 10, C.mute);
      w.addSpacer(4);
      const im = w.addImage(heat(x, 18, 12, 3)); im.imageSize = new Size(18 * 15 - 3, 7 * 15 - 3);
      w.addSpacer(10);
      if (x.next) {
        const dd = Math.round((new Date(x.next[0] + "T12:00:00") - new Date(x.today + "T12:00:00")) / 86400000);
        txt(w, "J-" + dd + " · " + x.next[1], 11, C.y, true, 1);
      }
      if (x.mentor) txt(w, "Nouveau bilan du mentor : " + (x.mentor.titre || ""), 11, "#8ab4ff", false, 2);
      else if (x.actu) txt(w, "veille · " + (x.actu.titre || ""), 11, C.ink, false, 2);
    }
  }
  w.addSpacer();
  if (err) {
    const d = new Date(x.at || Date.now());
    txt(w, err === "auth" ? "code refusé : relance le script" : "hors ligne · " + pad(d.getHours()) + ":" + pad(d.getMinutes()), 9, err === "auth" ? C.r : C.mute, false, 1);
  }
  return w;
}

function message(lines, family) {
  const w = new ListWidget();
  w.backgroundColor = col(C.bg); w.setPadding(14, 14, 14, 14);
  if (String(family || "").indexOf("accessory") === 0) { w.addText(lines[1] || lines[0]); return w; }
  txt(w, "~/labo42", 11, C.mute, true); w.addSpacer(8);
  for (const l of lines) txt(w, l, 12, C.ink, false, 4);
  return w;
}

module.exports = async function main() {
  const family = config.widgetFamily || "medium";
  let cfg = getCfg();
  if (!cfg && config.runsInWidget) {
    Script.setWidget(message(["Pas encore relié.", "Ouvre Scriptable et lance le script « Labo 42 » pour coller ton code."], family));
    return Script.complete();
  }
  if (!cfg) { cfg = await askCode(false); if (!cfg) return Script.complete(); }
  const {data, err} = await load(cfg);
  if (!data) {
    const w = message(err === "auth" ? ["Code refusé.", "Copie à nouveau ton code dans Labo 42 (Réglages › Widget) et relance le script."] : ["Pas de connexion.", "Le widget se mettra à jour tout seul dès que possible."], family);
    if (config.runsInWidget) { Script.setWidget(w); return Script.complete(); }
    if (err === "auth") { Keychain.remove(KEY); const c2 = await askCode(true); if (c2) return main(); }
    await w.presentMedium(); return Script.complete();
  }
  const x = compute(data);
  if (config.runsInWidget) { Script.setWidget(build(x, err, family)); return Script.complete(); }
  const a = new Alert();
  a.title = "Labo 42";
  a.message = "Widget relié" + (err ? " (hors ligne)" : "") + ". Pour l'ajouter : appui long sur l'écran d'accueil › + › Scriptable, puis choisis le script « Labo 42 ».";
  a.addAction("Ouvrir Labo 42");
  a.addAction("Aperçu petit");
  a.addAction("Aperçu moyen");
  a.addAction("Aperçu grand");
  a.addDestructiveAction("Changer de code");
  a.addCancelAction("Fermer");
  const i = await a.present();
  if (i === 0) Safari.open("https://diiriix.github.io/labo42/#accueil");
  else if (i === 1) await build(x, err, "small").presentSmall();
  else if (i === 2) await build(x, err, "medium").presentMedium();
  else if (i === 3) await build(x, err, "large").presentLarge();
  else if (i === 4) { Keychain.remove(KEY); const c2 = await askCode(false); if (c2) return main(); }
  Script.complete();
};
