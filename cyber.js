/* Labo 42 · Labo cyber : des défis de sécurité simulés (crypto, journaux, web, réseau), une boîte à outils
   et un entraîneur de calcul réseau. Tout se passe dans l'appli : aucun vrai système n'est visé. */
(function () {
  "use strict";
  const B = () => window.L42 || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const md = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const rich = s => String(s || "").split(/\n\n+/).map(b => { const L = b.split("\n"); if (L.every(l => /^- /.test(l))) return "<ul>" + L.map(l => "<li>" + md(l.slice(2)) + "</li>").join("") + "</ul>"; return "<p>" + L.map(md).join("<br>") + "</p>"; }).join("");
  const P = () => { const S = B().S; if (!S) return {}; if (!S.plus || typeof S.plus !== "object") S.plus = {}; return S.plus; };
  const CT = () => { const p = P(); if (!p.ctf || typeof p.ctf !== "object") p.ctf = {}; if (!p.ctf.ok) p.ctf.ok = {}; return p.ctf; };
  const NT = () => { const p = P(); if (!p.net || typeof p.net !== "object") p.net = {ok: 0, tot: 0, serie: 0, best: 0}; return p.net; };
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const args = () => { const [h, q] = location.hash.slice(1).split("?"); const a = {}; (q || "").split("&").forEach(kv => { const i = kv.indexOf("="); if (i > 0) a[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); }); return {h, a}; };
  const save = () => { if (B().touch) B().touch(); };

  /* ---------- outils ---------- */
  const norm = s => String(s || "").replace(/\s+/g, "").toUpperCase();
  async function sha(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join(""); }
  const bytesTxt = a => { try { return new TextDecoder("utf-8", {fatal: false}).decode(new Uint8Array(a)); } catch (e) { return String.fromCharCode.apply(null, a); } };
  const hexBytes = s => { const t = String(s).replace(/0x/gi, "").replace(/[^0-9a-f]/gi, ""); if (t.length % 2) throw new Error("Nombre impair de chiffres hexadécimaux"); const o = []; for (let i = 0; i < t.length; i += 2) o.push(parseInt(t.slice(i, i + 2), 16)); return o; };
  const cesar = (t, k) => String(t).replace(/[A-Za-z]/g, c => { const a = c <= "Z" ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - a + k + 260) % 26 + a); });
  const TOOLS = {
    b64d: ["Base64 → texte", async s => { let r; try { r = atob(s.replace(/\s/g, "")); } catch (e) { throw new Error("ce n'est pas du Base64 valide"); } return bytesTxt(Array.from(r, c => c.charCodeAt(0))); }],
    b64e: ["Texte → Base64", async s => { const b = new TextEncoder().encode(s); let x = ""; b.forEach(v => { x += String.fromCharCode(v); }); return btoa(x); }],
    hex: ["Hexadécimal → texte", async s => bytesTxt(hexBytes(s))],
    bin: ["Binaire → texte", async s => { const g = s.trim().split(/\s+/); if (!g.every(x => /^[01]{1,8}$/.test(x))) throw new Error("Écris des groupes de 8 bits séparés par des espaces"); return bytesTxt(g.map(x => parseInt(x, 2))); }],
    ces: ["César : décaler de k", async (s, k) => cesar(s, Number(k) || 0)],
    ces25: ["César : les 25 décalages", async s => Array.from({length: 25}, (_, i) => String(i + 1).padStart(2, " ") + " : " + cesar(s, i + 1)).join("\n")],
    xor: ["XOR (entrée en hexa, clé en hexa)", async (s, k) => { const d = hexBytes(s), key = hexBytes(k || "00"); if (!key.length) throw new Error("Donne une clé, par exemple 2a"); const o = d.map((v, i) => v ^ key[i % key.length]); return bytesTxt(o) + "\n\n(en hexa : " + o.map(v => v.toString(16).padStart(2, "0")).join(" ") + ")"; }],
    sha: ["SHA-256 d'un texte", async s => sha(s)],
    url: ["Décoder une URL (%27…)", async s => decodeURIComponent(s.replace(/\+/g, " "))]
  };
  function mountTools(el) {
    el.innerHTML = `<div class="cy-tools"><label class="cy-l" for="cyTi">Entrée</label><textarea id="cyTi" class="cy-in" spellcheck="false" autocapitalize="off"></textarea>
      <div class="cy-row"><select id="cyTo" class="cy-sel" aria-label="Opération">${Object.entries(TOOLS).map(([k, v]) => `<option value="${k}">${esc(v[0])}</option>`).join("")}</select><input id="cyTk" class="cy-key" placeholder="clé" aria-label="Clé ou décalage"></div>
      <button type="button" class="btn primary full" data-t="go">Transformer</button><pre class="cy-out" data-t="out" aria-live="polite">Le résultat s'affiche ici.</pre></div>`;
    const sel = el.querySelector("#cyTo"), key = el.querySelector("#cyTk");
    const upd = () => { key.hidden = !["ces", "xor"].includes(sel.value); key.placeholder = sel.value === "ces" ? "décalage, ex. -3" : "clé hexa, ex. 2a"; };
    sel.addEventListener("change", upd); upd();
    el.querySelector("[data-t=go]").addEventListener("click", async () => { const out = el.querySelector("[data-t=out]"); try { out.textContent = await TOOLS[sel.value][1](el.querySelector("#cyTi").value, key.value); out.classList.remove("err"); } catch (e) { out.textContent = "Impossible : " + (e.message || "entrée invalide"); out.classList.add("err"); } });
  }

  /* ---------- données des défis ---------- */
  const AUTH = `Dec 18 02:58:03 srv-web sshd[2210]: Accepted publickey for eliott from 192.168.1.10 port 50122 ssh2
Dec 18 03:12:41 srv-web sshd[2291]: Failed password for root from 203.0.113.77 port 41102 ssh2
Dec 18 03:12:44 srv-web sshd[2291]: Failed password for root from 203.0.113.77 port 41102 ssh2
Dec 18 03:12:48 srv-web sshd[2293]: Failed password for invalid user test from 203.0.113.77 port 41130 ssh2
Dec 18 03:12:53 srv-web sshd[2295]: Failed password for invalid user oracle from 203.0.113.77 port 41162 ssh2
Dec 18 03:13:02 srv-web sshd[2297]: Failed password for admin from 203.0.113.77 port 41190 ssh2
Dec 18 03:13:07 srv-web sshd[2297]: Failed password for admin from 203.0.113.77 port 41190 ssh2
Dec 18 03:13:15 srv-web sshd[2301]: Failed password for invalid user ubuntu from 198.51.100.23 port 52011 ssh2
Dec 18 03:13:31 srv-web sshd[2303]: Failed password for admin from 203.0.113.77 port 41244 ssh2
Dec 18 03:13:52 srv-web sshd[2305]: Failed password for admin from 203.0.113.77 port 41270 ssh2
Dec 18 03:14:10 srv-web sshd[2307]: Failed password for admin from 203.0.113.77 port 41301 ssh2
Dec 18 03:14:27 srv-web sshd[2309]: Accepted password for admin from 203.0.113.77 port 41333 ssh2
Dec 18 03:14:28 srv-web sshd[2309]: pam_unix(sshd:session): session opened for user admin by (uid=0)
Dec 18 03:15:02 srv-web sudo:    admin : TTY=pts/1 ; PWD=/home/admin ; USER=root ; COMMAND=/usr/bin/cat /etc/shadow
Dec 18 03:16:40 srv-web sshd[2309]: Received disconnect from 203.0.113.77 port 41333:11: disconnected by user`;
  const ACCESS = `192.168.1.10 - - [19/Dec/2026:10:02:11 +0100] "GET / HTTP/1.1" 200 5120 "-" "Mozilla/5.0"
192.168.1.10 - - [19/Dec/2026:10:02:12 +0100] "GET /style.css HTTP/1.1" 200 1830 "-" "Mozilla/5.0"
198.51.100.66 - - [19/Dec/2026:10:05:40 +0100] "GET /produits.php?id=3 HTTP/1.1" 200 2048 "-" "sqlmap/1.8"
198.51.100.66 - - [19/Dec/2026:10:05:41 +0100] "GET /produits.php?id=3%27 HTTP/1.1" 500 312 "-" "sqlmap/1.8"
198.51.100.66 - - [19/Dec/2026:10:05:43 +0100] "GET /produits.php?id=3%20OR%201=1 HTTP/1.1" 200 48210 "-" "sqlmap/1.8"
198.51.100.66 - - [19/Dec/2026:10:05:47 +0100] "GET /produits.php?id=3%20UNION%20SELECT%20login,pass%20FROM%20users HTTP/1.1" 200 3301 "-" "sqlmap/1.8"
192.168.1.25 - - [19/Dec/2026:10:06:02 +0100] "GET /contact.php HTTP/1.1" 200 1422 "-" "Mozilla/5.0"
192.168.1.25 - - [19/Dec/2026:10:06:30 +0100] "POST /contact.php HTTP/1.1" 302 0 "-" "Mozilla/5.0"`;
  const SOURCE = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Club robotique du lycée</title>
</head>
<body>
  <h1>Club robotique</h1>
  <p>Réunion tous les mercredis à 14 h, salle B12.</p>
  <!-- TODO avant la mise en ligne : retirer le code d'accès à l'espace admin -->
  <!-- FLAG{LE_CODE_SOURCE_EST_PUBLIC} -->
  <p>Contact : club.robotique@exemple.fr</p>
</body>
</html>`;
  const C = [
    {id: "k1", cat: "Crypto", t: "César, décalage connu", pts: 10, fmt: "FLAG{…}",
      en: "Ce message a été chiffré avec le chiffre de César : chaque lettre a été décalée de **3 rangs vers la droite** dans l'alphabet (A devient D). Les accolades et les _ n'ont pas bougé. Déchiffre-le.", data: "IODJ{FHVDU_HVW_WURS_IDFLOH}",
      h: ["b21f812c0850e4cec31a0d28f9cc1c0b96deafdfa995339ce049a84ef0b79830"],
      ind: ["Pour déchiffrer, on fait le chemin inverse : chaque lettre recule de 3 rangs.", "I recule de 3 : H, G, F. Le message commence donc par F… Continue à la main ou avec la boîte à outils (César, décalage -3)."],
      wu: "Tu as fait le travail du destinataire, qui connaît la clé (le décalage). Le chiffre de César date de l'Antiquité ; aujourd'hui il sert seulement à apprendre. La leçon « Crypto » t'explique ce qu'on utilise à la place."},
    {id: "k2", cat: "Crypto", t: "Base64", pts: 10, fmt: "FLAG{…}",
      en: "On a trouvé ce texte dans un fichier de configuration. Les lettres, chiffres, + et / et le = final sont la signature d'un encodage très courant sur le web. Retrouve le message d'origine.", data: "RkxBR3tCQVNFNjRfTl9FU1RfUEFTX1VOX0NISUZGUkVNRU5UfQ==",
      h: ["3ef8acac28f55f20d8f142bbacb054c99d0959f515591b390fb3ab9bd38b0aff"],
      ind: ["C'est du Base64 : il ne demande aucune clé.", "Dans ton terminal Ubuntu : `echo \"le texte\" | base64 -d`. Ou la boîte à outils : Base64 → texte."],
      wu: "Base64 transforme n'importe quelles données en texte simple, pour les transporter (pièces jointes d'e-mails, images dans une page). Ce n'est **pas** un chiffrement : tout le monde peut le décoder. Un mot de passe « caché » en Base64 n'est pas protégé du tout."},
    {id: "k3", cat: "Crypto", t: "Hexadécimal", pts: 10, fmt: "FLAG{…}",
      en: "Un outil d'analyse affiche des octets en hexadécimal (base 16). Chaque paire de chiffres est un caractère ASCII. Lis le message.", data: "46 4c 41 47 7b 48 45 58 41 5f 42 41 53 45 5f 31 36 7d",
      h: ["ea88e9470b8e44c13fa01afa826202acd80c7f17aa1b585d099f74d16fba6ce1"],
      ind: ["46 en hexadécimal, c'est 4 × 16 + 6 = 70 en décimal. Et 70 dans la table ASCII, c'est F.", "Dans le terminal : `man ascii` affiche la table avec les valeurs hexadécimales. Ou la boîte à outils : Hexadécimal → texte."],
      wu: "L'hexadécimal est partout en sécurité : adresses mémoire, empreintes, contenu des paquets réseau, fichiers binaires. Un octet s'écrit toujours avec 2 chiffres hexadécimaux, de 00 à ff."},
    {id: "k4", cat: "Crypto", t: "En binaire", pts: 10, fmt: "FLAG{…}",
      en: "Le même principe, en base 2 : chaque groupe de 8 bits est un octet, donc un caractère.", data: "01000110 01001100 01000001 01000111 01111011 01001111 01000011 01010100 01000101 01010100 01111101",
      h: ["8d8c89efa465b4b69ab65204e85994aac7b9f585a39ae3b5c276884936c6c4f5"],
      ind: ["Chaque bit vaut, de gauche à droite : 128, 64, 32, 16, 8, 4, 2, 1. Additionne ceux qui valent 1.", "01000110 = 64 + 4 + 2 = 70, c'est F. Continue, ou utilise la boîte à outils : Binaire → texte."],
      wu: "Tout, dans un ordinateur, finit en bits. Savoir convertir à la main binaire, décimal et hexadécimal est indispensable pour le réseau (masques, adresses) et pour la mémoire en C."},
    {id: "k5", cat: "Crypto", t: "César, clé inconnue", pts: 20, fmt: "FLAG{…}",
      en: "Encore César, mais cette fois personne ne te donne le décalage. Tu sais seulement que le message commence par FLAG.", data: "QWLR{QZCNP_MCFEP}",
      h: ["41d30582b4242a2f0a38664fd13d164f9909d9dc9fc39b66c1376ee2c2d8243c"],
      ind: ["Il n'y a que 25 décalages possibles : tu peux tous les essayer.", "Ou plus malin : de combien faut-il décaler F pour obtenir Q ? C'est la clé.", "La boîte à outils a une opération « César : les 25 décalages »."],
      wu: "Essayer toutes les clés possibles, c'est une attaque par **force brute**. Elle marche quand il y a peu de clés. Tu as peut-être aussi utilisé un **texte clair connu** (le début FLAG) : c'est comme ça qu'Enigma a été cassée pendant la Seconde Guerre mondiale. Pour te protéger : beaucoup de clés possibles, et aucun texte prévisible."},
    {id: "k6", cat: "Crypto", t: "XOR et texte connu", pts: 30, fmt: "FLAG{…}",
      en: "Ces octets ont été chiffrés avec XOR et une clé d'**un seul octet**, répétée sur tout le message. Le message clair commence par FLAG. Trouve la clé, puis déchiffre.", data: "6c 66 6b 6d 51 72 65 78 75 6f 7e 75 7e 6f 72 7e 6f 75 69 65 64 64 7f 57",
      h: ["e2fd5da3e06e21e356f4d36987cb492d40126f8cde577e0a49336b8f497eff54"],
      ind: ["XOR a une propriété magique : si chiffré = clair XOR clé, alors clé = clair XOR chiffré.", "Le premier caractère clair est F, soit 0x46. Le premier octet chiffré est 0x6c. Calcule 0x46 XOR 0x6c, bit à bit.", "Avec la clé trouvée, utilise la boîte à outils : XOR, avec les octets en entrée et la clé en hexa."],
      wu: "Tu viens de faire une **attaque à texte clair connu**. XOR est utilisé partout en cryptographie, mais une clé courte et répétée le rend fragile : connaître quelques caractères du message suffit pour retrouver la clé. Les vrais chiffrements (AES) utilisent des clés longues et ne se répètent jamais de façon exploitable."},
    {id: "k7", cat: "Crypto", t: "Attaque par dictionnaire", pts: 20, fmt: "le mot de passe",
      en: "Tu analyses une base de données volée (dans un exercice !). Le mot de passe d'un compte est stocké sous forme d'empreinte SHA-256, sans sel. Les attaquants testent d'abord les mots de passe les plus courants. Lequel de cette liste est le bon ?\n\nCandidats : azerty, 123456, motdepasse, soleil2024, chocolat, football, iloveyou, marseille13", data: "2f2c8085714a37fe1f0846a983ee28ac6ad19e54b37653e787969050be838b29",
      h: ["0e12490009272e46a85d3a25dc85744b31d2ae000fccc8ca250c5ede4449023c"],
      ind: ["On ne peut pas « inverser » un hash. Mais on peut hacher chaque candidat et comparer.", "Boîte à outils : SHA-256 d'un texte. Ou dans le terminal : `echo -n \"azerty\" | sha256sum`. Le -n est important."],
      wu: "C'est exactement ce que font les outils comme John the Ripper ou Hashcat, avec des listes de millions de mots de passe réels issus de fuites. D'où trois règles : des mots de passe longs et uniques (une phrase de passe, ou un gestionnaire de mots de passe) ; côté serveur, un **sel** différent pour chaque compte ; et des fonctions lentes comme bcrypt ou Argon2."},
    {id: "j1", cat: "Journaux", t: "Qui attaque le serveur SSH ?", pts: 10, fmt: "une adresse IP",
      en: "Tu es analyste SOC. Voici un extrait du journal d'authentification (`/var/log/auth.log`) d'un serveur Linux, la nuit dernière. Une adresse IP tente de deviner des mots de passe en boucle. Laquelle ?", data: AUTH,
      h: ["0c25434b09c62046f88142b1412b949ea7e9bc61479d71b2b74ab8dbc3d2d946"],
      ind: ["Cherche les lignes « Failed password ». Après « from », il y a l'adresse IP de celui qui essaie.", "Une IP qui échoue une fois peut être une faute de frappe. Une IP qui échoue dix fois en deux minutes, c'est une attaque."],
      wu: "Une **attaque par force brute** sur SSH : un robot essaie des comptes courants (root, admin, test…) avec des mots de passe courants. Sur un vrai serveur, tu la verrais avec `grep \"Failed password\" /var/log/auth.log`. Parades : interdire la connexion par mot de passe (clés SSH uniquement), interdire root, et bloquer automatiquement les IP qui insistent (fail2ban)."},
    {id: "j2", cat: "Journaux", t: "Quel compte est tombé ?", pts: 10, fmt: "un nom de compte",
      en: "Même journal. Malheureusement, l'attaque a fini par réussir. Sur quel compte l'attaquant s'est-il connecté ?", data: AUTH,
      h: ["835d6dc88b708bc646d6db82c853ef4182fabbd4a8de59c213f2b5ab3ae7d9be"],
      ind: ["Une connexion réussie s'écrit « Accepted ». Il y en a deux : laquelle vient de l'IP de l'attaquant ?"],
      wu: "Après une série d'échecs, un « Accepted » depuis la même IP est le signal d'alarme n°1 : le mot de passe a été deviné. Le compte doit être bloqué immédiatement, son mot de passe changé, et le serveur examiné."},
    {id: "j3", cat: "Journaux", t: "L'heure de l'intrusion", pts: 20, fmt: "HH:MM:SS",
      en: "Pour la chronologie de l'incident, à quelle heure exacte l'attaquant s'est-il connecté ? Et regarde ce qu'il a fait juste après : ça devrait t'inquiéter.", data: AUTH,
      h: ["e4e32331aa35e8af3eb484064090df8782ad70adeefb4c59329c639e0780c170"],
      ind: ["L'heure est au début de chaque ligne, juste après la date.", "Prends la ligne « Accepted password for admin »."],
      wu: "Une **chronologie** précise est la base de toute réponse à incident. Et juste après, l'attaquant a lancé `sudo cat /etc/shadow` : il a lu le fichier qui contient les empreintes de **tous** les mots de passe du serveur, pour les casser tranquillement chez lui (souviens-toi du défi « Attaque par dictionnaire »). Conclusion : tous les mots de passe de ce serveur doivent être changés."},
    {id: "j4", cat: "Journaux", t: "Une injection SQL dans les journaux", pts: 20, fmt: "un chemin, ex. /page.php",
      en: "Voici le journal d'un serveur web (`access.log`). Quelqu'un utilise un outil automatique pour tester une injection SQL. Quelle page est visée ?", data: ACCESS,
      h: ["70624fd8b5dbf94737cf3f4dbfe1ea515f40031d913497d46a2d7eaa8648c3a4", "ed7c32ddf71cd3a21e6aa392f2052b5e9062019feb7cde0a430c8c5bf3f3a5c7"],
      ind: ["`%27` est une apostrophe encodée dans une URL, et `%20` un espace. La boîte à outils sait décoder une URL.", "Regarde aussi le nom du logiciel à la fin des lignes suspectes, et la taille de la réponse : pourquoi passe-t-elle soudain à 48210 octets ?"],
      wu: "Quatre indices classiques : une apostrophe qui provoque une **erreur 500**, puis `OR 1=1` qui fait renvoyer **toute** la table (réponse énorme), puis `UNION SELECT login,pass FROM users` pour voler les comptes, le tout signé par `sqlmap`, un outil d'attaque automatique. Côté défense : requêtes préparées dans le code, et un pare-feu applicatif (WAF) qui bloque ces motifs."},
    {id: "b1", cat: "Web", t: "Le code source", pts: 10, fmt: "FLAG{…}", sim: "src",
      en: "Le site du club robotique a l'air tout simple. Mais le développeur a peut-être oublié quelque chose dans la page.",
      h: ["f83babe76ae41814be0646eac58bbfce1f810337b6b2594ae6fd0ae91f191531"],
      ind: ["Ce que le navigateur affiche n'est qu'une partie de ce qu'il a reçu.", "Regarde le code source de la page : sur PC, Ctrl + U ; ici, le bouton « Code source »."],
      wu: "Tout ce qui est envoyé au navigateur est lisible : HTML, commentaires, JavaScript, CSS. Les développeurs oublient régulièrement des commentaires, des clés d'API ou des adresses internes dans leurs pages. Règle : aucun secret côté client, jamais."},
    {id: "b2", cat: "Web", t: "Le fichier des robots", pts: 20, fmt: "FLAG{…}", sim: "robots",
      en: "La Boutique Tech cache quelque chose. Les sites indiquent aux robots des moteurs de recherche les pages à ne pas indexer, dans un fichier au nom bien connu, à la racine du site. Trouve la page cachée. Tu peux taper une adresse dans la barre du mini-navigateur.",
      h: ["f3bd453758052f2af84fa8aa35a8539bdd18c049bf26d042af71d3dab0be4768"],
      ind: ["Le fichier s'appelle robots.txt. Tape /robots.txt dans la barre d'adresse.", "« Disallow » liste les pages que les robots ne doivent pas visiter… ce qui les rend très visibles pour un humain curieux."],
      wu: "robots.txt est une simple politesse pour les moteurs de recherche : il ne protège rien. Pire, il sert d'index des pages sensibles. La reconnaissance d'un site commence presque toujours par ce fichier. Une page privée doit être protégée par une vraie authentification."},
    {id: "b3", cat: "Web", t: "Le cookie trop bavard", pts: 20, fmt: "FLAG{…}", sim: "cookie",
      en: "Ce site garde ton rôle dans un cookie. L'espace admin te refuse l'accès. Les outils de développement de ton navigateur (F12 sur PC) permettent de lire et de modifier les cookies : ici, ils sont simulés sous la page.",
      h: ["2d8cfd620ee86a8adb1c260df2b17d89b543b65a4f9034b1a55b112a6b3ba81f"],
      ind: ["Lis les cookies : l'un d'eux décide de ce que tu as le droit de voir.", "Change sa valeur, puis recharge la page. Quel rôle aurait un administrateur ?"],
      wu: "Le cookie est stocké chez le client : l'utilisateur peut le modifier comme il veut. Un serveur qui décide des droits d'après une valeur fournie par le client a un **contrôle d'accès cassé**, la faille n°1 du classement OWASP Top 10 (édition 2021). Le serveur doit garder lui-même les droits, et le cookie ne contenir qu'un identifiant de session aléatoire."},
    {id: "b4", cat: "Web", t: "Connexion sans mot de passe", pts: 30, fmt: "FLAG{…}", sim: "sqli",
      en: "Ce formulaire de connexion construit sa requête SQL en collant ce que tu tapes. Pour t'aider, la requête envoyée à la base s'affiche à chaque essai. Connecte-toi en admin sans connaître son mot de passe.",
      h: ["c9bf2039040a894943a85e05bd67ad645bf2acf0f82d80d10dfb3f5af4b7aa92"],
      ind: ["Tape une apostrophe dans le champ identifiant et regarde la requête : ton apostrophe ferme le texte.", "En SQL, `--` transforme toute la fin de la ligne en commentaire. Que devient la vérification du mot de passe ?", "Autre méthode : une condition toujours vraie, comme `'1'='1'`, ajoutée avec OR."],
      wu: "C'est l'injection SQL de la leçon « Failles web ». Ton texte a été pris pour du code SQL. La parade n'est pas de filtrer les apostrophes, mais d'utiliser des **requêtes préparées** : la requête et les données voyagent séparément, et les données ne peuvent plus jamais devenir du code."},
    {id: "b5", cat: "Web", t: "Le moteur de recherche bavard", pts: 30, fmt: "FLAG{…}", sim: "xss",
      en: "Ce moteur de recherche réaffiche ce que tu tapes dans sa page de résultats. Montre qu'il est vulnérable au XSS : fais-lui afficher du code JavaScript qui serait exécuté chez chaque visiteur. (Ici les scripts sont désactivés : rien ne s'exécute vraiment.)",
      h: ["8b6001320dff6b9116567790f295feef6a4e4e5ebf91ad57710d5f5d2f8bd0ce"],
      ind: ["Commence par chercher <b>test</b> : le mot s'affiche-t-il en gras ? Si oui, tes balises sont interprétées.", "Une balise `<script>` contient du JavaScript. Une image avec un attribut `onerror` aussi."],
      wu: "Un **XSS réfléchi** : le site recolle ta recherche dans sa page sans l'échapper. Un attaquant envoie à sa victime un lien piégé ; en l'ouvrant, le script s'exécute avec les droits de la victime et peut voler son cookie de session. Parade : échapper toute donnée avant de l'afficher (`<` devient `&lt;`), comme dans l'exercice 13 du Studio web."},
    {id: "n1", cat: "Réseau", t: "Lire un scan", pts: 10, fmt: "un numéro de port",
      en: "Tu as scanné **ton propre** serveur avec nmap. Quel port ouvert faut-il fermer en priorité, parce que son service fait passer les identifiants et les mots de passe en clair sur le réseau ?", data: "$ nmap 192.168.1.20\nNmap scan report for 192.168.1.20\nPORT     STATE  SERVICE\n22/tcp   open   ssh\n23/tcp   open   telnet\n80/tcp   open   http\n443/tcp  open   https\n3306/tcp closed mysql",
      h: ["535fa30d7e25dd8a49f1536779734ec8286108d115da5045d77f3b4185d8f790"],
      ind: ["Lequel de ces services date d'avant le chiffrement généralisé, et a été remplacé par SSH ?"],
      wu: "Telnet (port 23) transmet tout en clair : quelqu'un qui écoute le réseau lit les mots de passe. On le remplace par SSH (22). Le port 80 mérite aussi un œil : il devrait seulement rediriger vers HTTPS (443). Règle du défenseur : chaque port ouvert doit avoir une bonne raison de l'être."},
    {id: "n2", cat: "Réseau", t: "La poignée de main", pts: 20, fmt: "un numéro de port",
      en: "Voici les paquets capturés pendant le scan d'une machine de ton labo. Quel port est **ouvert** ?", data: "10.0.0.5:40112 → 10.0.0.9:21     [SYN]\n10.0.0.9:21     → 10.0.0.5:40112 [RST, ACK]\n10.0.0.5:40113 → 10.0.0.9:80     [SYN]\n10.0.0.9:80     → 10.0.0.5:40113 [RST, ACK]\n10.0.0.5:40114 → 10.0.0.9:443    [SYN]\n                  (aucune réponse)\n10.0.0.5:40115 → 10.0.0.9:8080   [SYN]\n10.0.0.9:8080   → 10.0.0.5:40115 [SYN, ACK]\n10.0.0.5:40115 → 10.0.0.9:8080   [ACK]",
      h: ["6c237681e70921603a306be9a1a5d9833fce5c1e268f52b1650970eaad0dce21"],
      ind: ["Souviens-toi de la leçon « IP, ports et TCP » : que répond une machine quand le port est fermé ? Et quand il est ouvert ?"],
      wu: "SYN-ACK : le port est **ouvert**. RST : il est **fermé**. Pas de réponse du tout : il est **filtré**, un pare-feu jette les paquets sans rien dire (c'est le cas du 443 ici). Ton scanner de ports devra faire la différence entre ces trois cas."},
    {id: "n3", cat: "Réseau", t: "Le bon sous-réseau", pts: 20, fmt: "une adresse IP",
      en: "Un serveur a l'adresse 192.168.10.200 avec un masque /26. Quelle est l'adresse de son réseau ? (Bonus pour toi : le poste 192.168.10.130/26 est-il dans le même réseau ?)",
      h: ["6a4e8ba475984c0e49e48045b80d4926144223789150519c6ddad4eff2c0b7b0"],
      ind: ["/26, c'est 26 bits pour le réseau : 24 pour les trois premiers octets, et 2 de plus dans le dernier.", "Avec 2 bits de réseau dans le dernier octet, il y a des blocs de 256 / 4 = 64 adresses : 0, 64, 128, 192. Dans quel bloc tombe 200 ?"],
      wu: "Le masque /26 découpe le dernier octet en blocs de 64. 200 est dans le bloc 192 à 255 : réseau 192.168.10.192, broadcast 192.168.10.255. Le poste .130 est dans le bloc 128 à 191 : un autre réseau, il ne peut pas parler au serveur sans passer par un routeur. Entraîne-toi avec l'onglet Calcul réseau."}
  ];
  const CI = {}; C.forEach(c => { CI[c.id] = c; });
  const CATS = ["Crypto", "Journaux", "Web", "Réseau"];
  const RANKS = [[0, "Curieux"], [30, "Apprenti"], [100, "Analyste junior"], [200, "Analyste"], [300, "Expert du labo"]];
  const solved = id => !!CT().ok[id];
  const points = () => C.filter(c => solved(c.id)).reduce((s, c) => s + c.pts, 0);
  const rank = p => RANKS.filter(r => p >= r[0]).pop()[1];

  /* ---------- les mini-sites simulés ---------- */
  const SITE = {
    "/": "<h1>Boutique Tech</h1><p>Bienvenue ! Nos promotions de fin d'année arrivent bientôt.</p><p><a>Produits</a> · <a>Contact</a></p>",
    "/robots.txt": {txt: "User-agent: *\nDisallow: /admin/\nDisallow: /coffre-fort-2026/"},
    "/admin/": {code: 403, html: "<h1>403 Interdit</h1><p>Accès réservé.</p>"},
    "/coffre-fort-2026/": "<h1>Coffre-fort</h1><p>Sauvegardes internes, ne pas publier.</p><p><b>FLAG{ROBOTS_TXT_NE_PROTEGE_RIEN}</b></p>"
  };
  const frame = html => `<iframe class="cy-page" sandbox="" title="Page simulée" srcdoc="${esc("<!DOCTYPE html><meta charset=utf-8><style>body{font-family:system-ui,sans-serif;margin:14px;color:#111;background:#fff}</style>" + html)}"></iframe>`;
  function mountSim(el, c) {
    const bar = (url, extra) => `<div class="cy-br"><span class="cy-dots"><i></i><i></i><i></i></span>${extra || `<span class="cy-url">${esc(url)}</span>`}</div>`;
    if (c.sim === "src") {
      el.innerHTML = `<div class="cy-win">${bar("http://club-robotique.exemple/")}<div data-s="v">${frame(SOURCE.replace(/<!--[\s\S]*?-->/g, ""))}</div></div><button type="button" class="btn" data-s="src">Code source</button>`;
      el.querySelector("[data-s=src]").addEventListener("click", e => { const v = el.querySelector("[data-s=v]"), on = e.target.dataset.on !== "1"; e.target.dataset.on = on ? "1" : "0"; e.target.textContent = on ? "Revenir à la page" : "Code source"; v.innerHTML = on ? `<pre class="cy-pre">${esc(SOURCE)}</pre>` : frame(SOURCE.replace(/<!--[\s\S]*?-->/g, "")); });
    } else if (c.sim === "robots") {
      el.innerHTML = `<div class="cy-win">${bar("", `<form class="cy-go" data-s="f"><span class="cy-url">boutique.exemple</span><input data-s="p" value="/" aria-label="Chemin de la page" autocapitalize="off" spellcheck="false"><button class="btn">Aller</button></form>`)}<div data-s="v"></div></div>`;
      const go = () => { let p = el.querySelector("[data-s=p]").value.trim() || "/"; if (!p.startsWith("/")) p = "/" + p; if (p.length > 1 && !p.endsWith("/") && !/\.\w+$/.test(p) && SITE[p + "/"]) p += "/"; const pg = SITE[p], v = el.querySelector("[data-s=v]");
        if (!pg) v.innerHTML = `<p class="cy-st">404 · introuvable</p>` + frame("<h1>404</h1><p>Cette page n'existe pas.</p>");
        else if (pg.txt) v.innerHTML = `<p class="cy-st">200 · text/plain</p><pre class="cy-pre">${esc(pg.txt)}</pre>`;
        else if (pg.code) v.innerHTML = `<p class="cy-st">${pg.code} · interdit</p>` + frame(pg.html);
        else v.innerHTML = `<p class="cy-st">200 · OK</p>` + frame(pg); };
      el.querySelector("[data-s=f]").addEventListener("submit", e => { e.preventDefault(); go(); }); go();
    } else if (c.sim === "cookie") {
      const ck = {role: "visiteur", session: "3f9a2c71e0"};
      const page = () => ck.role.trim().toLowerCase() === "admin" ? "<h1>Espace administrateur</h1><p>Bienvenue, administrateur.</p><p><b>FLAG{NE_JAMAIS_CROIRE_LE_CLIENT}</b></p>" : "<h1>Espace membre</h1><p>Bonjour, visiteur.</p><p style='color:#b00'>L'espace admin est réservé aux administrateurs.</p>";
      el.innerHTML = `<div class="cy-win">${bar("https://club-membres.exemple/espace")}<div data-s="v">${frame(page())}</div></div>
        <div class="cy-dev"><p class="cy-st">outils de développement › stockage › cookies</p>${Object.keys(ck).map(k => `<label class="cy-ck"><span>${k}</span><input data-k="${k}" value="${esc(ck[k])}" autocapitalize="off" spellcheck="false"></label>`).join("")}<button type="button" class="btn" data-s="r">Recharger la page</button></div>`;
      el.querySelector("[data-s=r]").addEventListener("click", () => { el.querySelectorAll("[data-k]").forEach(i => { ck[i.dataset.k] = i.value; }); el.querySelector("[data-s=v]").innerHTML = frame(page()); });
    } else if (c.sim === "sqli") {
      el.innerHTML = `<div class="cy-win">${bar("https://intranet.exemple/connexion")}<form class="cy-form" data-s="f"><label>Identifiant<input data-s="u" autocapitalize="off" spellcheck="false" autocomplete="off"></label><label>Mot de passe<input data-s="p" autocapitalize="off" spellcheck="false" autocomplete="off"></label><button class="btn primary">Se connecter</button></form><div data-s="v"></div></div>`;
      el.querySelector("[data-s=f]").addEventListener("submit", e => { e.preventDefault();
        const u = el.querySelector("[data-s=u]").value, p = el.querySelector("[data-s=p]").value;
        const q = "SELECT * FROM users WHERE login = '" + u + "' AND pass = '" + p + "';";
        let who = null; const m = u.match(/^([^']*)'\s*(--|#)/);
        if (m && ["admin", "eliott"].includes(m[1].trim().toLowerCase())) who = m[1].trim().toLowerCase();
        else if (/\bor\b\s+(?:'([^']*)'\s*=\s*'\1'|(\d+)\s*=\s*\2\b)/i.test(q)) who = "admin";
        el.querySelector("[data-s=v]").innerHTML = `<p class="cy-st">requête envoyée à la base</p><pre class="cy-pre">${esc(q)}</pre>` + (who ? `<p class="cy-win-ok">✓ Connecté en tant que <b>${esc(who)}</b>.${who === "admin" ? " Message du système : <b>FLAG{REQUETES_PREPAREES}</b>" : " Pas assez : c'est le compte admin qu'il te faut."}</p>` : /'/.test(u + p) && !who ? `<p class="cy-win-ko">Erreur SQL ou identifiants incorrects. Regarde bien où tombent les apostrophes dans la requête.</p>` : `<p class="cy-win-ko">Identifiants incorrects.</p>`); });
    } else if (c.sim === "xss") {
      el.innerHTML = `<div class="cy-win">${bar("https://cherche.exemple/")}<form class="cy-go" data-s="f"><input data-s="q" placeholder="Rechercher…" autocapitalize="off" spellcheck="false" autocomplete="off"><button class="btn">Chercher</button></form><div data-s="v"></div></div>`;
      el.querySelector("[data-s=f]").addEventListener("submit", e => { e.preventDefault();
        const q = el.querySelector("[data-s=q]").value, v = el.querySelector("[data-s=v]");
        const js = /<\s*script|\bon\w+\s*=|javascript:/i.test(q), tag = /<\s*[a-z]/i.test(q);
        v.innerHTML = `<p class="cy-st">cherche.exemple/?q=${esc(encodeURIComponent(q))}</p>` + frame("<h1>Résultats</h1><p>Résultats pour : " + q + "</p><p>Aucun résultat.</p>")
          + (js ? `<p class="cy-win-ok">⚠ Ton code JavaScript a été inséré tel quel dans la page. Si les scripts étaient activés, il s'exécuterait chez chaque personne qui ouvre ce lien. Message du système : <b>FLAG{ECHAPPER_LES_SORTIES}</b></p>` : tag ? `<p class="cy-win-ko">Tes balises sont interprétées : la page est vulnérable. Essaie maintenant d'y glisser du JavaScript.</p>` : ""); });
    }
  }

  /* ---------- calcul réseau ---------- */
  const ip2n = s => s.split(".").reduce((a, x) => a * 256 + Number(x), 0);
  const n2ip = n => [24, 16, 8, 0].map(b => Math.floor(n / Math.pow(2, b)) % 256).join(".");
  const maskN = n => n === 0 ? 0 : (Math.pow(2, 32) - Math.pow(2, 32 - n));
  const net = (ip, n) => { const b = Math.pow(2, 32 - n); return Math.floor(ip / b) * b; };
  const bin8 = v => v.toString(2).padStart(8, "0");
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const rip = () => { const t = rnd(0, 2); return t === 0 ? ip2n("10." + rnd(0, 255) + "." + rnd(0, 255) + "." + rnd(1, 254)) : t === 1 ? ip2n("172." + rnd(16, 31) + "." + rnd(0, 255) + "." + rnd(1, 254)) : ip2n("192.168." + rnd(0, 255) + "." + rnd(1, 254)); };
  const QT = [["mix", "Tout mélanger"], ["masque", "Masque"], ["hotes", "Nombre d'hôtes"], ["reseau", "Adresse réseau"], ["bc", "Broadcast"], ["meme", "Même réseau ?"]];
  function explainBlock(ip, n) {
    const m = maskN(n), k = Math.floor(n / 8), mo = n2ip(m).split(".").map(Number), io = n2ip(ip).split(".").map(Number);
    const lines = ["Masque /" + n + " = " + n2ip(m) + " : " + n + " bits à 1, puis " + (32 - n) + " bits à 0.", "En binaire : " + mo.map(bin8).join(".")];
    if (n % 8 === 0) lines.push("Le masque s'arrête pile entre deux octets : on garde les " + (n / 8) + " premiers octets, et les autres valent 0 pour le réseau, 255 pour le broadcast.");
    else { const bl = 256 - mo[k], x = io[k], lo = Math.floor(x / bl) * bl; lines.push("L'octet qui compte est le n° " + (k + 1) + " (masque " + mo[k] + ") : les réseaux avancent par blocs de 256 − " + mo[k] + " = " + bl + ".", "Dans ton adresse, cet octet vaut " + x + " : il tombe dans le bloc " + lo + " à " + (lo + bl - 1) + "."); }
    lines.push("Réseau : " + n2ip(net(ip, n)) + " · broadcast : " + n2ip(net(ip, n) + Math.pow(2, 32 - n) - 1));
    return lines.join("\n");
  }
  function makeQ(t) {
    if (t === "mix") t = QT[rnd(1, QT.length - 1)][0];
    if (t === "masque") { const n = rnd(8, 30); return {q: "Quel est le masque, en notation décimale, d'un réseau en /" + n + " ?", a: [n2ip(maskN(n))], ex: "/" + n + " = " + n + " bits à 1 puis " + (32 - n) + " bits à 0.\nEn binaire : " + n2ip(maskN(n)).split(".").map(x => bin8(+x)).join(".") + "\nChaque groupe de 8 bits donne un nombre : " + n2ip(maskN(n)) + ".", ph: "ex. 255.255.255.0"}; }
    if (t === "hotes") { const n = rnd(16, 30), h = 32 - n, v = Math.pow(2, h) - 2; return {q: "Combien d'adresses peut-on donner à des machines dans un réseau en /" + n + " ?", a: [String(v)], ex: "32 − " + n + " = " + h + " bits pour les machines, soit 2^" + h + " = " + Math.pow(2, h) + " adresses.\nOn en retire 2 : l'adresse du réseau (la première) et celle de broadcast (la dernière).\n" + Math.pow(2, h) + " − 2 = " + v + ".", ph: "un nombre"}; }
    if (t === "reseau" || t === "bc") { const n = rnd(16, 30), ip = rip(), r = net(ip, n), b = r + Math.pow(2, 32 - n) - 1; return {q: "Quelle est l'adresse " + (t === "bc" ? "de broadcast" : "du réseau") + " de " + n2ip(ip) + "/" + n + " ?", a: [n2ip(t === "bc" ? b : r)], ex: explainBlock(ip, n), ph: "ex. 192.168.1.0"}; }
    const n = rnd(20, 29), ip = rip(), same = Math.random() < 0.5, base = net(ip, n), size = Math.pow(2, 32 - n);
    let ip2 = same ? base + rnd(1, size - 2) : (base + size + rnd(1, size - 2)) % Math.pow(2, 32);
    return {q: "En /" + n + ", les adresses " + n2ip(ip) + " et " + n2ip(ip2) + " sont-elles dans le même réseau ? (oui ou non)", a: [same ? "OUI" : "NON"], ex: "Réseau de " + n2ip(ip) + " : " + n2ip(net(ip, n)) + "\nRéseau de " + n2ip(ip2) + " : " + n2ip(net(ip2, n)) + "\n" + (same ? "Mêmes adresses de réseau : même réseau, elles se parlent directement." : "Adresses de réseau différentes : il leur faut un routeur pour se parler.") + "\n\n" + explainBlock(ip, n), ph: "oui ou non"};
  }
  let NQ = {t: "mix", cur: null, done: false};
  function renderNet(box) {
    if (!NQ.cur) NQ.cur = makeQ(NQ.t);
    const s = NT();
    box.innerHTML = `${tabs("net")}<h2 class="h2">calcul réseau</h2><p class="lead">Masques, adresses de réseau, broadcast : le calcul de base de tout ingénieur réseau, et le cœur du titre d'architecte réseau. Les questions sont infinies, et chaque réponse est expliquée en binaire.</p>
      <div class="cy-seg">${QT.map(q => `<button type="button" data-nt="${q[0]}" class="${NQ.t === q[0] ? "on" : ""}">${esc(q[1])}</button>`).join("")}</div>
      <div class="card"><h3>question</h3><p style="font-weight:600;margin:0 0 10px">${esc(NQ.cur.q)}</p><form class="cy-ans" data-n="f"><input data-n="a" placeholder="${esc(NQ.cur.ph)}" autocapitalize="off" autocomplete="off" spellcheck="false" ${NQ.done ? "disabled" : ""}><button class="btn primary" ${NQ.done ? "disabled" : ""}>Valider</button></form><div data-n="fb"></div></div>
      <div class="card"><h3>tes stats</h3><p style="margin:0">${s.ok} bonnes réponses sur ${s.tot} · série en cours : <b>${s.serie}</b> · record : <b>${s.best}</b></p></div>
      <div class="card"><h3>aide-mémoire</h3><pre class="cy-pre">/24  255.255.255.0    blocs de 256  254 machines
/25  255.255.255.128  blocs de 128  126 machines
/26  255.255.255.192  blocs de 64    62 machines
/27  255.255.255.224  blocs de 32    30 machines
/28  255.255.255.240  blocs de 16    14 machines
/29  255.255.255.248  blocs de 8      6 machines
/30  255.255.255.252  blocs de 4      2 machines</pre><p class="mute" style="margin:8px 0 0;font-size:14px">Les valeurs possibles d'un octet de masque : 0, 128, 192, 224, 240, 248, 252, 254, 255. Retiens-les, elles reviennent tout le temps.</p></div>`;
  }

  /* ---------- pages ---------- */
  const CSS = `.cy-tabs{display:flex;gap:6px;margin:4px 0 6px;overflow-x:auto}.cy-tabs a{flex:none;min-height:40px;display:inline-flex;align-items:center;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--soft);color:var(--mute);font:600 13px var(--mono);text-decoration:none}.cy-tabs a.on{border-color:var(--acc);color:var(--acc);background:var(--accd)}
.cy-pre{white-space:pre-wrap;word-break:break-all;font:12.5px/1.55 var(--mono);background:#050806;border:1px solid var(--line);border-radius:8px;padding:10px;margin:8px 0;max-height:340px;overflow:auto;color:#cfe3d4;padding-right:10px}
.cy-ans{display:flex;gap:8px;margin-top:10px}.cy-ans input{flex:1;min-height:46px;background:#050806;border:1px solid var(--line);border-radius:8px;padding:0 12px;color:var(--ink);font:15px var(--mono)}
.cy-fb{margin-top:10px;padding:10px 12px;border-radius:8px;background:var(--soft);border-left:4px solid var(--r)}.cy-fb.ok{border-left-color:var(--acc)}.cy-fb pre{margin:8px 0 0}
.cy-tools{display:grid;gap:8px}.cy-l{font:600 13px var(--mono);color:var(--mute)}.cy-in{width:100%;min-height:90px;background:#050806;border:1px solid var(--line);border-radius:8px;padding:10px;color:var(--ink);font:14px/1.5 var(--mono);resize:vertical}
.cy-row{display:flex;gap:8px}.cy-sel{flex:1;min-height:44px;background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:0 10px;color:var(--ink);font:14px var(--mono)}.cy-key{width:130px;min-height:44px;background:#050806;border:1px solid var(--line);border-radius:8px;padding:0 10px;color:var(--ink);font:14px var(--mono)}
.cy-out{margin:0;min-height:60px}.cy-out.err{color:var(--r)}
.cy-win{border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff;margin:8px 0}.cy-br{display:flex;gap:8px;align-items:center;padding:8px 10px;background:#1b221d;border-bottom:1px solid var(--line)}
.cy-dots{display:flex;gap:4px;flex:none}.cy-dots i{width:9px;height:9px;border-radius:50%;background:#3a4a3f}.cy-url{font:12.5px var(--mono);color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cy-go{display:flex;gap:6px;align-items:center;flex:1;padding:0}.cy-win>.cy-go{padding:10px;background:#fff}.cy-go input{flex:1;min-height:38px;border-radius:6px;border:1px solid #c9d3cc;padding:0 8px;font:14px var(--mono);color:#111;background:#fff}.cy-br .cy-go input{background:#0b0e0c;color:var(--ink);border-color:var(--line)}
.cy-page{display:block;width:100%;height:210px;border:0;background:#fff}.cy-st{margin:0;padding:6px 10px;font:600 12px var(--mono);color:#476152;background:#eef3ef}.cy-win .cy-pre{margin:0;border:0;border-radius:0;max-height:260px}
.cy-dev{border:1px dashed var(--line);border-radius:8px;padding:10px;margin:8px 0}.cy-dev .cy-st{background:none;color:var(--mute);padding:0 0 6px}.cy-ck{display:flex;gap:8px;align-items:center;margin:6px 0;font:600 13px var(--mono)}.cy-ck span{width:70px;color:var(--b)}.cy-ck input{flex:1;min-height:40px;background:#050806;border:1px solid var(--line);border-radius:6px;padding:0 8px;color:var(--ink);font:14px var(--mono)}
.cy-form{display:grid;gap:8px;padding:12px;background:#fff;color:#111}.cy-form label{display:grid;gap:4px;font:600 13px system-ui}.cy-form input{min-height:40px;border:1px solid #c9d3cc;border-radius:6px;padding:0 8px;font:14px var(--mono);color:#111;background:#fff}
.cy-win-ok{margin:0;padding:10px 12px;background:#e7f8ee;color:#0c5a2c;font-size:14px}.cy-win-ko{margin:0;padding:10px 12px;background:#fdecec;color:#8a1c1c;font-size:14px}
.cy-seg{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.cy-seg button{min-height:40px;padding:0 12px;border-radius:8px;border:1px solid var(--line);background:var(--soft);color:var(--mute);font:600 13px var(--mono);cursor:pointer}.cy-seg button.on{border-color:var(--acc);color:var(--acc);background:var(--accd)}
.cy-score{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.cy-score b{font:700 26px var(--mono);color:var(--acc)}
.cy-wu h4{font:700 15px var(--mono);margin:0 0 8px;color:var(--acc)}.cy-wu p{margin:0 0 10px}.cy-fmt{font:500 13px var(--mono);color:var(--mute)}
.cy-tb summary{cursor:pointer;font:600 14px var(--mono);color:var(--mute);min-height:44px;display:flex;align-items:center}`;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  const tabs = on => `<nav class="cy-tabs" aria-label="Labo cyber"><a href="#cyber" class="${on === "defis" ? "on" : ""}">Défis</a><a href="#cyber?c=net" class="${on === "net" ? "on" : ""}">Calcul réseau</a><a href="#cyber?c=outils" class="${on === "outils" ? "on" : ""}">Boîte à outils</a></nav>`;
  function renderList(box) {
    const p = points(), n = C.filter(c => solved(c.id)).length, nx = C.find(c => !solved(c.id));
    box.innerHTML = `${tabs("defis")}<h2 class="h2">labo cyber</h2>
      <p class="lead">Des défis de sécurité dans un environnement simulé, sans risque et légal. Ton but : trouver le « flag », la réponse cachée, avec les bonnes techniques. Après chaque défi, une explication te montre comment on attaque… et comment on se protège.</p>
      <div class="card"><div class="cy-score"><span>${n} / ${C.length} défis · rang <b style="font-size:16px">${esc(rank(p))}</b></span><b>${p} pts</b></div><div class="lp-bar"><i style="width:${Math.round(n / C.length * 100)}%"></i></div>
        ${nx ? `<a class="btn primary full" href="#cyber?c=${nx.id}">${n ? "Défi suivant" : "Premier défi"} : ${esc(nx.t)}</a>` : `<p style="margin:8px 0 0"><b>Labo terminé !</b> Prochaine étape : Root-Me et picoCTF (projet P65 de la Route Cyber).</p>`}</div>
      <div class="card"><h3>les règles</h3><p style="margin:0">Ici, tout est simulé : tu peux tout essayer. Dans la vraie vie, ces techniques ne s'utilisent que sur tes propres machines ou avec une autorisation écrite. Les leçons <a href="#lecons?lc=s1">Crypto</a>, <a href="#lecons?lc=s2">Failles web</a> et <a href="#lecons?lc=r1">IP, ports et TCP</a> t'expliquent ce qu'il faut savoir avant.</p></div>
      ${CATS.map(cat => `<h4 class="lp-gh">${esc(cat)}</h4><div class="lp-list">${C.filter(c => c.cat === cat).map(c => { const d = solved(c.id), now = nx && nx.id === c.id; return `<a class="lp-it${d ? " done" : ""}${now ? " next" : ""}" href="#cyber?c=${c.id}"><span class="n">${d ? "✓" : c.pts}</span><span><b>${esc(c.t)}</b><small>${d ? "Résolu" : c.pts + " points"}</small></span><span class="ch">›</span></a>`; }).join("")}</div>`).join("")}`;
  }
  function renderC(box, id) {
    const c = CI[id]; if (!c) { renderList(box); return; }
    const d = solved(c.id), i = C.indexOf(c), nx = C.slice(i + 1).find(x => !solved(x.id)) || C.find(x => !solved(x.id) && x.id !== c.id);
    const hn = Math.min((CT().hints || {})[c.id] || 0, c.ind.length);
    box.innerHTML = `${tabs("defis")}<a class="lp-back" href="#cyber">← Tous les défis</a><p class="kick" style="margin:4px 0">${esc(c.cat)} · ${c.pts} points${d ? " · résolu ✓" : ""}</p><h2 class="h2" style="margin-top:0">${esc(c.t)}</h2>
      <div class="card">${rich(c.en)}${c.data ? `<pre class="cy-pre">${esc(c.data)}</pre><button type="button" class="btn" data-c="copy">Copier</button>` : ""}${c.sim ? `<div data-c="sim"></div>` : ""}</div>
      <div class="card"><h3>ta réponse</h3><p class="cy-fmt" style="margin:0">Format attendu : ${esc(c.fmt)}</p><form class="cy-ans" data-c="f"><input data-c="a" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="${esc(c.fmt)}"><button class="btn primary">Valider</button></form><div data-c="fb">${d ? `<div class="cy-fb ok"><b>✓ Défi résolu.</b></div>` : ""}</div>
        <div data-c="hints">${c.ind.slice(0, hn).map((x, k) => `<p class="lp-hint"><b>Indice ${k + 1}</b> · ${md(x)}</p>`).join("")}</div>${hn < c.ind.length ? `<button type="button" class="btn" data-c="hint">Indice ${hn + 1}/${c.ind.length}</button>` : ""}</div>
      <details class="card cy-tb"><summary>Boîte à outils</summary><div data-c="tools"></div></details>
      <div data-c="wu">${d ? wuHTML(c, nx) : ""}</div>`;
    if (c.sim) mountSim(box.querySelector("[data-c=sim]"), c);
    mountTools(box.querySelector("[data-c=tools]"));
  }
  const wuHTML = (c, nx) => `<div class="card cy-wu"><h3>ce que tu viens de faire</h3><p>${md(c.wu)}</p>${nx ? `<a class="btn primary full" href="#cyber?c=${nx.id}">Défi suivant : ${esc(nx.t)}</a>` : `<a class="btn full" href="#cyber">Tous les défis</a>`}</div>`;
  function render() {
    const box = document.getElementById("lpCyber"); if (!box) return;
    const {h, a} = args(); if (h !== "cyber") return;
    if (a.c === "net") renderNet(box);
    else if (a.c === "outils") { box.innerHTML = `${tabs("outils")}<h2 class="h2">boîte à outils</h2><p class="lead">Les transformations de base des défis : décoder du Base64, de l'hexadécimal ou du binaire, tester les décalages de César, appliquer un XOR, calculer une empreinte SHA-256. Les pros utilisent le même genre d'outil (CyberChef).</p><div class="card" data-c="tools"></div>`; mountTools(box.querySelector("[data-c=tools]")); }
    else if (a.c) renderC(box, a.c);
    else renderList(box);
  }

  document.addEventListener("click", e => {
    const box = document.getElementById("lpCyber"); if (!box || !box.contains(e.target)) return;
    const b = e.target.closest("[data-c],[data-nt],[data-n]"); if (!b) return;
    const {a} = args(), c = CI[a.c];
    if (b.dataset.nt) { NQ = {t: b.dataset.nt, cur: null, done: false}; renderNet(box); return; }
    if (b.dataset.n === "next") { NQ.cur = makeQ(NQ.t); NQ.done = false; renderNet(box); const i = box.querySelector("[data-n=a]"); if (i) i.focus(); return; }
    if (!c) return;
    if (b.dataset.c === "copy" && navigator.clipboard) { navigator.clipboard.writeText(c.data).then(() => { b.textContent = "Copié ✓"; }, () => {}); return; }
    if (b.dataset.c === "hint") { const ct = CT(); if (!ct.hints) ct.hints = {}; ct.hints[c.id] = Math.min((ct.hints[c.id] || 0) + 1, c.ind.length); save(); renderC(box, c.id); const hs = box.querySelector("[data-c=hints]"); if (hs && hs.lastElementChild) hs.lastElementChild.scrollIntoView({block: "nearest"}); }
  });
  document.addEventListener("submit", async e => {
    const box = document.getElementById("lpCyber"); if (!box || !box.contains(e.target)) return;
    const f = e.target;
    if (f.dataset.n === "f") { e.preventDefault(); if (NQ.done) return;
      const v = norm(f.querySelector("[data-n=a]").value); if (!v) return;
      const ok = NQ.cur.a.includes(v), s = NT(); s.tot++; if (ok) { s.ok++; s.serie++; s.best = Math.max(s.best, s.serie); } else s.serie = 0; NQ.done = true;
      const fb = `<div class="cy-fb${ok ? " ok" : ""}"><b>${ok ? "✓ Exact !" : "Raté. La bonne réponse : " + esc(NQ.cur.a[0].toLowerCase())}</b><pre class="cy-pre">${esc(NQ.cur.ex)}</pre><button type="button" class="btn primary full" data-n="next">Question suivante</button></div>`;
      save(); renderNet(box); box.querySelector("[data-n=fb]").innerHTML = fb; box.querySelector("[data-n=fb]").scrollIntoView({block: "nearest", behavior: "smooth"}); return; }
    if (f.dataset.c !== "f") return;
    e.preventDefault();
    const c = CI[args().a.c]; if (!c) return;
    const raw = f.querySelector("[data-c=a]").value, v = norm(raw); if (!v) return;
    const tries = [v]; if (!/^FLAG\{/.test(v) && /FLAG/.test(c.fmt)) tries.push("FLAG{" + v + "}");
    let ok = false; for (const t of tries) { if (c.h.includes(await sha(t))) { ok = true; break; } }
    const fb = box.querySelector("[data-c=fb]");
    if (!ok) { fb.innerHTML = `<div class="cy-fb"><b>Ce n'est pas ça.</b> Vérifie le format attendu${c.ind.length ? ", ou prends un indice" : ""}.</div>`; return; }
    const ct = CT(); if (!ct.ok[c.id]) { ct.ok[c.id] = today(); save(); }
    const i = C.indexOf(c), nx = C.slice(i + 1).find(x => !solved(x.id)) || C.find(x => !solved(x.id));
    fb.innerHTML = `<div class="cy-fb ok"><b>✓ Bravo, c'est le bon flag ! +${c.pts} points.</b></div>`;
    box.querySelector("[data-c=wu]").innerHTML = wuHTML(c, nx);
    box.querySelector("[data-c=wu]").scrollIntoView({block: "start", behavior: "smooth"});
  });

  window.LPCyber = {C, render, done: () => C.filter(c => solved(c.id)).length, total: C.length, points};
  addEventListener("hashchange", render);
  render();
})();
