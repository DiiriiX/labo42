// Envoie une notification à chaque téléphone de push/subscriptions.json.
// RAPPEL=1 : rappel de séance planifié (.github/workflows/rappel.yml).
// Sinon : le message de push/outbox.json (actus de la veille, bilan du mentor), envoyé dès que ce fichier change.
const fs = require("fs");
const webpush = require("web-push");
const priv = process.env.VAPID_PRIVATE_KEY;
if (!priv) { console.log("Le secret VAPID_PRIVATE_KEY manque : rien n'est envoyé."); process.exit(0); }
const pub = fs.readFileSync("push/vapid-public.txt", "utf8").trim();
webpush.setVapidDetails("https://diiriix.github.io/labo42/", pub, priv);
const subs = JSON.parse(fs.readFileSync("push/subscriptions.json", "utf8"));
const forcer = process.env.FORCER === "1";

// L'heure à Paris (GitHub lance parfois les tâches planifiées avec du retard).
const now = new Date();
const part = (opts) => new Intl.DateTimeFormat("en-GB", Object.assign({timeZone: "Europe/Paris"}, opts)).formatToParts(now);
const pp = part({hour: "numeric", minute: "numeric", hourCycle: "h23", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit"});
const get = t => pp.find(x => x.type === t).value;
const heure = +get("hour"), minute = +get("minute"), jourSem = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
const date = get("year") + "-" + get("month") + "-" + get("day");
const decalage = (heure - now.getUTCHours() + 24) % 24; // 1 en hiver, 2 en été
const minutesParis = heure * 60 + minute;
if (!forcer && (minutesParis < 7 * 60 || minutesParis >= 23 * 60)) { console.log("Il fait nuit à Paris (" + heure + " h) : pas de notification."); process.exit(0); }

// Le planning de séances (semaine de cours) : dimanche = 0.
const SEANCES = [
  {h: 17, title: "Labo 42 · Python et bilan", body: "1 h de Python, puis ton bilan de la semaine : ton mentor le lit ce soir."},
  {h: 18, title: "Labo 42 · Séance de C", body: "45 min d'exercices de C (France-IOI ou CS50). Lance le chrono."},
  {h: 18, title: "Labo 42 · Terminal et Git", body: "45 min : Bandit et Git. Lance le chrono."},
  {h: 18, title: "Labo 42 · Séance projet", body: "1 h 30 sur ton projet en cours. Lance le chrono."},
  {h: 18, title: "Labo 42 · Séance de C", body: "45 min d'exercices de C. Lance le chrono."},
  null,
  {h: 17, title: "Labo 42 · Séance du samedi", body: "3 h : 2 h de projet, puis 1 h de CS50. Lance le chrono."}
];

let msg, attente = 0;
if (process.env.RAPPEL === "1") {
  const s = SEANCES[jourSem];
  if (!s) { console.log("Jour de repos : pas de rappel."); process.exit(0); }
  // Deux horaires planifiés par jour (heure d'hiver et heure d'été), environ 1 h 40 avant la séance : on garde le bon,
  // puis le job attend l'heure exacte, car GitHub lance souvent les tâches planifiées en retard.
  const sched = String(process.env.SCHEDULE || "").trim();
  if (sched && !forcer) {
    const h = +sched.split(/\s+/)[1];
    if (h !== s.h - 2 - decalage) { console.log("Ce créneau correspond à l'autre heure (été ou hiver) : pas de rappel."); process.exit(0); }
  }
  const cible = s.h * 60;
  if (!forcer && minutesParis > cible + 180) { console.log("Le rappel arrive trop tard : pas de rappel."); process.exit(0); }
  if (!forcer && minutesParis < cible) attente = ((cible - minutesParis) * 60 - now.getSeconds()) * 1000;
  msg = {id: "seance-" + date, title: s.title, body: s.body, url: "./#accueil"};
} else {
  msg = JSON.parse(fs.readFileSync("push/outbox.json", "utf8"));
}

// Pause : quand push/pause.json est actif, seuls les types listés dans « garder » partent (veille, seance, mentor).
let pause = null;
try { pause = JSON.parse(fs.readFileSync("push/pause.json", "utf8")); } catch (e) {}
const typeDe = m => { const id = String(m.id || ""); return id.startsWith("seance-") ? "seance" : id.startsWith("mentor-") ? "mentor" : String(m.url || "").includes("#veille") ? "veille" : "autre"; };
if (pause && pause.actif && !(pause.garder || []).includes(typeDe(msg))) { console.log("Notifications en pause (push/pause.json) : « " + typeDe(msg) + " » n'est pas envoyé."); process.exit(0); }
if (!Array.isArray(subs) || !subs.length) { console.log("Aucun téléphone abonné."); process.exit(0); }
(async () => {
  if (attente > 0) { console.log("Attente de l'heure de la séance : " + Math.round(attente / 60000) + " min."); await new Promise(r => setTimeout(r, attente)); }
  for (const s of subs) {
    try { await webpush.sendNotification(s, JSON.stringify(msg), {TTL: 86400, urgency: "high"}); console.log("Notification envoyée : " + msg.title); }
    catch (e) { console.log("Échec :", e.statusCode, e.body); }
  }
})();
