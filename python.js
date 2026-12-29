/* Labo 42 · Python : la page d'apprentissage. Exécute du vrai Python dans la page (moteur Skulpt, dossier py/, marche hors connexion),
   vérifie les exercices, explique les erreurs en français. Le contenu est dans python-data.js. */
(function () {
  "use strict";
  const B = () => window.L42 || {};
  const {ETAPES, PROJETS, LONG} = window.LPPyData;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const md = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const rich = s => String(s || "").split(/\n\n+/).map(b => { const L = b.split("\n");
    if (L.every(l => /^- /.test(l))) return "<ul>" + L.map(l => "<li>" + md(l.slice(2)) + "</li>").join("") + "</ul>";
    if (L.every(l => /^\d+\. /.test(l))) return "<ol>" + L.map(l => "<li>" + md(l.replace(/^\d+\. /, "")) + "</li>").join("") + "</ol>";
    return "<p>" + L.map(md).join("<br>") + "</p>"; }).join("");
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const LSK = "labo42.plus.py.";
  const lget = k => { try { return JSON.parse(localStorage.getItem(LSK + k)); } catch (e) { return null; } };
  const lset = (k, v) => { try { localStorage.setItem(LSK + k, JSON.stringify(v)); } catch (e) {} };
  const args = () => { const [h, q] = location.hash.slice(1).split("?"); const a = {}; (q || "").split("&").forEach(kv => { const i = kv.indexOf("="); if (i > 0) a[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); }); return {h, a}; };
  const shuffle = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- progression (rangée dans state.plus.py, donc synchronisée) ---------- */
  const O = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const P = () => { const S = B().S; if (!S) return {lec: {}, ex: {}, pj: {}, vid: {}}; if (!S.plus || typeof S.plus !== "object") S.plus = {};
    const p = S.plus.py = O(S.plus.py); ["lec", "ex", "pj", "vid"].forEach(k => { p[k] = O(p[k]); }); return p; };
  const save = () => { if (B().touch) B().touch(); };
  const main = () => P().main === "c" ? "c" : "py";
  const EXS = ETAPES.flatMap(e => e.ex.map(x => Object.assign(x, {e})));
  const EXI = {}; EXS.forEach(x => { EXI[x.id] = x; });
  const PJI = {}; PROJETS.forEach(p => { PJI[p.id] = p; });
  const lecOk = e => !!P().lec[e.n], exOk = x => !!P().ex[x.id], nEx = e => e.ex.filter(exOk).length;
  const etOk = e => lecOk(e) && nEx(e) === e.ex.length;
  const pjN = p => Object.keys(O(O(P().pj[p.id]).e)).length, pjOk = p => pjN(p) >= p.et.length;
  const pjOpen = p => ETAPES.filter(e => e.n <= p.ap).every(e => lecOk(e) && nEx(e) >= Math.min(3, e.ex.length));
  function next() {
    for (const e of ETAPES) {
      if (!lecOk(e)) return {k: "lec", e, t: "Leçon : " + e.t, h: "#python?le=" + e.n, min: e.dur};
      const x = e.ex.find(y => !exOk(y));
      if (x) return {k: "ex", e, x, t: "Exercice " + x.id + " : " + x.t, h: "#python?xo=" + x.id, min: 10};
    }
    const p = PROJETS.find(q => !pjOk(q));
    return p ? {k: "pj", p, t: "Projet : " + p.t, h: "#python?pj=" + p.id, min: 45} : null;
  }
  const projNow = () => PROJETS.find(p => !pjOk(p) && pjOpen(p));
  const total = () => ETAPES.length + EXS.length, done = () => ETAPES.filter(lecOk).length + EXS.filter(exOk).length;
  function raise(nt, to) { const S = B().S; if (S && S.levels && (Number(S.levels[nt]) || 0) < to) S.levels[nt] = to; }
  function levels(e) { raise(e.nt, 1); const g = ETAPES.filter(x => x.nt === e.nt); if (g.every(etOk)) raise(e.nt, 2); }
  function passLec(e) { const p = P(); if (!p.lec[e.n]) { p.lec[e.n] = today(); levels(e); save(); } }
  function passEx(x) { const p = P(); if (!p.ex[x.id]) { p.ex[x.id] = today(); levels(x.e); save(); } }

  /* ---------- le moteur Python ---------- */
  let engine = null, runId = 0, stopNow = null;
  const addJs = u => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = () => { s.remove(); ko(new Error("@@NET")); }; document.head.appendChild(s); });
  const loadPy = () => engine || (engine = (window.Sk && Sk.builtinFiles ? Promise.resolve() : addJs("py/skulpt.min.js").then(() => addJs("py/skulpt-stdlib.js"))).catch(e => { engine = null; throw e; }));
  /* io : {out(texte), ask(question) → Promise(réponse)}, lim : durée maximale en ms (sans compter l'attente d'une réponse) */
  async function run(code, io, lim) {
    await loadPy();
    const me = ++runId;
    Sk.configure({
      output: t => { if (me === runId) io.out(t); },
      read: f => { if (Sk.builtinFiles.files[f] === undefined) throw "File not found: '" + f + "'"; return Sk.builtinFiles.files[f]; },
      inputfun: q => Promise.resolve(io.ask(String(q == null ? "" : q))).then(v => { Sk.execStart = new Date(); return v; }),
      inputfunTakesPrompt: true, __future__: Sk.python3, execLimit: lim || 4000, yieldLimit: 100, killableWhile: true, killableFor: true
    });
    Sk.execStart = new Date();
    try { await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, code.replace(/\t/g, "    ") + "\n", true)); return ""; }
    catch (e) { return String(e && e.toString ? e.toString() : e) || "Erreur"; }
  }
  /* un lancement avec des réponses préparées ; renvoie {out, err, used} */
  async function dry(code, inputs) {
    let out = "", used = 0;
    const err = await run(code, {out: t => { out += t; if (out.length > 20000) throw new Error("@@LONG"); }, ask: () => { if (used >= inputs.length) return Promise.reject(new Error("@@INPUT")); return Promise.resolve(inputs[used++]); }}, 2500);
    return {out, err, used};
  }

  /* ---------- expliquer une erreur en français ---------- */
  const KW = ["print", "input", "int", "float", "str", "len", "range", "random", "import", "while", "for", "if", "elif", "else", "def", "return", "break", "append", "True", "False", "sum", "min", "max", "sorted", "round"];
  const bare = c => String(c).replace(/#.*$/gm, "").replace(/f?"(?:[^"\\\n]|\\.)*"|f?'(?:[^'\\\n]|\\.)*'/g, m => (/^f/.test(m) ? "f" : "") + '""');
  function dist(a, b) { const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; }
  function near(w, code) { const names = new Set(KW); (bare(code || "").match(/[A-Za-z_À-ÿ][\wÀ-ÿ]*/g) || []).forEach(x => names.add(x)); names.delete(w);
    let best = null, bd = 3; names.forEach(x => { const k = dist(w.toLowerCase(), x.toLowerCase()); if (k < bd && k <= Math.max(1, Math.floor(w.length / 3))) { bd = k; best = x; } }); return best; }
  function syntax(code, ln) {
    const L = String(code || "").split("\n"), S0 = bare(code || "").split("\n");
    const look = [ln - 1, ln - 2, ln].filter((i, k, a) => i >= 0 && i < L.length && a.indexOf(i) === k);
    for (const i of look) { const t = L[i], b = S0[i].trim(); if (!t.trim()) continue; const at = n => "Ligne " + (i + 1) + " : " + n;
      if (/[“”«»]/.test(b)) return [i + 1, at("ton téléphone a mis des guillemets « courbes ». Python ne comprend que les guillemets droits `\"`.")];
      const noc = t.replace(/\\./g, "").replace(/#.*$/, ""), dq = (noc.match(/"/g) || []).length, sq = (noc.replace(/"[^"]*"/g, "").match(/'/g) || []).length;
      if (dq % 2 || (!dq && sq % 2)) return [i + 1, at("un guillemet est ouvert mais jamais refermé (ou l'inverse). Compte-les : il en faut toujours deux par texte.")];
      if (/^else\s+if\b/.test(b)) return [i + 1, at("en Python, « sinon si » s'écrit `elif`, en un seul mot.")];
      if (/\+\+|--$/.test(b)) return [i + 1, at("`i++` n'existe pas en Python. Écris `i = i + 1`, ou `i += 1`.")];
      if (/&&|\|\|/.test(b)) return [i + 1, at("en Python, on écrit `and` à la place de `&&`, et `or` à la place de `||`.")];
      if (/^(if|elif|while)\b/.test(b) && /[^=!<>+\-*/%]=[^=]/.test(b)) return [i + 1, at("pour comparer, il faut deux signes : `==`. Un seul `=` range une valeur dans une boîte.")];
      if (/^(if|elif|else|while|for|def|try|except|with)\b/.test(b) && !/:\s*$/.test(b) && !/:\s*\S/.test(b)) return [i + 1, at("il manque les deux-points `:` à la fin de la ligne.")];
      if (/^print\s+[^(\s=]/.test(b)) return [i + 1, at("`print` a besoin de parenthèses : `print(\"…\")`.")];
      if (/[{]\s*$|^\s*[}]/.test(b)) return [i + 1, at("pas d'accolades autour des blocs en Python : c'est le décalage de 4 espaces qui compte.")];
      if (/^\d\w*[A-Za-z_]\w*\s*=/.test(b)) return [i + 1, at("un nom de variable ne peut pas commencer par un chiffre.")];
      if (/""\s+[A-Za-z_]|[A-Za-z_\d)\]]\s+""/.test(b.replace(/\b(in|and|or|not|return|print|if|elif|while|else|f)\b/g, "+"))) return [i + 1, at("il manque sûrement une **virgule** entre deux morceaux.")];
    }
    let bal = 0, first = 0; for (let i = 0; i < S0.length; i++) for (const c of S0[i]) { if ("([{".includes(c)) { if (!bal) first = i + 1; bal++; } else if (")]}".includes(c)) { bal--; if (bal < 0) return [i + 1, "Ligne " + (i + 1) + " : une parenthèse est refermée en trop."]; } }
    if (bal > 0) return [first, "Ligne " + first + " : une parenthèse `(` ou un crochet `[` est ouvert mais jamais refermé."];
    for (const i of look) { if (i < 1 || !L[i].trim()) continue; let j = i - 1; while (j >= 0 && !L[j].trim()) j--; if (j < 0) continue; const ind = x => x.match(/^\s*/)[0].replace(/\t/g, "    ").length;
      if (/:\s*$/.test(S0[j]) && ind(L[i]) <= ind(L[j])) return [i + 1, "Ligne " + (i + 1) + " : cette ligne doit être **décalée de 4 espaces**, car la ligne du dessus finit par `:`."];
      if (!/:\s*$/.test(S0[j]) && ind(L[i]) > ind(L[j])) return [i + 1, "Ligne " + (i + 1) + " : cette ligne est décalée alors qu'elle ne devrait pas l'être."]; }
    if (L[0] && /^\s+\S/.test(L[0])) return [1, "Ligne 1 : enlève les espaces au début de la ligne."];
    return [ln, "Python ne comprend pas cette ligne. Vérifie les guillemets, les parenthèses, les virgules et les deux-points. Regarde aussi la ligne **juste au-dessus**."];
  }
  /* renvoie {t: titre, p: explication, l: n° de ligne ou 0} */
  function explain(msg, code) {
    const m = String(msg || ""), lines = [...m.matchAll(/line (\d+)/g)].map(x => +x[1]); let l = lines.length ? lines[lines.length - 1] : 0; const g = re => (m.match(re) || [])[1];
    const R = (t, p, k) => ({t, p, l: k === undefined ? l : k});
    if (/@@NET/.test(m)) return R("Le moteur Python n'est pas chargé", "Il se télécharge une seule fois. Vérifie ta connexion Internet et relance.", 0);
    if (/@@STOP/.test(m)) return R("Programme arrêté", "Tu l'as arrêté. Sur ton PC, c'est `Ctrl + C`.", 0);
    if (/@@INPUT|EOFError/.test(m)) return R("Le programme pose trop de questions", "Il redemande quelque chose alors qu'il devrait avoir fini. Regarde ce qui doit arrêter ta boucle, et compte tes `input`.", l);
    if (/@@LONG/.test(m)) return R("Le programme affiche sans s'arrêter", "C'est une boucle infinie. Qu'est-ce qui change à chaque tour ? Quand la condition devient-elle fausse ?", 0);
    if (/TimeLimitError|KeyboardInterrupt/.test(m)) return R("La boucle ne s'arrête jamais", "La condition du `while` reste toujours vraie. As-tu pensé à faire avancer ton compteur **dans** la boucle, avec le bon décalage ? Sur ton PC, on arrête avec `Ctrl + C`.");
    if (/externally[- ]managed/.test(m)) return R("pip a besoin d'un environnement virtuel", "Sur Ubuntu, on n'installe pas les bibliothèques directement. Dans ton projet : `python3 -m venv .venv`, puis `source .venv/bin/activate`, et relance `pip install`.", 0);
    if (/python: command not found|python : command not found/i.test(m)) return R("La commande s'appelle python3", "Sur Ubuntu, tape `python3 fichier.py` au lieu de `python fichier.py`.", 0);
    if (/can't open file|No such file or directory|FileNotFoundError|File not found/.test(m)) return R("Fichier introuvable", "Python ne trouve pas ce fichier. Vérifie où tu es avec `pwd`, ce qu'il y a avec `ls`, et l'orthographe du nom. (Dans l'appli, on ne peut pas ouvrir de fichiers : essaie sur ton PC.)");
    if (/expected an indented block after .* on line \d+/.test(m)) l = +g(/on line (\d+)/) + 1;
    if (/expected an indented block|IndentationError|unindent|unexpected indent|TabError/.test(m)) { if (/unindent/.test(m)) return R("Décalage irrégulier", "Cette ligne n'est alignée avec aucune autre. Utilise toujours 4 espaces, ni 3 ni 5."); if (/unexpected indent/.test(m)) return R("Décalage en trop", "Cette ligne est décalée alors qu'elle ne devrait pas l'être. Aligne-la avec celle du dessus."); return R("Il manque un décalage", "Après une ligne qui finit par `:`, la suivante doit être décalée de 4 espaces."); }
    if (/was never closed/.test(m)) return R("Parenthèse oubliée", "Une parenthèse ou un crochet est ouvert mais jamais refermé.");
    if (/unterminated string|EOL while scanning/.test(m)) return R("Guillemet oublié", "Un texte est ouvert mais jamais refermé : il manque un guillemet.");
    if (/expected ':'/.test(m)) return R("Il manque les deux-points", "Les lignes `if`, `elif`, `else`, `while`, `for` et `def` finissent par `:`.");
    if (/SyntaxError/.test(m)) { const s = code ? syntax(code, l || 1) : [l, "Python ne comprend pas cette ligne. Vérifie les guillemets, les parenthèses, les virgules et les deux-points, ici et sur la ligne juste au-dessus."]; return R("Une faute d'écriture", s[1].replace(/^Ligne \d+ : /, x => x), s[0]); }
    if (/NameError|UnboundLocalError/.test(m)) { const w = g(/name '([^']+)'/) || g(/variable '([^']+)'/) || ""; const s = w && near(w, code);
      return R("Nom inconnu : " + (w || "?"), (s ? "Tu voulais peut-être écrire `" + s + "` ? Python fait la différence entre majuscules et minuscules. " : "") + "Soit cette boîte n'a pas encore été créée, soit son nom est mal écrit. Et si c'est du **texte**, il lui faut des guillemets."); }
    if (/TypeError/.test(m)) {
      if (/concatenate|unsupported operand|not supported between/.test(m)) return R("Tu mélanges du texte et un nombre", "Python ne sait pas calculer ou comparer `\"5\"` avec `5`. Souviens-toi : `input` donne du **texte**. Transforme-le avec `int( )`. Et pour coller un nombre dans une phrase, utilise une virgule ou une f-string.");
      if (/multiply sequence/.test(m)) return R("Tu multiplies deux textes", "Au moins un des deux doit être un nombre : pense à `int( )`.");
      if (/argument/.test(m)) return R("Pas le bon nombre d'informations", "Tu appelles une fonction avec trop, ou pas assez, de valeurs entre les parenthèses. Compare avec sa ligne `def`.");
      if (/not callable/.test(m)) return R("Ce n'est pas une fonction", "Tu as mis des parenthèses `( )` après quelque chose qui n'est pas une fonction. Pour une liste, ce sont des crochets `[ ]`. As-tu donné à une boîte le nom d'une fonction, comme `input` ou `max` ?");
      if (/indexing|subscriptable|indices must be/.test(m)) return R("Mauvaise utilisation des crochets", "Les crochets `[ ]` servent aux listes, aux textes et aux dictionnaires, et le numéro d'une case est un nombre entier.");
      if (/item assignment/.test(m)) return R("On ne peut pas modifier une lettre", "Un texte ne se modifie pas sur place : construis-en un nouveau, morceau par morceau.");
      return R("Mauvaise sorte de valeur", "Une opération reçoit une valeur qu'elle ne sait pas traiter. Affiche `type(ta_boite)` pour voir ce qu'elle contient."); }
    if (/ValueError/.test(m)) { if (/int\(\)|base 10|to float/.test(m)) { const v = g(/: '([^']*)'/); return R("Ce n'est pas un nombre", (v !== undefined ? "Python a reçu « " + v + " » et ne sait pas en faire un nombre. " : "") + "`int( )` n'accepte que des nombres entiers ; pour 3.5, il faut `float( )`. À l'étape 10, tu apprendras à gérer ce cas avec `try`."); } return R("Valeur impossible", "La sorte est bonne, mais pas la valeur. Relis la fin du message d'erreur : elle dit laquelle."); }
    if (/IndexError/.test(m)) return R("Case inexistante", "Tu demandes une case qui n'existe pas. Une liste de 3 éléments a les cases 0, 1 et 2. La dernière s'écrit aussi `[-1]`.");
    if (/KeyError/.test(m)) return R("Clé introuvable", "Cette clé n'est pas dans le dictionnaire. Teste avec `in`, ou utilise `.get(cle, valeur_de_secours)`.");
    if (/ZeroDivisionError/.test(m)) return R("Division par zéro", "Diviser par 0 est impossible. Vérifie le nombre avant de diviser.");
    if (/AttributeError/.test(m)) return R("Cet outil n'existe pas ici", "Tu as écrit `quelquechose.outil`, mais cette sorte de valeur n'a pas cet outil. Vérifie l'orthographe après le point. `.append` marche sur une liste, `.lower` sur un texte.");
    if (/ModuleNotFoundError|ImportError|NotImplementedError/.test(m)) { const w = g(/named '?([\w.]+)/) || g(/: (\w+) is not yet/) || "ce module"; return R("Module indisponible : " + w, "Dans l'appli, seuls les modules de base marchent (`random`, `math`, `string`, `time`…). Les autres, comme `socket`, `secrets` ou `discord`, s'utilisent **sur ton PC**. Si l'erreur vient de ton PC, vérifie l'orthographe, ou installe-le dans un environnement virtuel."); }
    if (/RecursionError|Maximum call stack/.test(m)) return R("Une fonction s'appelle elle-même sans fin", "Vérifie ce qui doit arrêter les appels.");
    if (/ConnectionRefused/.test(m)) return R("Connexion refusée", "Le port est fermé : rien n'écoute à cet endroit. As-tu lancé `python3 -m http.server 8000` dans un autre terminal ?");
    if (/PermissionError|Permission denied/.test(m)) return R("Accès refusé", "Tu n'as pas le droit de lire ou d'écrire à cet endroit. Vérifie avec `ls -l`.");
    return R("Erreur", "Lis la **dernière** ligne du message : elle dit ce qui ne va pas. Le numéro de ligne est juste au-dessus.");
  }
  const errHTML = (msg, code) => { const e = explain(msg, code), src = e.l && code ? code.split("\n")[e.l - 1] : ""; return `<div class="py-err"><b>${esc(e.t)}${e.l && !/^Ligne/.test(e.p) ? " · ligne " + e.l : ""}</b>${src && src.trim() ? `<pre>${e.l} | ${esc(src)}</pre>` : ""}<p>${md(e.p)}</p>${/@@/.test(msg) ? "" : `<small>Message de Python : ${esc(String(msg).split("\n")[0].slice(0, 160))}</small>`}</div>`; };

  /* ---------- l'éditeur ---------- */
  const KEYS = [["⇥", "tab"], ["⇤", "untab"], ["(", "("], [")", ")"], ["\"", "\""], [":", ":"], ["=", "="], ["_", "_"], ["[", "["], ["]", "]"], ["{", "{"], ["}", "}"], ["+", "+"], ["-", "-"], ["*", "*"], ["/", "/"], ["%", "%"], ["<", "<"], [">", ">"], ["!", "!"], [".", "."], [",", ","], ["'", "'"], ["#", "#"]];
  function editor(el, o) {
    const saved = o.key ? lget("code." + o.key) : null;
    el.innerHTML = `<div class="py-ed"><div class="py-wrap"><pre class="py-gut" aria-hidden="true">1</pre><textarea class="py-code" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Ton code Python"></textarea></div>
      ${o.keys === false ? "" : `<div class="py-keys" aria-label="Touches de code">${KEYS.map(k => `<button type="button" data-k="${esc(k[1])}" aria-label="${k[1] === "tab" ? "Décaler" : k[1] === "untab" ? "Enlever le décalage" : esc(k[0])}">${esc(k[0])}</button>`).join("")}</div>`}
      <div class="row py-bt"><button type="button" class="btn ${o.check ? "" : "primary"}" data-b="run">▶ Lancer</button><button type="button" class="btn" data-b="stop" hidden>■ Arrêter</button>${o.check ? `<button type="button" class="btn primary" data-b="check">Vérifier</button>` : ""}<span class="lp-sp"></span><button type="button" class="lp-mini" data-b="reset" title="${o.start ? "Remettre le code de départ" : "Effacer"}" aria-label="${o.start ? "Remettre le code de départ" : "Effacer"}">↺${o.check ? "" : o.start ? " départ" : " effacer"}</button></div>
      <div class="py-con" data-r="con" aria-live="polite" hidden></div></div>`;
    const q = s => el.querySelector(s), ta = q(".py-code"), gut = q(".py-gut"), con = q("[data-r=con]");
    ta.value = typeof saved === "string" ? saved : (o.start || "");
    const size = () => { const n = ta.value.split("\n").length; gut.textContent = Array.from({length: Math.max(n, 1)}, (_, i) => i + 1).join("\n"); ta.style.height = "auto"; ta.style.height = Math.max(o.min || 0, ta.scrollHeight + 2) + "px"; };
    const changed = () => { if (/[“”‘’]/.test(ta.value)) { const a = ta.selectionStart; ta.value = ta.value.replace(/[“”]/g, "\"").replace(/[‘’]/g, "'"); ta.selectionStart = ta.selectionEnd = a; } if (o.key) lset("code." + o.key, ta.value); size(); };
    const put = (s, cut) => { const a = ta.selectionStart - (cut || 0), b = ta.selectionEnd; ta.value = ta.value.slice(0, a) + s + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + s.length; ta.focus({preventScroll: true}); changed(); };
    const lineStart = () => ta.value.lastIndexOf("\n", ta.selectionStart - 1) + 1;
    const newline = () => { const L = ta.value.slice(lineStart(), ta.selectionStart), ind = L.match(/^ */)[0]; put("\n" + ind + (/:\s*(#.*)?$/.test(L) ? "    " : /^\s*(break|return\b.*|continue)\s*$/.test(L) ? "" : "")); };
    const untab = () => { const s = lineStart(), n = Math.min(4, ta.value.slice(s).match(/^ */)[0].length); if (!n) return; const a = ta.selectionStart; ta.value = ta.value.slice(0, s) + ta.value.slice(s + n); ta.selectionStart = ta.selectionEnd = Math.max(s, a - n); ta.focus({preventScroll: true}); changed(); };
    ta.addEventListener("input", changed);
    ta.addEventListener("beforeinput", e => { if (e.inputType === "insertLineBreak" || e.inputType === "insertParagraph") { e.preventDefault(); newline(); } });
    ta.addEventListener("keydown", e => {
      if (e.key === "Tab") { e.preventDefault(); if (e.shiftKey) untab(); else put("    "); return; }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); return; }
      if (e.key === "Backspace" && ta.selectionStart === ta.selectionEnd) { const L = ta.value.slice(lineStart(), ta.selectionStart); if (L.length && /^ +$/.test(L) && L.length % 4 === 0) { e.preventDefault(); put("", 4); } }
    });
    const keys = q(".py-keys"); if (keys) { keys.addEventListener("pointerdown", e => { if (e.target.closest("button")) e.preventDefault(); }); keys.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.k; if (k === "tab") put("    "); else if (k === "untab") untab(); else put(k); }); }
    const busy = on => { q("[data-b=run]").hidden = on; q("[data-b=stop]").hidden = !on; const c = q("[data-b=check]"); if (c) c.disabled = on; };
    async function go() {
      if (stopNow) stopNow();
      con.hidden = false; con.innerHTML = `<div class="py-ch">résultat</div><div class="py-o"></div>`; const box = con.querySelector(".py-o"); let len = 0, txt = null, stopped = false;
      const say = t => { if (!txt) { txt = document.createTextNode(""); box.appendChild(txt); } len += t.length; if (len > 20000) throw new Error("@@LONG"); txt.appendData(t); con.scrollTop = con.scrollHeight; };
      if (!window.Sk) { box.innerHTML = `<span class="mute">Chargement de Python…</span>`; try { await loadPy(); } catch (e) { box.innerHTML = errHTML("@@NET"); return; } box.innerHTML = ""; }
      busy(true); let rej = null;
      const mine = stopNow = () => { stopped = true; runId++; if (window.Sk) Sk.execLimit = 1; if (rej) rej(new Error("@@STOP")); };
      const err = await run(ta.value, {out: say, ask: p => new Promise((ok, ko) => { rej = ko; if (p) say(p); txt = null;
        const f = document.createElement("form"); f.className = "py-in"; f.innerHTML = `<input autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Ta réponse" enterkeyhint="send"><button class="btn">OK</button>`; box.appendChild(f); const i = f.querySelector("input"); i.focus({preventScroll: true}); f.scrollIntoView({block: "nearest"});
        f.addEventListener("submit", e => { e.preventDefault(); rej = null; const v = i.value; const s = document.createElement("span"); s.className = "py-typed"; s.textContent = v + "\n"; f.replaceWith(s); ok(v); }); })}, 5000);
      box.querySelectorAll("form").forEach(f => f.remove());
      if (stopNow === mine) stopNow = null; busy(false);
      if (stopped) box.insertAdjacentHTML("beforeend", `<div class="mute">(programme arrêté)</div>`);
      else if (err) box.insertAdjacentHTML("beforeend", errHTML(err, ta.value));
      else if (!box.textContent.trim()) box.innerHTML = `<span class="mute">Le programme a tourné, mais n'a rien affiché. As-tu pensé à print ?</span>`;
      con.scrollTop = con.scrollHeight;
    }
    el.addEventListener("click", e => { const b = e.target.closest("[data-b]"); if (!b || !el.contains(b)) return;
      if (b.dataset.b === "run") go(); else if (b.dataset.b === "stop") { if (stopNow) stopNow(); }
      else if (b.dataset.b === "reset") { if (ta.value === (o.start || "") || confirm(o.start ? "Remettre le code de départ ? Ton code actuel sera effacé." : "Effacer ton code ?")) { ta.value = o.start || ""; changed(); con.hidden = true; } }
      else if (b.dataset.b === "check" && o.check) { if (stopNow) stopNow(); con.hidden = true; b.disabled = true; b.textContent = "Je vérifie…"; Promise.resolve(o.check(ta.value)).finally(() => { b.disabled = false; b.textContent = "Vérifier"; }); } });
    requestAnimationFrame(size);
    return {get code() { return ta.value; }, size};
  }

  /* ---------- vérifier un exercice ---------- */
  const flat = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’]/g, "'").replace(/\s*([:!?;,.%€=+x-])\s*/g, " $1 ").replace(/\s+/g, " ").trim().replace(/( [!.])+$/, "");
  const rows = s => String(s).replace(/\r/g, "").split("\n").map(l => l.replace(/\s+$/, "")).filter(l => l.trim());
  function fits(out, t) {
    const o = rows(out), sets = t.has ? t.has : null;
    if (sets) { const f = " " + flat(out) + " "; return sets.every(h => f.includes(" " + flat(h)) ); }
    const w = rows(t.want);
    if (t.strict) return o.length === w.length && w.every((l, i) => flat(l) === flat(o[i]));
    for (let k = 0; k + w.length <= o.length; k++) if (w.every((l, i) => flat(l) === flat(o[k + i]))) return true;
    return false;
  }
  async function verify(x, code) {
    const res = []; const c0 = code.replace(/#.*$/gm, "");
    if (!c0.trim()) return [{ok: false, lab: "Ton code", why: `<p>Écris d'abord ton programme. Un premier pas : relis la consigne et commence par une seule ligne.</p>`}];
    (x.need || []).forEach(n => { let ok = false; try { ok = !!n[1](c0); } catch (e) {} res.push({ok, lab: n[0], why: ok ? "" : `<p>C'est demandé dans la consigne : relis-la, puis regarde la leçon si tu ne sais plus comment faire.</p>`}); });
    for (const t of x.tests) {
      const inp = t.in || []; const lab = t.lab || (inp.length ? "Quand on tape " + inp.map(v => v === "" ? "(rien)" : v).join(", puis ") : "Ce qui s'affiche");
      if (t.sub && !t.sub[0].test(code)) { res.push({ok: false, lab, why: `<p>Garde la première ligne telle quelle : je la remplace par d'autres valeurs pour tester ton programme.</p>`}); continue; }
      const src = (t.sub ? code.replace(t.sub[0], () => t.sub[1]) : code) + (t.add ? "\n" + t.add + "\n" : "");
      if (t.n) { const outs = []; let bad = ""; for (let i = 0; i < t.n && !bad; i++) { const r = await dry(src, inp); if (r.err) bad = r.err; outs.push(r.out); }
        if (bad) { res.push({ok: false, lab, why: errHTML(bad, code), err: 1}); break; }
        let ok = false; try { ok = !!t.ok(outs); } catch (e) {} res.push({ok, lab, why: ok ? "" : diff(t.want, outs[0])}); continue; }
      const r = await dry(src, inp);
      if (r.err) { const nL = code.split("\n").length, ln = +((r.err.match(/line (\d+)/) || [])[1] || 0); res.push({ok: false, lab, why: t.add && ln > nL && /NameError/.test(r.err) ? `<p>Je ne trouve pas ta fonction. Vérifie son nom exact, avec <code>def</code> devant.</p>` : errHTML(r.err, code), err: 1}); break; }
      let ok = t.ok ? !!t.ok([r.out]) : fits(r.out, t), why = "";
      if (ok && t.all && r.used < inp.length) { ok = false; why = `<p>Ton programme s'arrête trop tôt : il n'a pas posé toutes les questions.</p>`; }
      if (!ok && !why) why = (t.add && /None/.test(r.out) ? `<p>Ta fonction renvoie <code>None</code>, c'est-à-dire rien. As-tu écrit <code>return</code> ?</p>` : "") + diff(t.want, r.out);
      res.push({ok, lab, why});
    }
    return res;
  }
  const diff = (want, out) => `<div class="py-diff"><div><small>Attendu</small><pre>${esc(want)}</pre></div><div><small>Ton programme</small><pre>${out.trim() ? esc(out.replace(/\s+$/, "").slice(0, 600)) : "(rien)"}</pre></div></div>`;

  /* ---------- styles ---------- */
  const st = document.createElement("style"); st.textContent = `
.py-ed{display:grid;gap:8px;min-width:0}#lpPython [hidden]{display:none!important}#lpPython .cy-tabs{margin-bottom:16px}#lpPython .card>p:first-child{margin-top:0}#lpPython .btn.full{text-align:center;padding:8px 14px}.py-v .btn{padding:0 11px;font-size:13px}.py-v .row{gap:7px}.py-wrap{display:flex;background:#050806;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.py-gut{margin:0!important;padding:12px 8px 12px 10px!important;font:16px/1.5 var(--mono)!important;color:#4b5d51;text-align:right;user-select:none;-webkit-user-select:none;background:none!important;border:0!important;border-right:1px solid #1b241e!important;border-radius:0!important;flex:none;min-width:38px;overflow:hidden!important}
.py-code{flex:1;min-width:0;display:block;border:0;outline:0;resize:none;background:none;color:#cfe3d4;padding:12px;font:16px/1.5 var(--mono);white-space:pre;overflow-x:auto;overflow-y:hidden;min-height:74px;tab-size:4}
.py-wrap:focus-within{border-color:var(--acc)}
.py-keys{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.py-keys::-webkit-scrollbar{display:none}.py-keys button{flex:none;min-width:42px;min-height:42px;border-radius:8px;border:1px solid var(--line);background:var(--soft);font:700 16px var(--mono);color:var(--ink);cursor:pointer}
.py-bt{gap:8px}.py-con{background:#050806;border:1px solid var(--line);border-radius:8px;padding:8px 12px 12px;max-height:380px;overflow:auto}.py-ch{font:500 12px var(--mono);color:var(--mute);margin-bottom:4px}
.py-o{font:15px/1.55 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;color:#cfe3d4}.py-typed{color:var(--acc)}.py-in{display:flex;gap:6px;margin:4px 0}.py-in input{flex:1;min-width:0;min-height:44px;background:#0d1410;border:1px solid var(--acc);border-radius:8px;color:var(--ink);padding:0 10px;font:16px var(--mono)}
.py-err{white-space:normal;margin-top:8px;padding:10px 12px;border-left:4px solid var(--r);background:var(--rd);border-radius:0 8px 8px 0;font:15px/1.5 Inter,system-ui,sans-serif;color:var(--ink)}.py-err b{color:var(--r)}.py-err p{margin:6px 0 0}.py-err p b{color:var(--ink)}.py-err pre{margin:6px 0 0;font:14px/1.5 var(--mono);white-space:pre-wrap;background:#050806;padding:6px 8px;border-radius:6px}.py-err small{display:block;margin-top:6px;color:var(--mute);font:12.5px var(--mono);overflow-wrap:anywhere}
.py-t{border:1px solid var(--line);border-radius:8px;padding:8px 12px;background:var(--soft)}.py-t+.py-t{margin-top:6px}.py-t>span{display:flex;gap:10px;font-size:15px}.py-t i{font:700 14px/1.6 var(--mono);color:var(--r);flex:none}.py-t.ok i{color:var(--acc)}.py-t p{margin:6px 0 0;font-size:15px}
.py-diff{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:8px}.py-diff small{font:600 12px var(--mono);color:var(--mute)}.py-diff pre{margin:2px 0 0;padding:8px;font:13.5px/1.5 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;background:#050806;border:1px solid var(--line);border-radius:6px}
.py-steps{list-style:none;margin:0;padding:0}.py-steps li{border-top:1px solid var(--line);padding:12px 0}.py-steps li:first-child{border-top:0}.py-steps label{display:flex;gap:12px;cursor:pointer;align-items:flex-start}.py-steps input{width:24px;height:24px;flex:none;accent-color:var(--acc);margin:1px 0 0}.py-steps b{display:block}.py-steps small{display:block;font-size:14.5px;color:var(--mute);margin-top:3px;line-height:1.5}
.py-v{border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--card)}.py-v+.py-v{margin-top:8px}.py-v b{display:block;font-size:15.5px}.py-v .mute{font-size:13.5px;margin:2px 0 8px}.py-v iframe{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:8px;background:#000;margin:0 0 8px}.py-v.seen b::after{content:" ✓";color:var(--acc)}
.py-ses{display:grid;gap:8px;margin:0;padding:0;list-style:none}.py-ses li{display:grid;grid-template-columns:62px 1fr;gap:10px}.py-ses span{font:700 14px var(--mono);color:var(--acc)}
.py-lock{color:var(--mute);font-size:14px}.py-warn{margin:0 0 12px;padding:10px 12px;border-left:4px solid var(--y);background:var(--yd);border-radius:0 8px 8px 0;font-size:15px}
.py-memo h4{font:700 14px var(--mono);color:var(--acc);margin:16px 0 4px}.py-memo h4:first-of-type{margin-top:0}.py-memo pre,.py-see{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.55 var(--mono)}
.py-card .t{margin:0;font:700 18px/1.35 var(--mono)}.py-card .mute{margin:6px 0 10px}`;
  document.head.appendChild(st);

  /* ---------- morceaux de page ---------- */
  const SEC = [["", "Parcours"], ["ex", "Exercices"], ["pj", "Projets"], ["vid", "Vidéos"], ["libre", "Bac à sable"], ["aide", "Aide"]];
  const tabs = on => `<nav class="cy-tabs" aria-label="Python">${SEC.map(s => `<a href="#python${s[0] ? "?s=" + s[0] : ""}" class="${on === s[0] ? "on" : ""}"${on === s[0] ? ' aria-current="page"' : ""}>${s[1]}</a>`).join("")}</nav>`;
  const bar = (a, b) => `<div class="lp-bar"><i style="width:${Math.round(a / Math.max(1, b) * 100)}%"></i></div>`;
  const it = (href, n, t, d, ok, now) => `<a class="lp-it${ok ? " done" : ""}${now ? " next" : ""}" href="${href}"><span class="n">${n}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span><span class="ch">›</span></a>`;
  const vKey = v => v.id + (v.s ? "-" + v.s : "");
  const vURL = v => "https://www.youtube.com/watch?v=" + v.id + (v.s ? "&t=" + v.s + "s" : "");
  const vHTML = v => `<div class="py-v${P().vid[vKey(v)] ? " seen" : ""}" data-v="${vKey(v)}"><b>${esc(v.t)}</b><p class="mute">${[v.qui, v.dur && "environ " + v.dur, v.s ? "s'ouvre au bon moment" : ""].filter(Boolean).map(esc).join(" · ") || "En français"}</p><div class="row"><button type="button" class="btn" data-a="play" data-id="${v.id}" data-s="${v.s}">▶ Regarder</button><a class="btn" href="${vURL(v)}" target="_blank" rel="noopener">YouTube</a><button type="button" class="btn" data-a="seen">${P().vid[vKey(v)] ? "Vue ✓" : "Je l'ai vue"}</button></div></div>`;
  const exSub = x => exOk(x) ? "Réussi" : "Étape " + x.e.n;

  function pHome(box) {
    const n = next(), pr = projNow(), cur = n && n.e ? n.e.n : 0;
    box.innerHTML = `${tabs("")}<h2 class="h2">🐍 python</h2>
      <p class="lead">Apprendre Python en partant de zéro, sans te presser : une idée à la fois, du vrai code que tu lances ici, puis de petits exercices. Jamais la solution, toujours un indice.</p>
      <div class="card py-card"><h3>maintenant</h3>${n ? `<p class="t">${esc(n.t)}</p><p class="mute">${n.e ? "Étape " + n.e.n + " sur " + ETAPES.length + " · " : ""}environ ${n.min} min</p><a class="btn primary full" href="${n.h}">${done() ? "Continuer" : "Commencer"}</a>` : `<p class="t">Tout est terminé, bravo !</p>`}
        ${pr && n && n.k !== "pj" ? `<a class="btn full" href="#python?pj=${pr.id}">Ton projet : ${esc(pr.t)}</a>` : ""}${bar(done(), total())}<p class="mute" style="margin:0;font-size:14px">${ETAPES.filter(lecOk).length} / ${ETAPES.length} leçons · ${EXS.filter(exOk).length} / ${EXS.length} exercices · ${PROJETS.filter(pjOk).length} / ${PROJETS.length} projets</p></div>
      <div class="card"><h3>une séance de 45 minutes</h3><ul class="py-ses"><li><span>10 min</span><div>La leçon, ici. Lance chaque exemple et modifie-le.</div></li><li><span>15 min</span><div>Deux ou trois exercices. Bloqué plus de 10 minutes ? Prends un indice.</div></li><li><span>20 min</span><div>Ton projet sur le PC, puis <code>git add</code>, <code>commit</code> et <code>push</code>.</div></li></ul></div>
      <h4 class="lp-gh">les 10 étapes</h4><div class="lp-list">${ETAPES.map(e => it("#python?et=" + e.n, etOk(e) ? "✓" : e.n, e.t, (lecOk(e) ? "Leçon ✓" : e.d) + " · " + nEx(e) + " / " + e.ex.length + " exercices", etOk(e), e.n === cur)).join("")}</div>
      <div class="card" style="margin-top:14px"><h3>ton langage principal</h3><p style="margin:0 0 10px">Il change l'accueil et ton programme de la semaine. Avec Python, tu gardes deux petites séances de C, le mercredi et le samedi, pour ne pas perdre la main avant la Piscine.</p><div class="seg"><button type="button" data-a="main" data-m="py" aria-pressed="${main() === "py"}">Python</button><button type="button" data-a="main" data-m="c" aria-pressed="${main() === "c"}">C</button></div></div>`;
  }
  function pEtape(box, e) {
    const pj = PROJETS.filter(p => p.ap === e.n), nx = e.ex.find(x => !exOk(x));
    box.innerHTML = `${tabs("")}<a class="lp-back" href="#python">← Parcours Python</a><p class="kick" style="margin:4px 0">étape ${e.n} sur ${ETAPES.length}${etOk(e) ? " · terminée ✓" : ""}</p><h2 class="h2" style="margin-top:0">${esc(e.t)}</h2><p class="lead">À la fin : ${esc(e.sais.charAt(0).toLowerCase() + e.sais.slice(1))}</p>
      <div class="card"><h3>1. la leçon</h3><p style="margin:0">${e.lec.length} petits écrans, environ ${e.dur} min.</p><a class="btn ${lecOk(e) ? "" : "primary"} full" href="#python?le=${e.n}">${lecOk(e) ? "Revoir la leçon" : "Commencer la leçon"}</a>${lecOk(e) ? "" : `<button type="button" class="btn full" data-a="skip" data-n="${e.n}">Je connais déjà, passer aux exercices</button>`}</div>
      <h4 class="lp-gh">2. les exercices</h4><div class="lp-list">${e.ex.map(x => it("#python?xo=" + x.id, exOk(x) ? "✓" : x.id, x.t, exOk(x) ? "Réussi" : nx === x && lecOk(e) ? "À faire maintenant" : "Environ 10 min", exOk(x), nx === x && lecOk(e))).join("")}</div>
      ${pj.length ? `<h4 class="lp-gh">3. le projet</h4><div class="lp-list">${pj.map(p => it("#python?pj=" + p.id, pjOk(p) ? "✓" : "★", p.t, p.lv + " · " + p.h, pjOk(p), false)).join("")}</div>` : ""}
      <h4 class="lp-gh">en vidéo, si tu veux une autre explication</h4>${e.vid.map(vHTML).join("")}`;
  }

  /* leçon */
  let LC = null;
  function pLecon(box, e, keep) {
    if (!keep || !LC || LC.e !== e) LC = {e, k: Math.min(Number(lget("lec." + e.n)) || 0, e.lec.length - 1), ok: {}};
    const k = LC.k, s = e.lec[k], n = e.lec.length, need = s.q && !LC.ok[k]; lset("lec." + e.n, k);
    const ord = s.q ? shuffle(s.q.ch.length) : [];
    box.innerHTML = `<a class="lp-back" href="#python?et=${e.n}">← Étape ${e.n}</a><p class="kick" style="margin:4px 0">leçon · ${esc(e.t)} · ${k + 1} sur ${n}</p><div class="lc-steps" aria-hidden="true">${e.lec.map((_, i) => `<i class="${i < k ? "on" : i === k ? "cur" : ""}"></i>`).join("")}</div>
      <div class="card lc-scr"><h3 class="lc-h">${esc(s.h)}</h3>${s.p ? rich(s.p) : ""}${s.code ? `<pre>${esc(s.code)}</pre><button type="button" class="btn" data-a="copy" style="margin:0 0 12px">Copier</button>` : ""}${s.run ? `<div data-r="ed" style="margin:0 0 12px"></div>` : ""}${s.note ? `<p class="lc-note">${md(s.note)}</p>` : ""}
      ${s.q ? `<div class="lc-qb"><p style="margin:12px 0 6px;font-weight:600">${md(s.q.q)}</p>${s.q.code ? `<pre>${esc(s.q.code)}</pre>` : ""}<div class="lc-q">${ord.map(i => `<button type="button" class="lc-o" data-a="opt" data-o="${i}">${esc(s.q.ch[i])}</button>`).join("")}</div><div data-r="ex"></div></div>` : ""}</div>
      <div class="lc-nav">${k ? `<button type="button" class="btn" data-a="prev">← Précédent</button>` : ""}<button type="button" class="btn primary" data-a="next"${need ? " disabled" : ""}>${k === n - 1 ? "Terminer la leçon" : "Continuer →"}</button></div>`;
    if (s.run) editor(box.querySelector("[data-r=ed]"), {start: s.run, keys: false});
  }
  function pLecFin(box, e) {
    const x = e.ex.find(y => !exOk(y));
    box.innerHTML = `<a class="lp-back" href="#python?et=${e.n}">← Étape ${e.n}</a><h2 class="h2">leçon terminée ✓</h2><p class="lead">${esc(e.sais)}</p><div class="card"><h3>maintenant, pratique</h3><p style="margin:0">C'est en écrivant du code qu'on retient. Commence tout de suite, pendant que c'est frais.</p>${x ? `<a class="btn primary full" href="#python?xo=${x.id}">Exercice ${x.id} : ${esc(x.t)}</a>` : ""}<a class="btn full" href="#python?et=${e.n}">Voir l'étape ${e.n}</a></div>`;
  }

  /* exercice */
  function pExo(box, x) {
    const i = EXS.indexOf(x), hn = Math.min(Number(lget("ind." + x.id)) || 0, x.ind.length);
    box.innerHTML = `<a class="lp-back" href="#python?et=${x.e.n}">← Étape ${x.e.n}</a><p class="kick" style="margin:4px 0">exercice ${x.id} · ${esc(x.e.t)}${exOk(x) ? " · réussi ✓" : ""}</p><h2 class="h2" style="margin-top:0">${esc(x.t)}</h2>
      <div class="card">${rich(x.c)}<p class="mute" style="margin:0 0 4px;font-size:14px">Exemple :</p><pre class="py-see">${esc(x.ex)}</pre></div>
      <div class="card"><h3>ton code</h3><div data-r="ed"></div><div data-r="res" style="margin-top:10px" aria-live="polite"></div>
      <div data-r="ind">${x.ind.slice(0, hn).map((h, k) => `<p class="lp-hint"><b>Indice ${k + 1}</b> · ${md(h)}</p>`).join("")}</div>${hn < x.ind.length ? `<button type="button" class="btn" data-a="ind" style="margin-top:10px">Indice ${hn + 1} / ${x.ind.length}</button>` : ""}</div>
      ${lecOk(x.e) ? "" : `<p class="mute" style="font-size:14px">Pas encore vu la leçon ? <a href="#python?le=${x.e.n}">Elle t'explique tout ce qu'il faut</a>.</p>`}`;
    const ed = editor(box.querySelector("[data-r=ed]"), {start: x.start, key: "x" + x.id, min: 120, check: async code => {
      const out = box.querySelector("[data-r=res]"); let R; out.innerHTML = window.Sk ? "" : `<p class="mute">Chargement de Python…</p>`;
      try { await loadPy(); R = await verify(x, code); } catch (e) { out.innerHTML = errHTML(String(e && e.message || e)); return; }
      const all = R.every(r => r.ok), good = R.filter(r => r.ok).length, nx = EXS.slice(i + 1).find(y => !exOk(y)) || EXS.find(y => !exOk(y) && y !== x), pj = PROJETS.find(p => p.ap === x.e.n && !pjOk(p));
      let shown = 0;
      out.innerHTML = R.map(r => `<div class="py-t${r.ok ? " ok" : ""}"><span><i>${r.ok ? "[x]" : "[ ]"}</i><span>${esc(r.lab)}</span></span>${!r.ok && r.why && shown++ < 1 ? r.why : ""}</div>`).join("")
        + (all ? `<div class="lp-fb lp-good"><b>✓ Réussi !</b><p>${md(x.bravo)}</p>` : `<div class="lp-fb"><b>${good} / ${R.length}</b><p>${good ? "Tu y es presque. Regarde le premier point qui n'est pas coché." : "Pas encore. Regarde le détail juste au-dessus, corrige une seule chose, et revérifie."}</p></div>`);
      if (all) { passEx(x); const fin = etOk(x.e);
        out.lastElementChild.insertAdjacentHTML("beforeend", `${fin && pj ? `<a class="btn primary full" href="#python?pj=${pj.id}">Étape ${x.e.n} terminée ! Ton projet : ${esc(pj.t)}</a>` : ""}${nx ? `<a class="btn ${fin && pj ? "" : "primary"} full" href="#python?${nx.e !== x.e && !lecOk(nx.e) ? "le=" + nx.e.n : "xo=" + nx.id}">${nx.e !== x.e && !lecOk(nx.e) ? "Étape " + nx.e.n + " : " + esc(nx.e.t) : "Exercice suivant : " + esc(nx.t)}</a>` : ""}
          <details class="py-pc"><summary>Garder ce code sur ton PC</summary><pre class="py-see">cd ~/dev/python\nmkdir -p lecons\ncode lecons/${esc(x.f)}\npython3 lecons/${esc(x.f)}</pre><button type="button" class="btn" data-a="mine" style="margin-top:8px">Copier mon code</button></details>`); }
      out.scrollIntoView({block: "nearest", behavior: "smooth"});
    }});
    box.__ed = ed;
  }

  /* projet */
  function pProjet(box, p) {
    const op = pjOpen(p), D = O(O(P().pj[p.id]).e), dir = p.f.replace(/\/[^/]*$/, "");
    box.innerHTML = `${tabs("pj")}<a class="lp-back" href="#python?s=pj">← Projets</a><p class="kick" style="margin:4px 0">${esc(p.lv)} · ${esc(p.h)}${pjOk(p) ? " · terminé ✓" : ""}</p><h2 class="h2" style="margin-top:0">${esc(p.t)}</h2><p class="lead">${esc(p.pitch)}</p>
      ${op ? "" : `<p class="py-warn">Ce projet utilise ce que tu apprends jusqu'à l'étape ${p.ap}. Tu peux le lire, mais finis d'abord ces étapes : il te paraîtra beaucoup plus facile.</p>`}${p.loi ? `<p class="py-warn"><b>Important.</b> ${esc(p.loi)}</p>` : ""}
      <div class="card"><h3>ce que tu dois voir</h3><pre class="py-see">${esc(p.voir)}</pre></div>
      ${p.doc ? `<details class="card"><summary><span class="sumt">${esc(p.doc[0])}<small>le fichier d'exemple à copier</small></span></summary><pre class="py-see" data-r="doc">${esc(p.doc[1])}</pre><button type="button" class="btn" data-a="doc" style="margin-top:8px">Copier</button></details>` : ""}
      <div class="card"><h3>prépare ton fichier</h3><pre class="py-see">cd ~/dev/python\nmkdir -p ${esc(dir)}\ncode ${esc(p.f)}\npython3 ${esc(p.f)}</pre></div>
      <div class="card"><h3>les étapes · <span data-r="n">${pjN(p)} / ${p.et.length}</span></h3><ul class="py-steps">${p.et.map((s, i) => `<li><label><input type="checkbox" data-pj="${i}" ${D[i] ? "checked" : ""}><span><b>${i + 1}. ${md(s[0])}</b><small>${md(s[1])}</small></span></label></li>`).join("")}</ul><p class="mute" style="margin:8px 0 0;font-size:14px">Une étape = un petit test qui marche. Fais un commit après chacune : <code>git add ${esc(p.f)}</code>, <code>git commit -m "…"</code>, <code>git push</code>.</p></div>
      <div class="card"><h3>pour aller plus loin</h3><ul style="margin:0;padding-left:20px">${p.plus.map(x => `<li style="margin:6px 0">${md(x)}</li>`).join("")}</ul>${p.fiche ? `<a class="btn full" href="#projet?p=${p.fiche}">La fiche détaillée du projet</a>` : ""}</div>
      ${p.vid.length ? `<h4 class="lp-gh">en vidéo</h4>${p.vid.map(vHTML).join("")}` : ""}
      <div class="card" style="margin-top:14px"><h3>bloqué ?</h3><p style="margin:0">Cherche 20 minutes, puis prépare une demande claire : ton prof te guidera sans te donner la solution.</p><a class="btn full" href="#lecons?lc=aide">Je bloque</a></div>`;
  }

  /* listes */
  const pExs = box => { const n = next(); box.innerHTML = `${tabs("ex")}<h2 class="h2">exercices</h2><p class="lead">${EXS.length} petits programmes à écrire, corrigés automatiquement. Fais-les dans l'ordre : chacun prépare le suivant.</p><div class="card"><b>${EXS.filter(exOk).length} / ${EXS.length} réussis</b>${bar(EXS.filter(exOk).length, EXS.length)}</div>${ETAPES.map(e => `<h4 class="lp-gh">${e.n}. ${esc(e.t.toLowerCase())}</h4><div class="lp-list">${e.ex.map(x => it("#python?xo=" + x.id, exOk(x) ? "✓" : x.id, x.t, exSub(x), exOk(x), n && n.x === x)).join("")}</div>`).join("")}`; };
  const pPjs = box => { const pr = projNow(); box.innerHTML = `${tabs("pj")}<h2 class="h2">projets</h2><p class="lead">Du lanceur de dés jusqu'à ton site qui affiche les scans. Chacun se code sur ton PC, dans <code>~/dev/python</code>, et finit sur ton GitHub.</p><div class="lp-list">${PROJETS.map(p => it("#python?pj=" + p.id, pjOk(p) ? "✓" : pjOpen(p) ? "★" : p.ap, p.t, pjOk(p) ? "Terminé" : pjN(p) ? pjN(p) + " / " + p.et.length + " étapes faites" : pjOpen(p) ? "Tu as le niveau : " + p.h : "Après l'étape " + p.ap + " · " + p.h, pjOk(p), pr === p)).join("")}</div><div class="card" style="margin-top:14px"><h3>le fil rouge</h3><p style="margin:0">Les derniers projets se relient : ton <b>scanner</b> travaille, ton <b>bot</b> te prévient, et ton <b>site</b> affiche les résultats. C'est un vrai projet à montrer pour un stage ou une école.</p></div>`; };
  const pVid = box => { box.innerHTML = `${tabs("vid")}<h2 class="h2">vidéos</h2><p class="lead">Des vidéos gratuites en français, rangées par étape. Une vidéo aide à comprendre, mais c'est en codant que tu apprends.</p>
      <div class="card"><h3>bien apprendre avec une vidéo</h3><ol style="margin:0;padding-left:20px"><li style="margin:6px 0"><b>Mets en pause</b> avant que la personne tape le code, et essaie de deviner la ligne.</li><li style="margin:6px 0"><b>Tape tout toi-même.</b> Jamais de copier-coller.</li><li style="margin:6px 0"><b>Change quelque chose</b> à chaque exemple, et regarde ce que ça donne.</li><li style="margin:6px 0"><b>Ferme la vidéo et refais-le de mémoire.</b> Si tu y arrives, c'est appris.</li><li style="margin:6px 0"><b>15 minutes de vidéo, 30 minutes de code.</b> Enchaîner les vidéos donne l'impression d'avancer, sans rien retenir.</li></ol></div>
      ${ETAPES.map(e => `<h4 class="lp-gh">${e.n}. ${esc(e.t.toLowerCase())}</h4>${e.vid.map(vHTML).join("")}`).join("")}
      <h4 class="lp-gh">pour les projets</h4>${PROJETS.flatMap(p => p.vid).map(vHTML).join("")}
      <h4 class="lp-gh">les séries complètes</h4>${LONG.map(l => `<div class="py-v"><b>${esc(l.t)}</b><p class="mute">${esc(l.d)}</p><a class="btn" href="${l.u}" target="_blank" rel="noopener">Ouvrir sur YouTube</a></div>`).join("")}`; };
  const pLibre = box => { box.innerHTML = `${tabs("libre")}<h2 class="h2">bac à sable</h2><p class="lead">Du Python libre, sur ton téléphone, même sans connexion. Rien n'est vérifié, et ton code est gardé sur cet appareil.</p><div class="card"><div data-r="ed"></div><button type="button" class="btn full" data-a="mine">Copier mon code</button></div><div class="card"><h3>des idées pour jouer</h3><ul style="margin:0;padding-left:20px"><li>Refais un exercice d'hier, de mémoire.</li><li>Fais dire une bêtise différente à ton programme à chaque lancement.</li><li>Dessine un sapin avec des étoiles.</li><li>Casse exprès ton code, et lis l'erreur : c'est comme ça qu'on apprend à les reconnaître.</li></ul><p class="mute" style="margin:10px 0 0;font-size:14px">Ici, les modules <code>random</code>, <code>math</code>, <code>string</code> et <code>time</code> marchent. Les fichiers, le réseau et <code>pip</code>, c'est sur ton PC.</p></div>`; box.__ed = editor(box.querySelector("[data-r=ed]"), {start: "import random\n\nprint(\"Lancer de dé :\", random.randint(1, 6))\n", key: "libre", min: 220}); };
  const MEMO = [["Afficher et demander", "print(\"Salut\", pseudo)\nprint(f\"Salut {pseudo} !\")\nnom = input(\"Ton nom : \")\nage = int(input(\"Ton âge : \"))"], ["Calculer", "+  -  *  /     les classiques\n17 // 5        3, division entière\n17 % 5         2, le reste\n2 ** 10        1024, puissance\nn += 1         ajoute 1"], ["Hasard", "import random\nrandom.randint(1, 6)\nrandom.choice([\"pile\", \"face\"])"], ["Choisir", "if n > 10:\n    print(\"grand\")\nelif n == 10:\n    print(\"pile dix\")\nelse:\n    print(\"petit\")"], ["Répéter", "while n > 0:\n    n = n - 1\n\nfor i in range(1, 6):   # 1 à 5\n    print(i)"], ["Listes", "l = [4, 8]\nl.append(15)\nl[0]   l[-1]   len(l)\nfor x in l:\n    print(x)"], ["Fonctions", "def double(n):\n    return n * 2"], ["Dictionnaires", "d = {\"dirix\": 250}\nd[\"Zoé\"] = 10\nd.get(\"Tom\", 0)\nfor nom, score in d.items():\n    print(nom, score)"], ["Éviter de planter", "try:\n    n = int(input(\"Nombre : \"))\nexcept ValueError:\n    print(\"Pas un nombre\")"]];
  const CPY = [["#include <stdio.h>", "import random"], ["int age = 17;", "age = 17"], ["printf(\"%d\\n\", age);", "print(age)"], ["scanf(\"%d\", &age);", "age = int(input())"], ["if (a > b) { … }", "if a > b:\n    …"], ["else if", "elif"], ["&&   ||   !", "and   or   not"], ["i++;", "i += 1"], ["// commentaire", "# commentaire"], ["gcc fichier.c\n./a.out", "python3 fichier.py"]];
  const pAide = box => { box.innerHTML = `${tabs("aide")}<h2 class="h2">aide</h2>
      <div class="card"><h3>comprendre une erreur</h3><p style="margin:0 0 8px">Colle le message affiché dans ton terminal : je le traduis. En Python, l'important est à la <b>dernière</b> ligne.</p><textarea class="cy-in" data-r="err" spellcheck="false" autocapitalize="off" placeholder="Traceback (most recent call last): …"></textarea><button type="button" class="btn primary full" data-a="err">Expliquer</button><div data-r="eo" aria-live="polite"></div></div>
      <div class="card"><h3>où taper quoi ?</h3><ul style="margin:0;padding-left:20px"><li style="margin:6px 0"><b>Dans VS Code</b> : ton programme, dans un fichier <code>.py</code>. Enregistre avec <code>Ctrl + S</code>.</li><li style="margin:6px 0"><b>Dans le terminal</b> (ligne qui finit par <code>$</code>) : les commandes, comme <code>python3 lecons/age.py</code>.</li><li style="margin:6px 0"><b>Après <code>&gt;&gt;&gt;</code></b> : Python t'écoute ligne par ligne. Pour en sortir : <code>Ctrl + D</code>.</li></ul></div>
      <div class="card"><h3>tu viens du C</h3><div class="scrollx"><table class="py-tab"><tr><th>En C</th><th>En Python</th></tr>${CPY.map(r => `<tr><td><code>${esc(r[0]).replace(/\n/g, "<br>")}</code></td><td><code>${esc(r[1]).replace(/\n/g, "<br>").replace(/ {4}/g, "&nbsp;&nbsp;")}</code></td></tr>`).join("")}</table></div></div>
      <div class="card py-memo"><h3>aide-mémoire</h3>${MEMO.map(m => `<h4>${esc(m[0])}</h4><pre>${esc(m[1])}</pre>`).join("")}</div>
      <div class="card"><h3>enregistrer ton travail</h3><pre class="py-see">git pull\ngit add .\ngit commit -m "Exercice sur les listes"\ngit push</pre><p class="mute" style="margin:8px 0 0;font-size:14px"><code>git pull</code> quand tu commences, <code>git push</code> quand tu finis.</p></div>
      <div class="card"><h3>mes conseils</h3><ul style="margin:0;padding-left:20px"><li style="margin:6px 0"><b>Un peu chaque jour</b> vaut mieux que cinq heures le dimanche.</li><li style="margin:6px 0"><b>Une seule modification à la fois</b>, puis tu lances. Si ça casse, tu sais d'où ça vient.</li><li style="margin:6px 0"><b>Affiche tes boîtes</b> avec <code>print</code> quand le résultat est bizarre.</li><li style="margin:6px 0"><b>Refais le lendemain</b>, de mémoire, un exercice réussi la veille.</li><li style="margin:6px 0"><b>Lis l'erreur en entier.</b> Elle ne te gronde pas, elle te dit où regarder.</li></ul><a class="btn full" href="#lecons?lc=aide">Je bloque sur un exercice</a><a class="btn full" href="#langages">Le guide complet des langages</a></div>`; };
  st.textContent += `.py-tab{width:100%;border-collapse:collapse;font-size:14px}.py-tab th{text-align:left;font:600 13px var(--mono);color:var(--mute);padding:4px 8px 6px 0}.py-tab td{border-top:1px solid var(--line);padding:8px 8px 8px 0;vertical-align:top}.py-tab code{background:none;padding:0;font-size:13.5px;white-space:normal;overflow-wrap:anywhere}.py-pc{margin-top:10px}.py-pc summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:var(--mute);font:500 14px var(--mono)}`;

  /* ---------- clics ---------- */
  const copy = (t, b, lab) => { if (!navigator.clipboard) return; navigator.clipboard.writeText(t).then(() => { const o = lab || b.textContent; b.textContent = "Copié ✓"; setTimeout(() => { b.textContent = o; }, 1600); }, () => { b.textContent = "Copie impossible"; }); };
  document.addEventListener("click", e => {
    const box = document.getElementById("lpPython"); if (!box || !box.contains(e.target)) return;
    const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a, A = args().a;
    if (a === "opt" && LC) { const q = LC.e.lec[LC.k].q, i = +b.dataset.o, ok = i === 0, w = b.closest(".lc-qb");
      if (ok) { LC.ok[LC.k] = true; w.querySelectorAll(".lc-o").forEach(o => { o.disabled = true; }); const nb = box.querySelector("[data-a=next]"); if (nb) nb.disabled = false; } b.classList.add(ok ? "good" : "bad"); if (!ok) b.disabled = true;
      w.querySelector("[data-r=ex]").innerHTML = ok ? `<div class="lc-ex"><b>✓ Exact.</b> ${md(q.ex)}</div>` : `<div class="lc-ex bad"><b>Pas tout à fait.</b> Relis ci-dessus et réessaie : l'explication s'affichera quand tu auras trouvé.</div>`; return; }
    if (a === "next" && LC) { if (LC.k < LC.e.lec.length - 1) { LC.k++; pLecon(box, LC.e, true); } else { lset("lec." + LC.e.n, 0); const E = LC.e; LC = null; passLec(E); pLecFin(box, E); } scrollTo(0, 0); return; }
    if (a === "prev" && LC) { LC.k--; pLecon(box, LC.e, true); scrollTo(0, 0); return; }
    if (a === "skip") { const E = ETAPES[+b.dataset.n - 1]; passLec(E); pEtape(box, E); return; }
    if (a === "ind") { const x = EXI[A.xo], w = box.querySelector("[data-r=ind]"), n = w.children.length; w.insertAdjacentHTML("beforeend", `<p class="lp-hint"><b>Indice ${n + 1}</b> · ${md(x.ind[n])}</p>`); lset("ind." + x.id, n + 1); if (n + 1 >= x.ind.length) b.remove(); else b.textContent = `Indice ${n + 2} / ${x.ind.length}`; return; }
    if (a === "main") { P().main = b.dataset.m; save(); box.querySelectorAll("[data-a=main]").forEach(o => o.setAttribute("aria-pressed", o.dataset.m === main())); return; }
    if (a === "play") { const v = b.closest(".py-v"), old = v.querySelector("iframe"); if (old) { old.remove(); b.textContent = "▶ Regarder"; return; } v.insertAdjacentHTML("afterbegin", `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1${+b.dataset.s ? "&start=" + b.dataset.s : ""}" title="Vidéo" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`); b.textContent = "Fermer la vidéo"; return; }
    if (a === "seen") { const v = b.closest(".py-v"), k = v.dataset.v, p = P(); if (p.vid[k]) delete p.vid[k]; else p.vid[k] = today(); save(); v.classList.toggle("seen", !!P().vid[k]); b.textContent = P().vid[k] ? "Vue ✓" : "Je l'ai vue"; return; }
    if (a === "copy") { copy(LC.e.lec[LC.k].code, b, "Copier"); return; }
    if (a === "doc") { copy(PJI[A.pj].doc[1], b, "Copier"); return; }
    if (a === "mine") { copy(box.__ed ? box.__ed.code : "", b, "Copier mon code"); return; }
    if (a === "err") { const t = box.querySelector("[data-r=err]").value.trim(); box.querySelector("[data-r=eo]").innerHTML = t ? errHTML(t.split("\n").filter(l => l.trim()).reverse().find(l => /Error|not found|environment|refused|denied/i.test(l)) ? (t.split("\n").filter(l => l.trim()).reverse().find(l => /Error|not found|environment|refused|denied/i.test(l)) + " " + ((t.match(/line \d+/g) || []).pop() || "")) : t) : `<p class="mute">Colle d'abord ton message d'erreur.</p>`; }
  });
  document.addEventListener("change", e => {
    const box = document.getElementById("lpPython"); if (!box || !box.contains(e.target) || e.target.dataset.pj == null) return;
    const p = PJI[args().a.pj]; if (!p) return; const all = P().pj, r = all[p.id] = O(all[p.id]); r.e = O(r.e); const was = pjOk(p);
    if (e.target.checked) r.e[e.target.dataset.pj] = today(); else delete r.e[e.target.dataset.pj];
    if (pjOk(p) && !was) r.d = today(); if (!pjOk(p)) delete r.d; if (pjOk(p) && p.ap >= 8) raise(p.id === "scan" ? "r1" : "y3", 2); save();
    box.querySelector("[data-r=n]").textContent = pjN(p) + " / " + p.et.length;
  });

  /* ---------- affichage ---------- */
  function render() {
    if (stopNow) stopNow();
    const box = document.getElementById("lpPython"); if (!box) return; const {h, a} = args(); if (h !== "python") { box.querySelectorAll("iframe").forEach(f => f.remove()); return; }
    box.__ed = null; const e = ETAPES[+(a.et || a.le) - 1];
    if (a.le && e) pLecon(box, e); else if (a.et && e) pEtape(box, e); else if (a.xo && EXI[a.xo]) pExo(box, EXI[a.xo]); else if (a.pj && PJI[a.pj]) pProjet(box, PJI[a.pj]);
    else ({ex: pExs, pj: pPjs, vid: pVid, libre: pLibre, aide: pAide}[a.s] || pHome)(box);
    if (a.xo || a.le || a.s === "libre") loadPy().catch(() => {});
  }

  /* ---------- l'accueil ---------- */
  function card() {
    const c = document.getElementById("pyCard"); if (!c) return; c.hidden = main() !== "py"; if (c.hidden) return; const n = next(), pr = projNow();
    c.innerHTML = `<h3>🐍 python</h3>${n ? `<p class="t">${esc(n.t)}</p><p class="mute">${n.e ? "Étape " + n.e.n + " · " + esc(n.e.t) + " · " : ""}environ ${n.min} min</p><a class="btn primary full" href="${n.h}">${done() ? "Continuer" : "Commencer"}</a>` : `<p class="t">Parcours terminé, bravo !</p>`}${pr && n && n.k !== "pj" ? `<a class="btn full" href="#python?pj=${pr.id}">Projet : ${esc(pr.t)}</a>` : ""}${bar(done(), total())}<p class="mute" style="margin:0;font-size:14px">${done()} / ${total()} · <a href="#python">Voir tout le parcours</a> · <a href="#python?s=libre">Bac à sable</a></p>`;
  }
  function step() {
    card(); if (main() !== "py") return null;
    const p = P(), t = today(), did = Object.values(p.lec).includes(t) || Object.values(p.ex).includes(t) || Object.values(p.pj).some(x => Object.values(O(O(x).e)).includes(t));
    const nEx0 = Object.values(p.ex).filter(d => d === t).length, n = next();
    if (!n && !did) return null;
    return {done: did, t: "🐍 Ton Python du jour", d: did ? "Fait aujourd'hui" + (nEx0 ? " : " + nEx0 + " exercice" + (nEx0 > 1 ? "s" : "") + " réussi" + (nEx0 > 1 ? "s" : "") : "") + "." + (n ? " La suite : **" + n.t + "**." : "") : "**" + n.t + "** · environ " + n.min + " min.", a: n ? "<a class=\"btn" + (did ? "" : " primary") + "\" href=\"" + n.h + "\">" + (did ? "Continuer" : "Commencer") + "</a>" : ""};
  }
  /* le texte de la séance du jour quand Python est le langage principal (0 = dimanche) */
  const PLAN = {cours: ["1 h de Python (leçon et exercices), puis ton bilan de la semaine", "Python : la leçon du moment", "Python : deux ou trois exercices", "30 min de C, puis 1 h sur ton projet Python", "Python : les exercices qui restent", null, "2 h 30 sur ton projet Python, puis 30 min de C"],
    vacances: ["Bilan de la semaine", "2 h de Python (leçon et exercices), 2 h sur ton projet Python", "2 h de Python (leçon et exercices), 2 h sur ton projet Python", "2 h de Python, 1 h 30 sur ton projet, 30 min de C", "2 h de Python (leçon et exercices), 2 h sur ton projet Python", "2 h de Python (leçon et exercices), 2 h sur ton projet Python", "1 h 30 sur ton projet Python, 30 min de C"]};
  window.LPPython = {render, main, done, total, next, plan: (m, d) => main() === "py" ? (PLAN[m === "vacances" ? "vacances" : "cours"][d] || null) : null, cDay: d => main() !== "py" || d === 3 || d === 6, nEx: () => EXS.filter(exOk).length, totEx: EXS.length, _t: {verify, explain, dry, EXS, ETAPES, PROJETS, loadPy}};
  const L = B(); if (L.first) { L.first.push(step); if (L.rerender) L.rerender(); }
  addEventListener("hashchange", render);
  render();
})();
