/* Labo 42 · Studio web : écrire du HTML, du CSS et du JavaScript sur le téléphone, voir le résultat tout de suite,
   et faire vérifier son travail automatiquement. Jamais de solution : des indices progressifs. */
(function () {
  "use strict";
  const B = () => window.L42 || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const md = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const P = () => { const S = B().S; if (!S) return {}; if (!S.plus || typeof S.plus !== "object") S.plus = {}; return S.plus; };
  const W = () => { const p = P(); if (!p.web || typeof p.web !== "object") p.web = {}; if (!p.web.done) p.web.done = {}; return p.web; };
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const LSK = "labo42.plus.";
  const lget = k => { try { return JSON.parse(localStorage.getItem(LSK + k)); } catch (e) { return null; } };
  const lset = (k, v) => { try { localStorage.setItem(LSK + k, JSON.stringify(v)); } catch (e) {} };
  const args = () => { const [h, q] = location.hash.slice(1).split("?"); const a = {}; (q || "").split("&").forEach(kv => { const i = kv.indexOf("="); if (i > 0) a[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); }); return {h, a}; };

  /* ---------- aides pour les vérifications ---------- */
  const px = v => parseFloat(v) || 0;
  const transparent = c => !c || c === "transparent" || /rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(c);
  function userRules(d) {
    const out = [], el = d.getElementById("lp-user-css"); if (!el || !el.sheet) return out;
    const walk = (rules, media) => { for (const r of rules) { if (r.type === 1) out.push({sel: r.selectorText, st: r.style, media}); else if (r.cssRules) walk(r.cssRules, r.conditionText || (r.media && r.media.mediaText) || media); } };
    try { walk(el.sheet.cssRules, ""); } catch (e) {}
    return out;
  }
  const ctxOf = (fr, code) => {
    const d = fr.contentDocument, w = fr.contentWindow;
    return {d, w, code, logs: (w && w.__logs) || [], q: s => d.querySelector(s), qa: s => Array.from(d.querySelectorAll(s)), cs: el => w.getComputedStyle(el), rules: () => userRules(d), txt: el => (el && el.textContent || "").trim(), tr: transparent, px};
  };

  /* ---------- les exercices ---------- */
  const EX = [
    {id: "s1", g: "HTML", nt: "w1", t: "Ton premier titre", tabs: ["html"],
      but: "Une page web, c'est d'abord du texte rangé dans des balises.",
      consigne: "Écris un grand titre `<h1>` avec ton prénom, puis un paragraphe `<p>` qui dit ce que tu veux apprendre.",
      start: {html: "<!-- 1. Ton grand titre ici -->\n\n<!-- 2. Ton paragraphe ici -->\n"},
      checks: [["Un titre <h1> qui contient du texte", c => c.txt(c.q("h1")).length > 0], ["Un paragraphe <p> qui contient du texte", c => c.txt(c.q("p")).length > 0], ["Le titre vient avant le paragraphe", c => !!(c.q("h1").compareDocumentPosition(c.q("p")) & 4)]],
      hints: ["Une balise s'ouvre avec `<h1>` et se ferme avec `</h1>` : le texte se met entre les deux.", "Le paragraphe marche de la même façon, avec la lettre `p`.", "Vérifie que chaque balise ouverte est refermée, avec le `/` dans la balise de fin."],
      bravo: "Le navigateur lit tes balises de haut en bas et les affiche dans cet ordre. Il n'y a qu'un seul `<h1>` par page : c'est le titre le plus important, celui que lisent aussi les moteurs de recherche."},
    {id: "s2", g: "HTML", nt: "w1", t: "La liste de tes objectifs", tabs: ["html"],
      but: "Les listes rangent les informations : menus, étapes, résultats.",
      consigne: "Sous un titre `<h2>Mes objectifs</h2>`, fais une liste à puces d'au moins 3 objectifs.",
      start: {html: "<h2>Mes objectifs</h2>\n\n<!-- Ta liste ici -->\n"},
      checks: [["Une liste à puces <ul>", c => !!c.q("ul")], ["Au moins 3 éléments <li> dans la liste", c => c.qa("ul > li").length >= 3], ["Chaque élément contient du texte", c => c.qa("ul > li").length > 0 && c.qa("ul > li").every(li => c.txt(li))]],
      hints: ["`ul` veut dire « liste non numérotée » : c'est la boîte qui contient toute la liste.", "Chaque élément de la liste va dans sa propre balise `<li>`, à l'intérieur du `<ul>`.", "Pour une liste numérotée, on remplacerait `ul` par `ol`. Essaie, puis reviens à `ul`."],
      bravo: "Tu as imbriqué des balises : les `<li>` sont les enfants du `<ul>`. Une page HTML est un arbre de balises imbriquées ; on l'appelle le DOM."},
    {id: "s3", g: "HTML", nt: "w1", t: "Un lien vers ta ressource préférée", tabs: ["html"],
      but: "Le web, c'est des pages reliées entre elles par des liens.",
      consigne: "Dans un paragraphe, mets un lien vers un site qui t'aide à apprendre (par exemple France-IOI ou Root-Me). Le texte du lien doit dire où il mène.",
      start: {html: "<p>Pour m'entraîner, j'utilise <!-- ton lien ici -->.</p>\n"},
      checks: [["Un lien <a> dans un paragraphe", c => !!c.q("p a")], ["Son adresse href commence par https://", c => /^https:\/\//.test(c.q("a").getAttribute("href") || "")], ["Le lien a un texte lisible (pas l'adresse elle-même)", c => { const t = c.txt(c.q("a")); return t.length > 1 && !/^https?:/.test(t); }]],
      hints: ["La balise du lien est `a`, et l'adresse se met dans un attribut : `href`.", "Un attribut s'écrit dans la balise ouvrante : `nom=\"valeur\"`.", "Le texte cliquable se met entre `<a ...>` et `</a>`."],
      bravo: "Les attributs donnent des informations en plus à une balise. Côté sécurité : avant de cliquer, survole un lien pour voir son vrai `href`. Le texte affiché peut mentir, c'est la base du phishing."},
    {id: "s4", g: "HTML", nt: "w1", t: "Le tableau de ton scan", tabs: ["html"],
      but: "C'est le tableau qu'affichera le rapport de ton scanner de ports.",
      consigne: "Fais un tableau avec une ligne de titres (Port, État, Service), puis au moins 3 lignes de résultats, par exemple 22, 80 et 8000.",
      start: {html: "<h1>Rapport de scan</h1>\n<!-- Ton tableau ici -->\n"},
      checks: [["Un tableau <table>", c => !!c.q("table")], ["Au moins 3 cases de titre <th>", c => c.qa("table th").length >= 3], ["Au moins 3 lignes de résultats", c => c.qa("table tr").filter(tr => tr.querySelector("td")).length >= 3], ["Chaque ligne de résultat a 3 cases <td>", c => { const r = c.qa("table tr").filter(tr => tr.querySelector("td")); return r.length > 0 && r.every(tr => tr.querySelectorAll("td").length >= 3); }]],
      hints: ["Un tableau se construit ligne par ligne : chaque ligne est une balise `<tr>` (table row).", "Dans la première ligne, les cases de titre sont des `<th>`. Dans les autres lignes, les cases sont des `<td>`.", "Le tout va dans `<table>` … `</table>`. Compte bien : 3 cases par ligne."],
      bravo: "Ligne par ligne, puis case par case : c'est exactement comme ça que ton programme C écrira ce tableau, avec une boucle qui ajoute une ligne `<tr>` par port."},
    {id: "s5", g: "CSS", nt: "w2", t: "Couleurs et police", tabs: ["css", "html"],
      but: "Le HTML dit ce qu'il y a dans la page, le CSS dit à quoi elle ressemble.",
      consigne: "Sans toucher au HTML, écris le CSS : une couleur pour le titre, une couleur de fond pour la page et une police pour tout le texte.",
      start: {html: "<h1>Mon labo</h1>\n<p>Je deviens analyste en cybersécurité.</p>\n", css: "/* Une règle : sélecteur { propriété: valeur; } */\n\n"},
      checks: [["Le titre a une couleur à lui", c => { const h = c.cs(c.q("h1")).color; return h !== c.cs(c.d.body).color && h !== "rgb(0, 0, 0)"; }], ["La page a une couleur de fond", c => { const b = c.cs(c.d.body).backgroundColor; return !transparent(b) && b !== "rgb(255, 255, 255)"; }], ["Une police choisie pour le body", c => c.rules().some(r => /(^|,|\s)(body|html|\*)(\s|,|$)/.test(r.sel) && r.st.fontFamily)]],
      hints: ["Une règle CSS a cette forme : `h1 { color: tomato; }`. Le sélecteur `h1` vise tous les titres h1.", "Pour la page entière, vise la balise `body`. La couleur du fond, c'est la propriété `background`.", "La police, c'est `font-family`. Tu peux en mettre plusieurs : `font-family: Arial, sans-serif;`."],
      bravo: "Les couleurs s'écrivent avec un nom (`tomato`), en hexadécimal (`#4ade80`) ou en `rgb(74, 222, 128)`. L'hexadécimal, c'est la même base 16 que celle de tes adresses mémoire en C !"},
    {id: "s6", g: "CSS", nt: "w2", t: "Les classes : ouvert ou fermé", tabs: ["html", "css"],
      but: "Une classe, c'est une étiquette que tu colles sur des balises pour leur donner le même style.",
      consigne: "Ajoute `class=\"ouvert\"` à la ligne du port 8000 et `class=\"ferme\"` aux deux autres. Puis, en CSS, donne un fond différent aux lignes ouvertes et aux lignes fermées.",
      start: {html: "<table>\n  <tr><th>Port</th><th>État</th><th>Service</th></tr>\n  <tr><td>22</td><td>fermé</td><td>ssh</td></tr>\n  <tr><td>80</td><td>fermé</td><td>http</td></tr>\n  <tr><td>8000</td><td>ouvert</td><td>http-alt</td></tr>\n</table>\n", css: "table { border-collapse: collapse; }\nth, td { padding: 6px 12px; border: 1px solid #999; }\n\n"},
      checks: [["Au moins une ligne avec la classe ouvert", c => c.qa("tr.ouvert").length >= 1], ["Au moins une ligne avec la classe ferme", c => c.qa("tr.ferme").length >= 1], ["Les lignes ouvertes ont un fond coloré", c => { const t = c.q("tr.ouvert"); return t && !transparent(c.cs(t).backgroundColor); }], ["Ouvert et fermé n'ont pas le même fond", c => { const a = c.q("tr.ouvert"), b = c.q("tr.ferme"); return a && b && c.cs(a).backgroundColor !== c.cs(b).backgroundColor; }]],
      hints: ["La classe s'ajoute dans la balise ouvrante : `<tr class=\"ouvert\">`.", "En CSS, on vise une classe avec un point devant son nom : `.ouvert { … }`.", "Pour la sécurité, un port ouvert est une porte d'entrée possible : quelle couleur choisirais-tu pour attirer l'œil ?"],
      bravo: "Plusieurs balises peuvent partager une classe, alors qu'un `id` est unique dans la page. Ton programme C n'aura qu'à écrire la bonne classe sur chaque ligne : le CSS fera le reste."},
    {id: "s7", g: "CSS", nt: "w2", t: "Le modèle de boîte", tabs: ["css", "html"],
      but: "Chaque élément est une boîte : son contenu, une marge intérieure, une bordure, une marge extérieure.",
      consigne: "Fais de `.carte` une vraie carte : une marge intérieure d'au moins 12 px, une bordure visible, des coins arrondis, et une marge extérieure d'au moins 10 px.",
      start: {html: "<div class=\"carte\">\n  <h2>Port 22</h2>\n  <p>SSH : la connexion à distance chiffrée.</p>\n</div>\n<div class=\"carte\">\n  <h2>Port 23</h2>\n  <p>Telnet : tout passe en clair, mot de passe compris.</p>\n</div>\n", css: ".carte {\n  \n}\n"},
      checks: [["Marge intérieure (padding) d'au moins 12 px", c => px(c.cs(c.q(".carte")).paddingTop) >= 12 && px(c.cs(c.q(".carte")).paddingLeft) >= 12], ["Une bordure visible", c => { const s = c.cs(c.q(".carte")); return px(s.borderTopWidth) >= 1 && s.borderTopStyle !== "none"; }], ["Des coins arrondis", c => px(c.cs(c.q(".carte")).borderTopLeftRadius) > 0], ["Marge extérieure (margin) d'au moins 10 px", c => { const s = c.cs(c.q(".carte")); return px(s.marginTop) >= 10 || px(s.marginBottom) >= 10; }]],
      hints: ["Les quatre propriétés : `padding` (dedans), `border` (le trait), `margin` (dehors), `border-radius` (les coins).", "`border` prend trois valeurs : l'épaisseur, le style et la couleur, par exemple `1px solid gray`.", "Les tailles s'écrivent avec une unité, sans espace : `12px`."],
      bravo: "padding, border, margin : retiens l'ordre de l'intérieur vers l'extérieur. Quand une mise en page « bouge » sans raison, c'est presque toujours une de ces trois valeurs."},
    {id: "s8", g: "CSS", nt: "w3", t: "Trois cartes côte à côte", tabs: ["css", "html"],
      but: "Flexbox range des boîtes en ligne ou en colonne, sans calcul compliqué.",
      consigne: "Mets les trois cartes sur une même ligne, avec un espace entre elles. Tu ne dois modifier que le CSS de `.cartes`.",
      start: {html: "<div class=\"cartes\">\n  <div class=\"carte\">Attaque</div>\n  <div class=\"carte\">Défense</div>\n  <div class=\"carte\">Réseau</div>\n</div>\n", css: ".carte {\n  padding: 12px;\n  border: 1px solid #4ade80;\n  border-radius: 8px;\n}\n.cartes {\n  \n}\n"},
      checks: [[".cartes est un conteneur flex", c => /flex/.test(c.cs(c.q(".cartes")).display)], ["Un espace entre les cartes", c => px(c.cs(c.q(".cartes")).columnGap) > 0 || c.qa(".carte").some(x => px(c.cs(x).marginLeft) > 0 || px(c.cs(x).marginRight) > 0)], ["Les 3 cartes sont sur la même ligne", c => { const k = c.qa(".carte"); return k.length === 3 && k.every(x => Math.abs(x.offsetTop - k[0].offsetTop) < 2); }]],
      hints: ["Le parent décide de la disposition de ses enfants : c'est sur `.cartes` que tout se passe.", "La propriété magique : `display: flex;`.", "L'espace entre les enfants d'un conteneur flex, c'est la propriété `gap`."],
      bravo: "Avec flex, le parent range ses enfants. `justify-content` les répartit sur la ligne, `align-items` les aligne en hauteur. Essaie `justify-content: space-between;` pour voir."},
    {id: "s9", g: "CSS", nt: "w3", t: "Sur téléphone, en colonne", tabs: ["css", "html"],
      but: "Un site « responsive » s'adapte à la taille de l'écran.",
      consigne: "Garde les cartes en ligne sur grand écran, mais quand l'écran fait 600 px de large ou moins, mets-les en colonne.",
      start: {html: "<div class=\"cartes\">\n  <div class=\"carte\">Attaque</div>\n  <div class=\"carte\">Défense</div>\n  <div class=\"carte\">Réseau</div>\n</div>\n", css: ".carte { padding: 12px; border: 1px solid #4ade80; border-radius: 8px; }\n.cartes { display: flex; gap: 10px; }\n\n/* Ta règle pour les petits écrans ici */\n"},
      checks: [["Une règle @media pour les écrans de 600 px ou moins", c => c.rules().some(r => /max-width:\s*600px/.test(r.media))], ["Dans cette règle, .cartes passe en colonne", c => c.rules().some(r => /max-width/.test(r.media) && /\.cartes/.test(r.sel) && r.st.flexDirection === "column")], ["Sur grand écran, .cartes reste en ligne", c => c.rules().some(r => !r.media && /\.cartes/.test(r.sel) && /flex/.test(r.st.display))]],
      hints: ["Une règle `@media (max-width: 600px) { … }` ne s'applique que sur les écrans de 600 px ou moins.", "À l'intérieur des accolades de `@media`, tu écris des règles CSS normales, avec leurs propres accolades.", "La direction d'un conteneur flex se change avec `flex-direction`. Quelle valeur pour une colonne ?"],
      bravo: "Plus de la moitié des visites d'un site se font sur téléphone : on pense d'abord petit écran, puis on élargit. Pour que ça marche sur un vrai téléphone, la page doit aussi avoir la balise `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`."},
    {id: "s10", g: "HTML", nt: "w1", t: "Un formulaire de connexion", tabs: ["html"],
      but: "Les formulaires sont la porte d'entrée des données… et des attaques.",
      consigne: "Fais un formulaire avec un champ « identifiant », un champ mot de passe qui cache ce qu'on tape, et un bouton. Chaque champ a une étiquette `<label>` reliée à lui.",
      start: {html: "<h2>Connexion</h2>\n<!-- Ton formulaire ici -->\n"},
      checks: [["Un formulaire <form>", c => !!c.q("form")], ["Un champ de mot de passe masqué", c => !!c.q("form input[type=password]")], ["Chaque champ a un <label for> qui pointe sur son id", c => { const ins = c.qa("form input:not([type=submit]):not([type=button])"); return ins.length >= 2 && ins.every(i => i.id && c.q("label[for=\"" + i.id + "\"]")); }], ["Un bouton pour envoyer", c => !!c.q("form button, form input[type=submit]")]],
      hints: ["Le formulaire entier va dans `<form>` … `</form>`. Un champ, c'est la balise `<input>`, qui n'a pas de balise de fin.", "Le type de champ se choisit avec l'attribut `type` : `text` pour l'identifiant, et pour un mot de passe… le mot anglais.", "L'étiquette : `<label for=\"pseudo\">Identifiant</label>`, et le champ correspondant porte `id=\"pseudo\"`."],
      bravo: "Le champ mot de passe cache les caractères à l'écran, mais il ne chiffre rien : sans HTTPS, le mot de passe voyage en clair sur le réseau. Et côté serveur, on ne fait jamais confiance à ce qui arrive d'un formulaire (leçon « Failles web »)."},
    {id: "s11", g: "JavaScript", nt: "w4", t: "Compter de 1 à 5", tabs: ["js"],
      but: "JavaScript fait tourner des programmes dans la page. Les boucles marchent presque comme en C.",
      consigne: "Avec une boucle, affiche les nombres de 1 à 5 dans la console, un par ligne. La console s'affiche sous l'aperçu.",
      start: {js: "// console.log(...) affiche une ligne dans la console\n\n"},
      checks: [["La console affiche 1, 2, 3, 4 et 5, dans l'ordre", c => c.logs.join("|") === "1|2|3|4|5"], ["Le code utilise une boucle", c => /\b(for|while)\b/.test(c.code.js || "")]],
      hints: ["Comme en C : une variable qui commence à 1, une condition pour continuer, et le compteur qui avance à chaque tour.", "En JavaScript, on déclare une variable avec `let`, sans donner de type : `let i = 1;`.", "Dans la boucle, affiche le compteur avec `console.log(i);`."],
      bravo: "`while` et `for` s'écrivent comme en C : ce que tu apprends dans un langage te sert dans les autres. La différence : pas de type à déclarer, et pas de compilation, le navigateur exécute directement."},
    {id: "s12", g: "JavaScript", nt: "w5", t: "Le compteur de clics", tabs: ["js", "html"],
      but: "Le DOM permet à ton code de lire et de modifier la page, et de réagir aux clics.",
      consigne: "Quand on clique sur le bouton « +1 », le nombre affiché dans `#compteur` augmente de 1.",
      start: {html: "<p>Clics : <span id=\"compteur\">0</span></p>\n<button id=\"plus\">+1</button>\n", js: "// 1. Trouve le bouton et le span grâce à leur id\n// 2. Quand on clique sur le bouton, augmente le nombre\n\n"},
      checks: [["Au départ, le compteur affiche 0", c => c.txt(c.q("#compteur")) === "0"], ["Après 3 clics, il affiche 3", c => { const b = c.q("#plus"); b.click(); b.click(); b.click(); return c.txt(c.q("#compteur")) === "3"; }], ["Pas d'erreur dans la console", c => !c.logs.some(l => /^Erreur/.test(l))]],
      hints: ["`document.getElementById(\"plus\")` te donne le bouton. Range-le dans une variable.", "Pour réagir au clic : `bouton.addEventListener(\"click\", function () { … });`. Le code entre les accolades s'exécute à chaque clic.", "Garde le nombre de clics dans une variable, augmente-la, puis écris-la dans la page avec `.textContent`."],
      bravo: "Tu viens de faire de la programmation événementielle : ton code ne s'exécute pas d'un bloc, il attend que l'utilisateur fasse quelque chose. C'est le cœur de toutes les interfaces."},
    {id: "s13", g: "Sécurité", nt: "s2", t: "Afficher du code sans l'exécuter", tabs: ["html"],
      but: "C'est le premier réflexe contre la faille XSS : empêcher le navigateur de prendre du texte pour du code.",
      consigne: "Ta page doit afficher, dans un paragraphe, exactement ce texte : `<script>alert(1)</script>`. Mais attention : aucun script ne doit être créé ni exécuté.",
      start: {html: "<p>Exemple de code dangereux :</p>\n<p><!-- le texte ici --></p>\n"},
      checks: [["Le texte <script>alert(1)</script> s'affiche dans la page", c => c.d.body.textContent.includes("<script>alert(1)</script>")], ["Aucune balise <script> n'a été créée", c => c.d.body.querySelectorAll("script").length === 0], ["Rien ne s'est exécuté", c => !c.logs.some(l => /^alert/.test(l))]],
      hints: ["Si tu écris la balise telle quelle, le navigateur la prend pour du vrai code : regarde la console sous l'aperçu.", "Il existe des « entités » : du texte spécial que le navigateur affiche comme un caractère, sans l'interpréter.", "`&lt;` s'affiche `<`, et `&gt;` s'affiche `>`."],
      bravo: "C'est l'échappement : remplacer les caractères spéciaux pour qu'ils restent du texte. Un site qui réaffiche ce que tapent ses visiteurs sans l'échapper est vulnérable au XSS. Tu verras cette attaque dans le Labo cyber."},
    {id: "s14", g: "JavaScript", nt: "w5", t: "Bonjour, sans faille", tabs: ["js", "html"],
      but: "Afficher ce qu'a tapé l'utilisateur, proprement et sans danger.",
      consigne: "Quand on clique sur « Valider », le paragraphe `#salut` affiche « Bonjour » suivi du prénom tapé. Si quelqu'un tape du HTML, il doit s'afficher comme du texte, pas être interprété.",
      start: {html: "<input id=\"nom\" placeholder=\"Ton prénom\">\n<button id=\"ok\">Valider</button>\n<p id=\"salut\"></p>\n", js: "// Au clic sur #ok : lis ce qui est tapé dans #nom,\n// puis affiche « Bonjour » + le prénom dans #salut\n\n"},
      checks: [["Avec « Eliott », la page affiche « Bonjour Eliott »", c => { c.q("#nom").value = "Eliott"; c.q("#ok").click(); return /Bonjour\s*,?\s*Eliott/.test(c.txt(c.q("#salut"))); }], ["Avec <b>pirate</b>, aucune balise n'est créée", c => { c.q("#nom").value = "<b>pirate</b>"; c.q("#ok").click(); return c.q("#salut").children.length === 0 && c.txt(c.q("#salut")).includes("<b>pirate</b>"); }]],
      hints: ["La valeur tapée dans un champ se lit avec `.value`.", "Pour mettre du texte dans un élément, il y a deux propriétés : `innerHTML` et `textContent`. Teste les deux avec `<b>pirate</b>`.", "`innerHTML` interprète le HTML, `textContent` met du texte brut. Laquelle est sûre ici ?"],
      bravo: "Règle d'or : pour afficher ce que tape un utilisateur, `textContent`, jamais `innerHTML`. Ce petit choix sépare un site sûr d'un site vulnérable au XSS."},
    {id: "s15", g: "Projet", nt: "w2", t: "Projet : la page du rapport de scan", tabs: ["html", "css"],
      but: "La page complète que ton scanner de ports produira. Ensuite, ton programme C n'aura plus qu'à l'écrire.",
      consigne: "Rassemble tout : un titre, un paragraphe avec l'adresse scannée (par exemple 127.0.0.1), le tableau Port / État / Service avec les classes ouvert et ferme, un pied de page `<footer>`, et ton CSS (police, couleurs).",
      start: {html: "", css: ""},
      checks: [["Un titre <h1>", c => c.txt(c.q("h1")).length > 0], ["Un paragraphe avec une adresse IP", c => c.qa("p").some(p => /\b\d{1,3}(\.\d{1,3}){3}\b/.test(p.textContent))], ["Un tableau avec au moins 3 titres et 3 lignes", c => c.qa("table th").length >= 3 && c.qa("table tr").filter(t => t.querySelector("td")).length >= 3], ["Des lignes ouvert et ferme, de fonds différents", c => { const a = c.q("tr.ouvert"), b = c.q("tr.ferme"); return a && b && c.cs(a).backgroundColor !== c.cs(b).backgroundColor; }], ["Un pied de page <footer> avec du texte", c => c.txt(c.q("footer")).length > 0], ["Une police choisie pour la page", c => c.rules().some(r => /(^|,|\s)(body|html|\*)(\s|,|$)/.test(r.sel) && r.st.fontFamily)]],
      hints: ["Reprends ce que tu as fait dans les exercices « Le tableau de ton scan » et « Les classes ».", "Le pied de page, c'est la balise `<footer>`, à la fin. Écris-y par exemple « Scan réalisé uniquement sur ma machine ».", "Vérifie les points un par un : la liste en haut te dit lesquels manquent encore."],
      bravo: "Ta page est prête. Copie ton HTML et ton CSS dans rapport.html et style.css sur ton PC : c'est l'étape 2 de ton scanner de ports, et le modèle que ton programme C écrira à l'étape 7."}
  ];
  const EXI = {}; EX.forEach(x => { EXI[x.id] = x; });
  const KEYS = ["<", ">", "/", "\"", "=", "{", "}", ":", ";", "(", ")", "'", "#", ".", "!"];

  /* ---------- le document de l'aperçu ---------- */
  const SHIM = "<script>window.__logs=[];(function(){var p=function(a){return [].map.call(a,function(x){try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')};console.log=console.info=console.warn=function(){window.__logs.push(p(arguments))};console.error=function(){window.__logs.push('Erreur : '+p(arguments))};window.alert=function(m){window.__logs.push('alert : '+m)};window.onerror=function(m,s,l){window.__logs.push('Erreur : '+m+(l?' (ligne '+l+')':''));return true}})();<\/script>";
  function buildDoc(c) {
    let doc = c.html || "";
    const pre = SHIM + "<style>body{font-family:system-ui,sans-serif;margin:12px;background:#fff;color:#111}</style><style id=\"lp-user-css\">" + (c.css || "").replace(/<\/style/gi, "<\\/style") + "</style>";
    if (/<head[^>]*>/i.test(doc)) doc = doc.replace(/<head[^>]*>/i, m => m + pre);
    else if (/<html[^>]*>/i.test(doc)) doc = doc.replace(/<html[^>]*>/i, m => m + "<head>" + pre + "</head>");
    else doc = "<!DOCTYPE html><html><head><meta charset=\"utf-8\">" + pre + "</head><body>" + doc + "</body></html>";
    const post = c.js ? "<script>" + c.js.replace(/<\/script/gi, "<\\/script") + "<\/script>" : "";
    doc = /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, post + "</body>") : doc + post;
    return doc;
  }

  /* ---------- l'éditeur (servi aussi aux leçons) ---------- */
  let uid = 0;
  function mount(el, spec, opt) {
    opt = opt || {};
    const k = "lpe" + (++uid), tabs = spec.tabs || ["html"], key = opt.key || null;
    const saved = key ? lget("draft." + key) : null;
    const code = {html: "", css: "", js: ""};
    ["html", "css", "js"].forEach(t => { code[t] = saved && typeof saved[t] === "string" ? saved[t] : ((spec.start || {})[t] || ""); });
    let cur = tabs[0], timer = 0, hintN = 0, passed = false;
    const LAB = {html: "HTML", css: "CSS", js: "JS"};
    el.innerHTML = `<div class="lp-ed">
      <div class="lp-tabs" role="tablist">${tabs.map(t => `<button type="button" role="tab" data-tab="${t}" aria-selected="${t === cur}">${LAB[t]}</button>`).join("")}<span class="lp-sp"></span><button type="button" class="lp-mini" data-act="reset" title="Remettre le code de départ">↺ départ</button></div>
      <textarea class="lp-code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Ton code"></textarea>
      <div class="lp-keys" aria-label="Touches de code">${KEYS.map(x => `<button type="button" data-key="${esc(x)}">${esc(x)}</button>`).join("")}<button type="button" data-key="&#9;">⇥</button></div>
      <div class="lp-pv"><div class="lp-pvh"><span>aperçu</span><span class="mute" data-r="st">mis à jour en direct</span></div><iframe sandbox="allow-scripts allow-same-origin" title="Aperçu de ta page"></iframe></div>
      <div class="lp-con" data-r="con" hidden></div>
      ${spec.checks && spec.checks.length ? `<div class="lp-ck" data-r="ck">${spec.checks.map(x => `<div class="lp-ci"><span class="lp-cb">[ ]</span><span>${esc(x[0])}</span></div>`).join("")}</div>
      <div class="row lp-acts"><button type="button" class="btn primary" data-act="check">Vérifier</button>${(spec.hints || []).length ? `<button type="button" class="btn" data-act="hint">Indice 1/${spec.hints.length}</button>` : ""}</div>
      <div data-r="hints"></div><div data-r="fb"></div>` : ""}</div>`;
    const $q = s => el.querySelector(s), ta = $q(".lp-code"), fr = $q("iframe");
    const store = () => { if (key) lset("draft." + key, code); };
    const show = () => { ta.value = code[cur]; el.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === cur)); };
    const paintCon = () => { const w = fr.contentWindow, logs = (w && w.__logs) || [], con = $q("[data-r=con]"); con.hidden = !logs.length && !tabs.includes("js"); con.innerHTML = `<div class="lp-conh">console</div>` + (logs.length ? logs.map(l => `<div class="${/^Erreur|^alert/.test(l) ? "lp-err" : ""}">${esc(l)}</div>`).join("") : `<div class="mute">(vide)</div>`); };
    const run = () => new Promise(res => { fr.onload = () => { setTimeout(() => { paintCon(); res(); }, 30); }; fr.srcdoc = buildDoc(code); });
    const later = () => { clearTimeout(timer); timer = setTimeout(run, 650); };
    show(); run();
    $q(".lp-keys").addEventListener("pointerdown", e => { if (e.target.closest("[data-key]")) e.preventDefault(); });
    ta.addEventListener("input", () => { code[cur] = ta.value; store(); later(); });
    ta.addEventListener("keydown", e => { if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); ins("\t"); } });
    function ins(s) { const a = ta.selectionStart, b = ta.selectionEnd; ta.value = ta.value.slice(0, a) + s + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + s.length; ta.focus(); code[cur] = ta.value; store(); later(); }
    el.addEventListener("click", async e => {
      const t = e.target.closest("button"); if (!t || !el.contains(t)) return;
      if (t.dataset.tab) { cur = t.dataset.tab; show(); return; }
      if (t.dataset.key) { e.preventDefault(); ins(t.dataset.key); return; }
      const a = t.dataset.act;
      if (a === "reset") { if (!confirm("Remettre le code de départ ? Ton code actuel sera effacé.")) return; ["html", "css", "js"].forEach(x => { code[x] = (spec.start || {})[x] || ""; }); store(); show(); run(); return; }
      if (a === "hint") { const h = spec.hints || []; if (hintN < h.length) { hintN++; $q("[data-r=hints]").innerHTML = h.slice(0, hintN).map((x, i) => `<p class="lp-hint"><b>Indice ${i + 1}</b> · ${md(x)}</p>`).join(""); t.textContent = hintN < h.length ? `Indice ${hintN + 1}/${h.length}` : "Plus d'indice"; t.disabled = hintN >= h.length; } return; }
      if (a === "check") {
        clearTimeout(timer); t.disabled = true; await run();
        const ctx = ctxOf(fr, code); let ok = 0;
        const rows = el.querySelectorAll(".lp-ci");
        spec.checks.forEach((x, i) => { let r = false; try { r = !!x[1](ctx); } catch (err) { r = false; } if (r) ok++; rows[i].classList.toggle("ok", r); rows[i].classList.toggle("ko", !r); rows[i].querySelector(".lp-cb").textContent = r ? "[x]" : "[ ]"; });
        paintCon(); t.disabled = false;
        const all = ok === spec.checks.length, fb = $q("[data-r=fb]");
        if (all) { fb.innerHTML = `<div class="lp-fb lp-good"><b>✓ Tout est bon !</b>${spec.bravo ? `<p>${md(spec.bravo)}</p>` : ""}${opt.next ? `<a class="btn primary full" href="${esc(opt.next[1])}">${esc(opt.next[0])}</a>` : ""}</div>`; if (!passed) { passed = true; if (opt.onPass) opt.onPass(); } }
        else fb.innerHTML = `<div class="lp-fb"><b>${ok} / ${spec.checks.length} points réussis.</b><p>Regarde les lignes sans [x] : c'est ce qu'il te reste à faire. ${hintN < (spec.hints || []).length ? "Bloqué ? Prends un indice." : ""}</p></div>`;
        fb.scrollIntoView({block: "nearest", behavior: "smooth"});
      }
    });
    return {run, code};
  }

  /* ---------- la page du Studio ---------- */
  const CSS = `.lp-ed{display:grid;gap:8px}
.lp-tabs{display:flex;gap:6px;align-items:center}.lp-tabs [data-tab]{min-height:40px;padding:0 14px;border-radius:8px 8px 0 0;border:1px solid var(--line);border-bottom:0;background:var(--soft);font:600 13px var(--mono);color:var(--mute);cursor:pointer}
.lp-tabs [aria-selected=true]{background:#050806;color:var(--acc);border-color:var(--acc)}.lp-sp{flex:1}
.lp-mini{min-height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line);background:none;font:500 12.5px var(--mono);color:var(--mute);cursor:pointer}
.lp-code{width:100%;min-height:190px;resize:vertical;background:#050806;color:#cfe3d4;border:1px solid var(--line);border-radius:0 8px 8px 8px;padding:12px;font:14px/1.5 var(--mono);tab-size:2;-moz-tab-size:2;white-space:pre-wrap;overflow-wrap:anywhere;overflow:auto}
.lp-keys{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.lp-keys button{flex:none;min-width:40px;min-height:40px;border-radius:8px;border:1px solid var(--line);background:var(--soft);font:700 15px var(--mono);color:var(--ink);cursor:pointer}
.lp-pv{border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#fff}.lp-pvh{display:flex;justify-content:space-between;padding:6px 10px;background:var(--soft);font:500 12px var(--mono);color:var(--mute)}
.lp-pv iframe{display:block;width:100%;height:240px;border:0;background:#fff}
.lp-con{background:#050806;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font:13px/1.5 var(--mono);max-height:160px;overflow:auto}.lp-conh{color:var(--mute);font-size:12px;margin-bottom:4px}.lp-err{color:var(--r)}
.lp-ck{display:grid;gap:4px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--soft)}.lp-ci{display:flex;gap:10px;font-size:14.5px}.lp-cb{font:700 14px var(--mono);color:var(--mute);flex:none}
.lp-ci.ok .lp-cb{color:var(--acc)}.lp-ci.ko .lp-cb{color:var(--r)}.lp-acts{justify-content:flex-start}
.lp-hint{margin:8px 0 0;padding:8px 12px;border-left:3px solid var(--y);background:var(--yd);border-radius:0 8px 8px 0}
.lp-fb{margin-top:6px;padding:10px 12px;border-radius:8px;background:var(--soft);border-left:4px solid var(--y)}.lp-fb p{margin:6px 0 0}.lp-good{border-left-color:var(--acc)}.lp-good>b{color:var(--acc)}
.lp-list{display:grid;gap:8px}.lp-it{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);text-decoration:none}
.lp-it .n{width:44px;height:44px;border-radius:8px;display:grid;place-items:center;font:700 14px var(--mono);background:var(--soft);border:1px solid var(--line);color:var(--mute)}
.lp-it.done .n{background:var(--acc);border-color:var(--acc);color:#06120a}.lp-it.next{border-color:var(--acc)}.lp-it.next .n{color:var(--acc);border-color:var(--acc)}
.lp-it b{display:block;font-size:15px}.lp-it small{color:var(--mute);font-size:13px}.lp-it .ch{color:var(--mute);font:700 18px var(--mono)}
.lp-gh{font:600 13px var(--mono);color:var(--mute);margin:18px 0 8px}.lp-gh::before{content:"# ";color:var(--acc)}
.lp-bar{height:8px;border-radius:4px;background:var(--soft);border:1px solid var(--line);overflow:hidden;margin:8px 0 4px}.lp-bar i{display:block;height:100%;background:var(--acc)}
.lp-back{display:inline-flex;align-items:center;min-height:44px;color:var(--mute);font:500 14px var(--mono);text-decoration:none}`;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  const isDone = id => !!W().done[id];
  const nextEx = () => EX.find(x => !isDone(x.id));
  function passEx(x) {
    const w = W(); if (!w.done[x.id]) w.done[x.id] = today();
    const S = B().S; if (S && S.levels && x.nt) { const l = Number(S.levels[x.nt]) || 0; if (l < 2) S.levels[x.nt] = 2; }
    if (B().touch) B().touch();
  }
  function renderList(box) {
    const n = EX.filter(x => isDone(x.id)).length, nx = nextEx();
    let g = "", html = "";
    EX.forEach((x, i) => { if (x.g !== g) { g = x.g; html += `<h4 class="lp-gh">${esc(g)}</h4>`; } const d = isDone(x.id), now = nx && nx.id === x.id;
      html += `<a class="lp-it${d ? " done" : ""}${now ? " next" : ""}" href="#studio?x=${x.id}"><span class="n">${d ? "✓" : i + 1}</span><span><b>${esc(x.t)}</b><small>${d ? "Réussi" : now ? "À faire maintenant" : esc(x.but)}</small></span><span class="ch">›</span></a>`; });
    box.innerHTML = `<h2 class="h2">studio web</h2>
      <p class="lead">Écris du HTML, du CSS et du JavaScript sur ton téléphone et vois le résultat tout de suite. Chaque exercice est vérifié automatiquement, avec des indices si tu bloques. Jamais la solution.</p>
      <div class="card"><h3>progression</h3><b>${n} / ${EX.length} exercices réussis</b><div class="lp-bar"><i style="width:${Math.round(n / EX.length * 100)}%"></i></div>
      ${nx ? `<a class="btn primary full" href="#studio?x=${nx.id}">${n ? "Continuer" : "Commencer"} : ${esc(nx.t)}</a>` : `<p class="mute" style="margin:8px 0 0">Tout est réussi ! Passe au projet « Portfolio en ligne » ou au bac à sable.</p>`}
      <a class="btn full" href="#studio?x=libre">Bac à sable : code libre</a></div>
      <div class="card"><h3>avant de commencer</h3><p style="margin:0">Pas encore vu le HTML ? Fais d'abord la leçon guidée <a href="#lecons?lc=w1">HTML : la structure d'une page</a>, puis celle sur le <a href="#lecons?lc=w2">CSS</a>. Sur ton PC, la même chose se fait avec deux fichiers, index.html et style.css, ouverts dans ton navigateur.</p></div>
      <div class="lp-list">${html}</div>`;
  }
  function renderEx(box, id) {
    if (id === "libre") {
      box.innerHTML = `<a class="lp-back" href="#studio">← Studio web</a><h2 class="h2">bac à sable</h2><p class="lead">Code libre : rien n'est vérifié, ton code est gardé sur cet appareil.</p><div class="card" data-r="ed"></div>`;
      mount(box.querySelector("[data-r=ed]"), {tabs: ["html", "css", "js"], start: {html: "<h1>Bac à sable</h1>\n", css: "", js: ""}}, {key: "libre"});
      return;
    }
    const x = EXI[id]; if (!x) { renderList(box); return; }
    const i = EX.indexOf(x), nx = EX[i + 1];
    box.innerHTML = `<a class="lp-back" href="#studio">← Studio web</a>
      <p class="kick">exercice ${i + 1} sur ${EX.length} · ${esc(x.g)}${isDone(x.id) ? " · réussi ✓" : ""}</p><h2 class="h2" style="margin-top:0">${esc(x.t)}</h2>
      <p class="lead">${md(x.but)}</p>
      <div class="card"><h3>consigne</h3><p style="margin:0 0 14px">${md(x.consigne)}</p><div data-r="ed"></div></div>`;
    mount(box.querySelector("[data-r=ed]"), x, {key: x.id, next: nx ? ["Exercice suivant : " + nx.t, "#studio?x=" + nx.id] : ["Retour au Studio", "#studio"], onPass: () => passEx(x)});
  }
  function render() {
    const box = document.getElementById("lpStudio"); if (!box) return;
    const {h, a} = args(); if (h !== "studio") return;
    if (a.x) renderEx(box, a.x); else renderList(box);
  }
  window.LPStudio = {mount, EX, done: () => EX.filter(x => isDone(x.id)).length, total: EX.length, render};
  addEventListener("hashchange", render);
  render();
})();
