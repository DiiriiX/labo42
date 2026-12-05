// Envoie les notifications de Labo 42 à chaque téléphone de push/subscriptions.json.
//   MODE=seance : rappel de séance planifié (.github/workflows/rappel.yml ; RAPPEL=1 marche aussi).
//   MODE=defi   : le Défi 42 du jour, à une heure surprise, comme BeReal (.github/workflows/defi.yml).
//   MODE=serie  : rappels de série le soir, comme Duolingo, seulement s'il n'a rien fait (.github/workflows/serie.yml).
//   MODE=verif  : vérifie que le secret SYNC_TOKEN permet de lire la progression et écrit push/etat.json.
//   Sans MODE   : le message de push/outbox.json (actus de la veille, bilan du mentor), envoyé dès que ce fichier change.
// La progression est lue dans le dépôt privé DiiriiX/labo42-sync avec le secret SYNC_TOKEN (facultatif).
// Ce dépôt est public : les journaux d'exécution le sont aussi. Rien de personnel n'est écrit dans la console.
const fs = require("fs");
const MODE = process.env.MODE || (process.env.RAPPEL === "1" ? "seance" : "outbox");
const forcer = process.env.FORCER === "1";
const TOKEN = process.env.SYNC_TOKEN || "";

// ---------- l'heure à Paris (GitHub lance parfois les tâches planifiées avec du retard) ----------
const parisNow = () => {
  const now = new Date();
  const pp = new Intl.DateTimeFormat("en-GB", {timeZone: "Europe/Paris", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit"}).formatToParts(now);
  const get = t => pp.find(x => x.type === t).value;
  const heure = +get("hour"), minute = +get("minute");
  return {now, heure, minute, sec: +get("second"), min: heure * 60 + minute, jour: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")),
    date: get("year") + "-" + get("month") + "-" + get("day"), decalage: (heure - now.getUTCHours() + 24) % 24};
};
const P = parisNow();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const attendre = async (cible) => { // cible : minutes depuis minuit, heure de Paris
  const p = parisNow(), ms = ((cible - p.min) * 60 - p.sec) * 1000;
  if (ms > 0) { console.log("Attente de l'heure prévue : " + Math.round(ms / 60000) + " min."); await sleep(ms); }
};
// Créneau planifié qui a lancé le job : « M H » (UTC) converti en minutes, heure de Paris.
const creneau = () => {
  const s = String(process.env.SCHEDULE || "").trim().split(/\s+/);
  if (s.length < 2) return null;
  return ((+s[1] + P.decalage) % 24) * 60 + (+s[0]);
};
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
const pick = (arr, key) => arr[hash(key) % arr.length];

// ---------- Défi 42 : même calcul que dans l'appli (index.html, defiMinute) ----------
function defiMinute(date, jour) {
  const we = jour === 0 || jour === 6;
  return (we ? 600 : 1020) + hash("defi42-" + date) % ((we ? 600 : 210) + 1); // samedi et dimanche 10 h-20 h, semaine 17 h-20 h 30
}

// ---------- progression (dépôt privé) ----------
async function lireProgression() {
  if (!TOKEN) return null;
  try {
    const r = await fetch("https://api.github.com/repos/DiiriiX/labo42-sync/contents/parcours.json", {headers: {Authorization: "Bearer " + TOKEN, Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "labo42-push"}});
    if (!r.ok) { console.log("Progression illisible (HTTP " + r.status + ") : vérifie le secret SYNC_TOKEN."); return null; }
    const p = await r.json();
    return (p && p.data) || null;
  } catch (e) { console.log("Progression illisible : " + e.message); return null; }
}
const addJ = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
function analyser(data, today) {
  const st = data.state || {}, J = data.journal || {};
  const actifs = new Set();
  for (const k in J) for (const e of ((J[k] && J[k].entries) || [])) if (e && e.d) actifs.add(e.d);
  for (const d of (Array.isArray(st.old) ? st.old : [])) actifs.add(d);
  for (const d in (st.act || {})) actifs.add(d);
  for (const d in (st.defi || {})) actifs.add(d);
  const gel = st.gel || {}, gele = new Set(Array.isArray(gel.used) ? gel.used : []);
  let stock = Math.max(0, Math.min(2, Number(gel.n) || 0));
  const actifAuj = actifs.has(today);
  // Série jusqu'à hier (ou aujourd'hui) : un jour gelé ne compte pas mais ne casse rien ; un gel encore en stock peut couvrir un trou.
  let serie = 0, d = actifAuj ? today : addJ(today, -1), virt = stock, garde = 0;
  while (garde++ < 4000) {
    if (actifs.has(d)) serie++;
    else if (gele.has(d)) {}
    else if (virt > 0 && serie > 0) virt--;
    else if (virt > 0 && serie === 0 && actifs.has(addJ(d, -1))) virt--;
    else break;
    d = addJ(d, -1);
  }
  const passes = [...actifs].filter(x => x < today).sort();
  const dernier = passes.length ? passes[passes.length - 1] : null;
  const depuis = dernier ? Math.round((new Date(today + "T12:00:00Z") - new Date(dernier + "T12:00:00Z")) / 86400000) : null;
  const srs = st.srs || {};
  const fiches = Object.keys(srs).filter(k => Array.isArray(srs[k]) && String(srs[k][1]) <= today).length;
  const pref = Object.assign({defi: true, serie: true, seance: true}, (st.settings && st.settings.notif) || {});
  return {actifAuj, serie, stock, depuis, fiches, pref};
}
const pl = (n, s, p) => n + " " + (n > 1 ? (p || s + "s") : s);

// ---------- les séances (semaine de cours, dimanche = 0) ----------
const SEANCES = [
  {h: 17, title: "Labo 42 · Python et bilan", body: "1 h de Python, puis ton bilan de la semaine : ton mentor le lit ce soir."},
  {h: 18, title: "Labo 42 · Séance de C", body: "45 min d'exercices de C (France-IOI ou CS50). Lance le chrono."},
  {h: 18, title: "Labo 42 · Terminal et Git", body: "45 min : Bandit et Git. Lance le chrono."},
  {h: 18, title: "Labo 42 · Séance projet", body: "1 h 30 sur ton projet en cours. Lance le chrono."},
  {h: 18, title: "Labo 42 · Séance de C", body: "45 min d'exercices de C. Lance le chrono."},
  null,
  {h: 17, title: "Labo 42 · Séance du samedi", body: "3 h : 2 h de projet, puis 1 h de CS50. Lance le chrono."}
];

async function preparer() {
  if (MODE === "outbox") return JSON.parse(fs.readFileSync("push/outbox.json", "utf8"));

  if (MODE === "verif") {
    const data = await lireProgression();
    const etat = {rappels_intelligents: !!data, verifie: P.date};
    let avant = {};
    try { avant = JSON.parse(fs.readFileSync("push/etat.json", "utf8")); } catch (e) {}
    if (avant.rappels_intelligents !== etat.rappels_intelligents) { fs.writeFileSync("push/etat.json", JSON.stringify(etat, null, 2) + "\n"); console.log("État mis à jour : rappels intelligents " + (data ? "actifs" : "inactifs") + "."); }
    else console.log("État inchangé : rappels intelligents " + (data ? "actifs" : "inactifs") + ".");
    if (data && !avant.rappels_intelligents) return {id: "etat-" + P.date, title: "[^‿^] Rappels intelligents activés", body: "Labo 42 sait maintenant quand tu as déjà travaillé : il ne te dérangera que si ta série est en danger.", url: "./#accueil"};
    return null;
  }

  if (MODE === "seance") {
    const s = SEANCES[P.jour];
    if (!s) { console.log("Jour de repos : pas de rappel."); return null; }
    // Deux horaires planifiés par séance (heure d'hiver et heure d'été), environ 1 h 40 avant : on garde le bon, puis on attend l'heure exacte.
    const c = creneau();
    if (c != null && !forcer && c !== (s.h - 2) * 60 + 23) { console.log("Ce créneau correspond à l'autre heure (été ou hiver) : pas de rappel."); return null; }
    const cible = s.h * 60;
    if (!forcer && P.min > cible + 180) { console.log("Le rappel arrive trop tard : pas de rappel."); return null; }
    if (!forcer) await attendre(cible);
    const data = await lireProgression();
    if (data) {
      const a = analyser(data, P.date);
      if (!a.pref.seance && !forcer) { console.log("Rappel de séance désactivé dans l'appli."); return null; }
      if (a.actifAuj && !forcer) { console.log("Déjà travaillé aujourd'hui : pas de rappel."); return null; }
      return {id: "seance-" + P.date, title: pick(["[•‿•] C'est l'heure de ta séance", "[•‿•] Prêt ? Ta séance commence", "[•‿•] Ton créneau de séance est là"], P.date), body: s.body + (a.serie ? " Série en cours : " + pl(a.serie, "jour") + "." : ""), url: "./#accueil"};
    }
    return {id: "seance-" + P.date, title: s.title, body: s.body, url: "./#accueil"};
  }

  if (MODE === "defi") {
    // Quatre créneaux de départ, chacun couvre une partie de la fenêtre (un job GitHub dure 6 h au plus).
    const SLOTS = {[8 * 60 + 23]: [600, 800, true], [11 * 60 + 43]: [800, 1000, true], [15 * 60 + 3]: [1000, 1201, true], [15 * 60 + 23]: [1020, 1231, false]};
    const we = P.jour === 0 || P.jour === 6, cible = defiMinute(P.date, P.jour);
    if (!forcer) {
      const c = creneau(), sl = SLOTS[c];
      if (c == null || !sl || sl[2] !== we) { console.log("Ce créneau correspond à l'autre heure (été ou hiver) ou à un autre jour : pas de défi."); return null; }
      if (cible < sl[0] || cible >= sl[1]) { console.log("Le défi du jour tombe dans un autre créneau."); return null; }
      if (P.min > cible + 90) { console.log("Le défi arrive trop tard : pas de défi aujourd'hui."); return null; }
      await attendre(cible);
    }
    const data = await lireProgression();
    if (data) { const a = analyser(data, P.date); if (!a.pref.defi && !forcer) { console.log("Défi 42 désactivé dans l'appli."); return null; } }
    const t = Date.now();
    fs.writeFileSync("push/defi.json", JSON.stringify({date: P.date, t}) + "\n");
    return {id: "defi-" + P.date, title: "⚡ Défi 42 ⚡", body: pick(["2 minutes pour répondre. Pas une de plus.", "Une question, 2 minutes. Montre ce que tu sais.", "C'est maintenant ! 2 minutes pour relever le défi du jour.", "Le défi du jour vient de tomber : 2 minutes chrono."], P.date), url: "./#defi?t=" + t};
  }

  if (MODE === "serie") {
    // 19 h 30 : rappel doux ; 22 h : dernière chance. Seulement s'il n'a rien fait aujourd'hui.
    const SLOTS = {[18 * 60 + 7]: ["doux", 19 * 60 + 30], [20 * 60 + 37]: ["dernier", 22 * 60]};
    let sl = forcer ? [process.env.SLOT === "dernier" ? "dernier" : "doux", 0] : SLOTS[creneau()];
    if (!sl) { console.log("Ce créneau correspond à l'autre heure (été ou hiver) : rien à envoyer."); return null; }
    if (!TOKEN) { console.log("Le secret SYNC_TOKEN manque : les rappels de série ont besoin de lire la progression."); return null; }
    if (!forcer) { if (P.min > sl[1] + 60) { console.log("Trop tard pour ce rappel."); return null; } await attendre(sl[1]); }
    const data = await lireProgression();
    if (!data) return null;
    const a = analyser(data, P.date), k = P.date + sl[0];
    if (!a.pref.serie && !forcer) { console.log("Rappels de série désactivés dans l'appli."); return null; }
    if (a.actifAuj && !forcer) { console.log("Déjà actif aujourd'hui : pas de rappel."); return null; }
    const n = a.serie, id = "serie-" + P.date + "-" + sl[0], url = "./#accueil";
    if (sl[0] === "dernier") {
      if (!n) { console.log("Pas de série à sauver : pas de dernier rappel."); return null; }
      if (a.stock > 0) return {id, url, title: "[°o°] Ta série de " + pl(n, "jour") + " est en danger", body: "Plus que 2 h avant minuit. Sinon, un gel de série la protègera cette nuit (il t'en reste " + a.stock + ")."};
      return {id, url, title: pick(["[°o°] Plus que 2 h pour sauver ta série !", "[°o°] Ta série de " + pl(n, "jour") + " s'arrête à minuit"], k),
        body: pick([pl(n, "jour") + " d'affilée… Le Défi 42 ou 5 minutes de fiches suffisent pour la garder.", "Ce serait dommage de tout perdre pour 10 minutes. Ouvre Labo 42 et fais une seule chose."], k)};
    }
    if (n > 0) return {id, url, title: pick(["[•_•] Ta série de " + pl(n, "jour") + " t'attend", "[•_•] " + pl(n, "jour") + " d'affilée… et aujourd'hui ?", "[•_•] Ta série compte sur toi"], k),
      body: a.fiches > 0 && hash(k) % 2 ? pl(a.fiches, "fiche") + " à revoir : 5 minutes suffisent pour garder ta série." : pick(["Une séance, même 20 minutes, et elle continue. Le Défi 42 et tes fiches comptent aussi.", "Lance le chrono, coche une étape ou relève le Défi 42 : c'est tout ce qu'il faut."], k)};
    if (a.depuis == null) return {id, url, title: "[•‿•] Prêt pour ta première séance ?", body: "Lance le chrono dans Labo 42 : ta série commence aujourd'hui."};
    if (a.depuis <= 2) return {id, url, title: "[•︵•] Ta série s'est arrêtée", body: "Pas grave : une séance aujourd'hui et c'est reparti pour un jour."};
    if (a.depuis <= 6) return {id, url, title: "[•︵•] Ça fait " + a.depuis + " jours…", body: "La Piscine, c'est quatre semaines à fond. 15 minutes aujourd'hui pour reprendre le rythme ?"};
    if (a.depuis % 3) { console.log("Longue pause : rappel espacé, pas aujourd'hui."); return null; }
    return {id, url, title: "[-_-] Ces rappels n'ont pas l'air de marcher", body: "Je me fais discret. Ta progression t'attend dans Labo 42, quand tu veux."};
  }
  console.log("Mode inconnu : " + MODE);
  return null;
}

(async () => {
  const msg = await preparer();
  if (!msg) return;
  if (MODE !== "verif" && MODE !== "outbox" && !forcer && (P.min < 7 * 60 || P.min >= 23 * 60)) { console.log("Il fait nuit à Paris : pas de notification."); return; }
  if (MODE === "outbox" && !forcer) { const p = parisNow(); if (p.min < 7 * 60 || p.min >= 23 * 60) { console.log("Il fait nuit à Paris : pas de notification."); return; } }
  // Pause : quand push/pause.json est actif, seuls les types listés dans « garder » partent.
  let pause = null;
  try { pause = JSON.parse(fs.readFileSync("push/pause.json", "utf8")); } catch (e) {}
  const id = String(msg.id || ""), type = id.split("-")[0] === "etat" ? "autre" : ["seance", "mentor", "defi", "serie"].find(t => id.startsWith(t + "-")) || (String(msg.url || "").includes("#veille") ? "veille" : "autre");
  if (pause && pause.actif && !(pause.garder || []).includes(type)) { console.log("Notifications en pause (push/pause.json) : « " + type + " » n'est pas envoyé."); return; }
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!priv) { console.log("Le secret VAPID_PRIVATE_KEY manque : rien n'est envoyé."); return; }
  const subs = JSON.parse(fs.readFileSync("push/subscriptions.json", "utf8"));
  if (!Array.isArray(subs) || !subs.length) { console.log("Aucun téléphone abonné."); return; }
  const webpush = require("web-push");
  webpush.setVapidDetails("https://diiriix.github.io/labo42/", fs.readFileSync("push/vapid-public.txt", "utf8").trim(), priv);
  for (const s of subs) {
    try { await webpush.sendNotification(s, JSON.stringify(msg), {TTL: MODE === "defi" ? 3600 : 86400, urgency: "high"}); console.log("Notification envoyée (" + type + ")."); }
    catch (e) { console.log("Échec :", e.statusCode, e.body); }
  }
})();
