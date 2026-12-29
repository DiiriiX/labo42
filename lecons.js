/* Labo 42 · Leçons guidées : des cours pas à pas, une idée par écran, des questions pour vérifier,
   puis un exercice à faire sur le PC. Aussi : la leçon du jour, l'aide « Je bloque » et les métiers de la cyber. */
(function () {
  "use strict";
  const B = () => window.L42 || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const md = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const rich = s => String(s || "").split(/\n\n+/).map(b => { const L = b.split("\n");
    if (L.every(l => /^- /.test(l))) return "<ul>" + L.map(l => "<li>" + md(l.slice(2)) + "</li>").join("") + "</ul>";
    if (L.every(l => /^\d+\. /.test(l))) return "<ol>" + L.map(l => "<li>" + md(l.replace(/^\d+\. /, "")) + "</li>").join("") + "</ol>";
    return "<p>" + L.map(md).join("<br>") + "</p>"; }).join("");
  const P = () => { const S = B().S; if (!S) return {}; if (!S.plus || typeof S.plus !== "object") S.plus = {}; return S.plus; };
  const LC = () => { const p = P(); if (!p.lec || typeof p.lec !== "object") p.lec = {}; return p.lec; };
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const LSK = "labo42.plus.";
  const lget = k => { try { return JSON.parse(localStorage.getItem(LSK + k)); } catch (e) { return null; } };
  const lset = (k, v) => { try { localStorage.setItem(LSK + k, JSON.stringify(v)); } catch (e) {} };
  const args = () => { const [h, q] = location.hash.slice(1).split("?"); const a = {}; (q || "").split("&").forEach(kv => { const i = kv.indexOf("="); if (i > 0) a[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); }); return {h, a}; };
  const shuffle = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LVN = ["Pas vu", "Je reconnais", "Je reproduis", "J’applique", "J’explique"];

  /* Format d'un écran : {h, p, code, note} pour expliquer ; {h, q:{…}} pour une question ; {h, p, studio:{…}} pour essayer.
     La bonne réponse d'une question est toujours la première : l'ordre est mélangé à l'affichage. */
  const LECONS = [
    {id: "a1", nt: "a1", dom: "Méthode", t: "Apprendre à découper un problème", dur: 10,
      intro: "La compétence n°1 d'un développeur : transformer un problème flou en petites étapes faciles.",
      ec: [
        {h: "Le piège du débutant", p: "Face à un exercice, on a envie d'écrire tout le code d'un coup. Résultat : 30 erreurs, et aucune idée d'où elles viennent.\n\nLes pros font l'inverse : ils avancent à tout petits pas, et vérifient chaque pas. Cette leçon te donne leur méthode, en 4 étapes."},
        {h: "Étape 1 : comprendre", p: "Avant de toucher au clavier, reformule l'énoncé avec tes mots. Qu'est-ce qui **entre** (les données) ? Qu'est-ce qui doit **sortir** (le résultat) ? Puis fais un exemple **à la main**, sur papier.\n\nExemple : « compter les voyelles d'un mot ». Entrée : un mot. Sortie : un nombre. À la main, pour `salut` : s non, a oui (1), l non, u oui (2), t non. Résultat : 2."},
        {h: "Étape 2 : écrire le plan en français", p: "Ce que tu as fait à la main, écris-le en phrases simples, une action par ligne. C'est du **pseudo-code** :", code: "compteur = 0\npour chaque lettre du mot :\n    si la lettre est une voyelle :\n        ajouter 1 au compteur\nafficher le compteur", note: "Chaque ligne du plan deviendra une ou deux lignes de code. Si tu n'arrives pas à écrire le plan, ce n'est pas le langage qui te bloque : c'est le problème. Reviens à l'étape 1."},
        {h: "Vérifie", q: {q: "Tu dois écrire un programme qui affiche le plus grand de 3 nombres. Par quoi commences-tu ?", ch: ["Faire 2 ou 3 exemples à la main, sur papier", "Chercher le code sur internet", "Écrire tout le programme, puis compiler", "Demander la solution à une IA"], ex: "Les exemples faits à la main te montrent la méthode : comparer le premier au deuxième, garder le plus grand, puis le comparer au troisième. Ensuite seulement, tu codes."}},
        {h: "Étape 3 : coder par petits morceaux", p: "Code une seule ligne du plan, compile, teste. Puis la suivante. Si une erreur apparaît, tu sais qu'elle vient des 2 ou 3 lignes que tu viens d'écrire.\n\nAstuce : affiche tes variables (`printf` en C, `print` en Python, `console.log` en JavaScript) pour voir ce qui se passe vraiment à chaque tour de boucle. Tu les enlèveras à la fin."},
        {h: "Étape 4 : tester les cas limites", p: "Ton programme marche avec `salut` ? Teste maintenant les cas bizarres : un mot vide, un mot sans voyelle, un mot en MAJUSCULES, un mot très long.\n\nLa plupart des bugs se cachent dans ces **cas limites**. En cybersécurité, c'est exactement ce que cherchent les attaquants : l'entrée à laquelle personne n'a pensé."},
        {h: "Vérifie", q: {q: "Ton programme qui compte les voyelles marche avec « salut ». Quel test est le plus utile ensuite ?", ch: ["Un mot vide, puis un mot en MAJUSCULES", "« bonjour »", "« salut » une deuxième fois", "Aucun, il marche déjà"], ex: "« bonjour » ressemble trop à « salut » : il ne t'apprendra rien. Le mot vide et les majuscules sont des cas limites : c'est là que les bugs se cachent."}},
        {h: "Quand tu bloques", p: "1. Lis l'erreur **en entier**, en commençant par la première. Le décodeur d'erreurs de l'appli peut la traduire.\n2. Explique ton code à voix haute, ligne par ligne. Souvent, l'erreur saute aux yeux en l'expliquant.\n3. Cherche 20 minutes seul : c'est là que tu apprends le plus.\n4. Ensuite, demande de l'aide avec ton code, l'erreur exacte et ce que tu as essayé. Le bouton « Je bloque » de la page des leçons prépare cette demande pour toi."}
      ],
      quiz: [
        {q: "Qu'est-ce que le pseudo-code ?", ch: ["Le plan du programme, écrit en phrases simples", "Un langage de programmation", "Du code qui contient des bugs", "Du code copié sur internet"]},
        {q: "Tu viens d'écrire 40 lignes d'un coup, et le compilateur affiche 12 erreurs. Qu'aurait-il fallu faire ?", ch: ["Compiler et tester après chaque petit morceau", "Écrire encore plus vite", "Changer de langage", "Ignorer les avertissements"]},
        {q: "Qu'est-ce qu'un cas limite ?", ch: ["Une entrée inhabituelle : vide, énorme, négative…", "Le cas le plus fréquent", "La limite de temps d'un examen", "Une erreur de compilation"]}
      ],
      pr: {t: "Découpe ton prochain exercice", et: ["Prends l'exercice sur lequel tu travailles, par exemple ton testeur de mot de passe.", "Sur papier : écris l'entrée, la sortie, et 3 exemples faits à la main.", "Écris le plan en pseudo-code, une action par ligne.", "Code une seule ligne du plan, compile, teste. Recommence jusqu'au bout.", "Note 3 cas limites et teste-les."], ind: ["Si tu n'arrives pas à faire l'exemple à la main, relis l'énoncé : il te manque une information.", "Une ligne de pseudo-code doit être assez simple pour que tu saches l'écrire directement en code."]}},

    {id: "c6", nt: "c6", dom: "C", t: "C : les chaînes et le caractère nul", dur: 15,
      intro: "Comprendre comment un mot est rangé en mémoire, et à quoi sert le fameux `'\\0'`.",
      ec: [
        {h: "Un char est un petit nombre", p: "En C, un caractère (`char`) est rangé sous forme d'un nombre : son code **ASCII**. `'A'` vaut 65, `'a'` vaut 97, `'0'` vaut 48. C'est pour ça qu'on peut comparer et additionner des caractères.", code: "char c = 'a';\nprintf(\"%c %d\\n\", c, c);   // affiche : a 97\nc = c + 1;\nprintf(\"%c\\n\", c);         // affiche : b"},
        {h: "Vérifie", q: {q: "Que vaut l'expression `'C' - 'A'` ?", ch: ["2", "'B'", "67", "Une erreur"], ex: "Les majuscules se suivent dans la table ASCII : 'A' = 65, 'B' = 66, 'C' = 67. Donc 67 − 65 = 2. C'est la base du chiffrement de César !"}},
        {h: "Une chaîne est un tableau de char", p: "Un mot comme `\"chat\"` est rangé dans des cases qui se suivent, une lettre par case, numérotées à partir de 0. À la fin, le C ajoute une case spéciale : le caractère nul `'\\0'`, de code 0. C'est lui qui dit « le mot s'arrête ici ».", code: "char mot[] = \"chat\";\n\n// case :     0    1    2    3    4\n// contenu : 'c'  'h'  'a'  't'  '\\0'", note: "\"chat\" a 4 lettres mais occupe 5 cases. Oublier la place du '\\0' est l'une des erreurs les plus fréquentes en C."},
        {h: "Vérifie", q: {q: "Combien de cases faut-il au minimum pour ranger \"salut\" ?", ch: ["6", "5", "4", "7"], ex: "5 lettres, plus 1 case pour le '\\0' final : 6."}},
        {h: "Parcourir une chaîne", p: "Le C ne connaît pas la longueur d'une chaîne. Pour la parcourir, on part de la case 0 et on avance case par case, **jusqu'à tomber sur le `'\\0'`**. Voici ce que fait une telle boucle sur `\"abc\"` :", code: "i = 0  →  mot[0] = 'a'   →  on continue\ni = 1  →  mot[1] = 'b'   →  on continue\ni = 2  →  mot[2] = 'c'   →  on continue\ni = 3  →  mot[3] = '\\0'  →  on s'arrête", note: "Quand la boucle s'arrête, regarde i : il vaut 3, exactement le nombre de lettres. Écrire cette boucle, c'est l'exercice ft_strlen : à toi de la coder !"},
        {h: "Lire un mot avec scanf", p: "Pour lire un mot, on utilise `%s`, **sans** `&` devant le nom du tableau : le nom d'un tableau est déjà une adresse.\n\nEt on limite toujours le nombre de lettres lues. Sinon, quelqu'un qui tape trop long écrit en dehors du tableau : c'est un **dépassement de tampon**, l'une des failles les plus célèbres de l'histoire.", code: "char mot[100];\nscanf(\"%99s\", mot);   // 99 lettres au plus, + le '\\0'"},
        {h: "Vérifie", q: {q: "Avec `char mot[100];`, pourquoi écrit-on `%99s` et pas `%100s` ?", ch: ["Pour garder une case pour le '\\0'", "Parce que scanf compte à partir de 1", "Pour aller plus vite", "Ce n'est pas obligatoire"], ex: "99 lettres, plus le '\\0' que scanf ajoute, font 100 cases. Avec %100s, un mot de 100 lettres déborderait d'une case."}},
        {h: "Reconnaître une majuscule ou un chiffre", p: "Comme les lettres se suivent dans la table ASCII, « c est une majuscule » s'écrit avec deux comparaisons : `c >= 'A' && c <= 'Z'`. Même chose pour les chiffres, de `'0'` à `'9'`.\n\nAttention : `'5'` (le caractère, de code 53) n'est pas `5` (le nombre). Dans une chaîne, tu ne trouveras que des caractères."}
      ],
      quiz: [
        {q: "Que va afficher ce code ?", code: "char s[] = \"Hello\";\nprintf(\"%c\", s[1]);", ch: ["e", "H", "l", "1"], ex: "Les cases commencent à 0 : s[0] = 'H', s[1] = 'e'."},
        {q: "Avec `char s[] = \"Hello\";`, que contient s[5] ?", ch: ["'\\0', le caractère nul", "'o'", "Une valeur au hasard", "Rien, le programme plante"], ex: "Hello occupe les cases 0 à 4, et le '\\0' est dans la case 5."},
        {q: "Comment tester si le caractère c est un chiffre ?", ch: ["c >= '0' && c <= '9'", "c >= 0 && c <= 9", "c == '0-9'", "c est un chiffre si c < 10"], ex: "Les chiffres sont des caractères qui se suivent dans la table ASCII, de '0' (48) à '9' (57)."}
      ],
      pr: {t: "Ton testeur de mot de passe, étape 2", et: ["Dans ~/piscine/projets/mdp, lis un mot de passe avec scanf et %99s.", "Compte ses caractères avec une boucle while qui s'arrête au '\\0', sans strlen.", "Affiche le nombre. Teste avec abc (3), puis Bonjour42 (9).", "Ajoute une variable qui passe à 1 dès qu'une majuscule est vue, et affiche-la à la fin."], ind: ["Ton compteur i sert à la fois de numéro de case et de nombre de lettres déjà vues.", "La condition de ta boucle, en français : « tant que la case numéro i n'est pas le caractère nul ».", "N'oublie pas i++ à la fin de chaque tour. Si le programme ne s'arrête plus : Ctrl + C."]}},

    {id: "w1", nt: "w1", dom: "Web", t: "HTML : la structure d'une page", dur: 15,
      intro: "Toutes les pages web sont écrites en HTML. Tu vas écrire la tienne, et la voir s'afficher en direct.",
      ec: [
        {h: "HTML : le squelette du web", p: "**HTML** n'est pas un langage de programmation : il ne calcule rien, il **décrit** le contenu d'une page (un titre, un paragraphe, une image…). Le navigateur lit ce fichier et l'affiche.\n\nChaque élément est entouré de **balises** : une balise ouvrante, et une balise fermante qui a un `/`.", code: "<p>Ceci est un paragraphe.</p>"},
        {h: "La structure d'une page", p: "Un fichier HTML complet a toujours la même forme. Le `<head>` contient les informations sur la page (son titre dans l'onglet, l'encodage des caractères). Le `<body>` contient tout ce qui s'affiche.", code: "<!DOCTYPE html>\n<html lang=\"fr\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>Ma page</title>\n</head>\n<body>\n  <h1>Bonjour !</h1>\n  <p>Ma première page.</p>\n</body>\n</html>"},
        {h: "Vérifie", q: {q: "Dans quelle partie mets-tu le texte qui s'affiche dans la page ?", ch: ["Dans le <body>", "Dans le <head>", "Dans le <title>", "Avant <!DOCTYPE html>"], ex: "Le head décrit la page, le body contient ce qu'on voit. Le title, lui, s'affiche seulement dans l'onglet du navigateur."}},
        {h: "Les balises de base", p: "- `<h1>` à `<h6>` : les titres, du plus important au moins important ;\n- `<p>` : un paragraphe ;\n- `<strong>` : un texte important, affiché en gras ;\n- `<ul>` et `<li>` : une liste à puces, un `<li>` par élément ;\n- `<a href=\"…\">` : un lien ;\n- `<img src=\"…\" alt=\"…\">` : une image. Elle n'a pas de balise fermante, et son `alt` décrit l'image pour ceux qui ne la voient pas."},
        {h: "À toi d'essayer", p: "Écris un titre `<h1>` et une liste `<ul>` d'au moins 2 langages que tu veux apprendre. L'aperçu se met à jour pendant que tu tapes.", studio: {tabs: ["html"], start: {html: "<!-- ton titre -->\n\n<!-- ta liste -->\n"}, checks: [["Un titre <h1> avec du texte", c => c.txt(c.q("h1")).length > 0], ["Une liste <ul> d'au moins 2 éléments <li>", c => c.qa("ul > li").length >= 2]], hints: ["Le titre : `<h1>Mon texte</h1>`.", "La liste : un `<ul>` qui contient plusieurs `<li>`."]}},
        {h: "Les attributs", p: "Une balise peut avoir des **attributs**, écrits dans la balise ouvrante sous la forme `nom=\"valeur\"`. Les plus courants : `href` (l'adresse d'un lien), `src` (le fichier d'une image), `id` (un nom unique dans la page) et `class` (une étiquette pour le CSS).", code: "<a href=\"https://www.root-me.org\" class=\"important\">Root-Me</a>"},
        {h: "Ce qu'en pense la sécurité", p: "Le code HTML d'une page est **public** : n'importe qui peut le lire (Ctrl + U sur PC, ou « Afficher le code source »). Les commentaires `<!-- … -->` aussi !\n\nNe mets jamais un mot de passe ou une information secrète dans une page. Le premier défi Web du Labo cyber repose justement sur cette erreur."}
      ],
      quiz: [
        {q: "Quelle balise crée un lien cliquable ?", ch: ["<a>", "<link>", "<href>", "<url>"], ex: "<link> sert à relier une feuille de style, dans le head. Le lien cliquable, c'est <a>."},
        {q: "À quoi sert l'attribut alt d'une image ?", ch: ["À décrire l'image pour ceux qui ne la voient pas", "À changer sa taille", "À donner l'adresse du fichier", "À la mettre en gras"]},
        {q: "Un commentaire `<!-- … -->` dans une page publiée est…", ch: ["Visible par tous, dans le code source", "Invisible pour tout le monde", "Chiffré par le navigateur", "Supprimé automatiquement"]}
      ],
      pr: {t: "Ta première page sur ton PC", lien: ["Studio web : exercices 1 à 4", "#studio?x=s1"], et: ["Crée un dossier ~/web/ma-page et un fichier index.html (touch index.html).", "Ouvre le dossier dans VS Code (code .) et écris le squelette complet.", "Ajoute un titre, un paragraphe de présentation, une liste et un lien.", "Ouvre la page dans ton navigateur : explorer.exe index.html depuis Ubuntu.", "Fais ensuite les exercices 1 à 4 du Studio web."], ind: ["Si les accents s'affichent mal (Ã©), il manque <meta charset=\"utf-8\"> dans le head.", "Après chaque modification : enregistre (Ctrl + S), puis recharge la page (F5)."]}},

    {id: "r1", nt: "r1", dom: "Réseau", t: "Réseau : adresses IP, ports et TCP", dur: 15,
      intro: "Comment les machines se trouvent et se parlent. C'est la base de ton futur métier, et de ton scanner de ports.",
      ec: [
        {h: "L'adresse IP : l'adresse de la machine", p: "Sur un réseau, chaque machine a une **adresse IP**. En IPv4, elle s'écrit avec 4 nombres de 0 à 255, séparés par des points : `192.168.1.20`. Chaque nombre tient sur un octet (8 bits), soit 32 bits en tout.\n\nCertaines plages sont **privées** (utilisées chez toi, invisibles depuis Internet) : `192.168.x.x`, `10.x.x.x`, et de `172.16.x.x` à `172.31.x.x`. Et `127.0.0.1`, c'est toujours ta propre machine, « localhost »."},
        {h: "Vérifie", q: {q: "Laquelle de ces adresses IPv4 est impossible ?", ch: ["192.168.1.300", "10.0.0.1", "172.16.5.4", "127.0.0.1"], ex: "Chaque nombre tient sur un octet, donc va de 0 à 255. 300 est trop grand."}},
        {h: "Le port : la porte du service", p: "Une machine fait tourner plusieurs services en même temps : un site web, la connexion à distance… Le **port** dit à quel service on s'adresse. C'est un nombre de 0 à 65 535, car il tient sur 16 bits (2^16 = 65 536 valeurs).\n\nLes ports à connaître : 22 (SSH), 23 (Telnet), 53 (DNS), 80 (HTTP), 443 (HTTPS)."},
        {h: "TCP et UDP", p: "Deux façons d'envoyer des données :\n\n- **TCP** est fiable : il établit d'abord une connexion, numérote les paquets et renvoie ceux qui se perdent. Pour le web, SSH, les e-mails.\n- **UDP** est rapide mais sans garantie : il envoie sans vérifier. Pour la vidéo en direct, les jeux en ligne, le DNS."},
        {h: "La poignée de main TCP", p: "Avant d'échanger quoi que ce soit, TCP se connecte en 3 temps :", code: "client  → serveur : SYN       (je voudrais me connecter)\nserveur → client  : SYN-ACK   (d'accord, et toi ?)\nclient  → serveur : ACK       (c'est parti)", note: "Si le port est fermé, la machine répond RST (refusé) au lieu de SYN-ACK. Un scanner de ports se sert exactement de cette différence."},
        {h: "Vérifie", q: {q: "Tu envoies SYN au port 22 d'une machine, et elle répond RST. Que sais-tu ?", ch: ["Le port 22 est fermé", "Le port 22 est ouvert", "La machine est éteinte", "La connexion est chiffrée"], ex: "RST veut dire « refusé » : la machine est allumée et répond, mais rien n'écoute sur ce port. Une machine éteinte, ou un pare-feu qui jette les paquets, ne répondrait rien du tout."}},
        {h: "Pourquoi scanner les ports ?", p: "Un **attaquant** scanne pour trouver les portes d'entrée : chaque port ouvert est un service qui pourrait avoir une faille. Un **défenseur** scanne ses propres machines pour vérifier que seuls les ports nécessaires sont ouverts, puis ferme le reste avec un pare-feu.\n\n**Scanner une machine sans autorisation est interdit.** Entraîne-toi seulement sur ta machine (127.0.0.1), tes machines virtuelles, ou les labos prévus pour ça."}
      ],
      quiz: [
        {q: "Pourquoi y a-t-il 65 536 numéros de port possibles ?", ch: ["Parce qu'un numéro de port tient sur 16 bits", "Parce que c'est une limite de Windows", "Parce qu'il existe 65 536 services connus", "C'est un hasard"]},
        {q: "Quel protocole commence par une poignée de main en 3 étapes ?", ch: ["TCP", "UDP", "IP", "HTML"]},
        {q: "Que désigne l'adresse 127.0.0.1 ?", ch: ["Ta propre machine", "Le serveur de Google", "Ta box Internet", "Une adresse publique"]}
      ],
      pr: {t: "Observe ta machine (étape 1 du scanner de ports)", lien: ["Projet P8 : Scanner de ports", "#projet?p=P8"], et: ["Installe les outils : sudo apt install netcat-openbsd nmap.", "Liste les ports qui écoutent sur ta machine : ss -tln.", "Dans un deuxième terminal, ouvre un port : python3 -m http.server 8000.", "Toque à la porte : nc -zv 127.0.0.1 8000, puis nc -zv 127.0.0.1 8001. Compare les réponses.", "Scanne ta machine : nmap -p 1-10000 127.0.0.1. Puis fais l'entraîneur « Calcul réseau » du Labo cyber."], ind: ["Dans ss -tln : t = TCP, l = les ports en écoute (listening), n = des numéros plutôt que des noms.", "« succeeded », c'est le SYN-ACK reçu. « refused », c'est le RST."]}},

    {id: "c7", nt: "c7", dom: "C", t: "C : les pointeurs, enfin clairs", dur: 15,
      intro: "Adresses, étoiles, et pourquoi une fonction a besoin d'un pointeur pour modifier tes variables.",
      ec: [
        {h: "Chaque variable a une adresse", p: "La mémoire de l'ordinateur est une immense rangée de cases numérotées. Chaque variable occupe une place, et le numéro de cette place est son **adresse**. L'opérateur `&` donne l'adresse d'une variable.", code: "int age = 17;\nprintf(\"%d\\n\", age);    // la valeur : 17\nprintf(\"%p\\n\", &age);   // l'adresse, par exemple 0x7ffd5e8c"},
        {h: "Un pointeur garde une adresse", p: "Un pointeur est une variable qui contient une adresse. On le déclare avec une étoile. Avec l'étoile devant son nom, on accède à la case pointée : on peut la lire **et la modifier**.", code: "int age = 17;\nint *p = &age;          // p contient l'adresse de age\n\nprintf(\"%d\\n\", *p);    // lit la case pointée : 17\n*p = 18;               // écrit dans la case pointée\nprintf(\"%d\\n\", age);   // affiche 18 !", note: "L'étoile a deux sens. Dans une déclaration (int *p), elle dit « p est un pointeur ». Ailleurs (*p), elle veut dire « la case dont p contient l'adresse »."},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "int x = 5;\nint *p = &x;\n*p = *p * 2;\nprintf(\"%d\", x);", ch: ["10", "5", "Une adresse", "Une erreur"], ex: "*p, c'est x. Donc *p = *p * 2 revient à écrire x = x * 2."}},
        {h: "Modifier une variable depuis une fonction", p: "Quand tu appelles une fonction, elle reçoit une **copie** de tes valeurs. Elle ne peut donc pas modifier tes variables… sauf si tu lui donnes leur adresse.", code: "void ajoute_un(int *n)\n{\n\t*n = *n + 1;\n}\n\nint main(void)\n{\n\tint score = 41;\n\n\tajoute_un(&score);\n\tprintf(\"%d\\n\", score);   // 42\n\treturn (0);\n}", note: "C'est tout le principe de l'exercice ft_swap : pour échanger deux variables, la fonction a besoin de leurs adresses."},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "void mise_a_zero(int n)\n{\n\tn = 0;\n}\n\n/* dans main */\nint v = 7;\nmise_a_zero(v);\nprintf(\"%d\", v);", ch: ["7", "0", "Une adresse", "Une erreur de compilation"], ex: "La fonction a reçu une copie de v : elle a mis sa copie à 0, pas le vrai v. Pour modifier v, il faudrait un paramètre int * et l'appel mise_a_zero(&v)."}},
        {h: "Tableaux et pointeurs", p: "Le nom d'un tableau, utilisé seul, est l'adresse de sa première case. Ajouter 1 à un pointeur le fait avancer d'**une case** (pas d'un octet) : `*(p + 1)` est la même chose que `p[1]`.", code: "int t[3] = {10, 20, 30};\nint *p = t;                 // pas de & : t est déjà une adresse\nprintf(\"%d\\n\", *(p + 2));   // 30"},
        {h: "La mémoire, c'est la sécurité", p: "Un pointeur qui pointe au mauvais endroit, c'est un programme qui plante (« segmentation fault »)… ou une faille. Une grande partie des failles les plus graves de l'histoire viennent d'erreurs de mémoire en C.\n\nDeux règles pour commencer : n'utilise jamais un pointeur qui n'a pas reçu d'adresse, et ne lis jamais en dehors d'un tableau."}
      ],
      quiz: [
        {q: "Que donne `&x` ?", ch: ["L'adresse de x", "La valeur de x", "Un pointeur nul", "x multiplié par 2"]},
        {q: "Que va afficher ce code ?", code: "int a = 3;\nint *p = &a;\nint b = *p + 1;\nprintf(\"%d %d\", a, b);", ch: ["3 4", "4 4", "3 3", "4 3"], ex: "*p vaut 3, donc b vaut 4. Et a ne change pas : on a seulement lu la case."},
        {q: "Pour qu'une fonction modifie une variable de main, que faut-il lui passer ?", ch: ["L'adresse de la variable", "La valeur de la variable", "Le nom de la variable entre guillemets", "Rien, c'est impossible en C"]}
      ],
      pr: {t: "Expériences sur ton PC", et: ["Crée pointeurs.c dans ~/piscine/essais.", "Déclare un int, affiche sa valeur avec %d et son adresse avec %p.", "Crée un pointeur vers lui, change la valeur à travers le pointeur, puis affiche la variable.", "Écris une fonction qui met une variable de main à 0 grâce à un pointeur, et vérifie que ça marche.", "Ensuite, attaque l'exercice ft_swap dans Apprendre › Exercices."], ind: ["%p attend une adresse : &ta_variable.", "Le prototype de ta fonction prend un int *, et l'appel lui passe &ta_variable.", "Dans la fonction, n'oublie pas l'étoile pour écrire dans la case pointée."]}},

    {id: "w2", nt: "w2", dom: "Web", t: "CSS : couleurs, sélecteurs et boîtes", dur: 15,
      intro: "Le HTML dit ce qu'il y a dans la page ; le CSS dit à quoi elle ressemble.",
      ec: [
        {h: "Séparer le fond et la forme", p: "Le **CSS** gère l'apparence : couleurs, polices, tailles, marges, disposition. On le sépare du HTML pour pouvoir changer tout le style d'un site sans toucher au contenu. Et ton futur programme C n'aura qu'à écrire le HTML : le CSS fera le reste."},
        {h: "Une règle CSS", p: "Une règle a un **sélecteur** (ce qu'on vise), puis des **propriétés** avec leur valeur, entre accolades. Chaque ligne finit par un point-virgule.", code: "h1 {\n  color: #4ade80;\n  font-size: 32px;\n}"},
        {h: "Relier le CSS à la page", p: "Le CSS s'écrit dans un fichier à part, `style.css`, relié dans le `<head>` du HTML :", code: "<link rel=\"stylesheet\" href=\"style.css\">"},
        {h: "Viser les bons éléments", p: "- `p` vise **tous** les paragraphes ;\n- `.alerte` vise les éléments qui ont `class=\"alerte\"` : le point veut dire « classe » ;\n- `#menu` vise l'élément qui a `id=\"menu\"` : le dièse veut dire « id », unique dans la page."},
        {h: "Vérifie", q: {q: "Quel sélecteur vise tous les éléments qui ont class=\"danger\" ?", ch: [".danger", "#danger", "danger", "*danger"], ex: "Le point vise une classe, le dièse vise un id, et un mot seul vise une balise."}},
        {h: "Le modèle de boîte", p: "Chaque élément est une boîte. De l'intérieur vers l'extérieur : le **contenu**, le `padding` (marge intérieure), la `border` (bordure), puis la `margin` (marge extérieure).", code: ".carte {\n  padding: 16px;\n  border: 1px solid #4ade80;\n  border-radius: 8px;\n  margin: 12px 0;\n}"},
        {h: "À toi d'essayer", p: "Donne une couleur au titre, et un fond coloré seulement au paragraphe qui a la classe `alerte`.", studio: {tabs: ["css", "html"], start: {html: "<h1>Rapport de sécurité</h1>\n<p class=\"alerte\">Port 23 ouvert : Telnet transmet tout en clair.</p>\n<p>Port 22 : SSH, chiffré.</p>\n", css: "/* tes règles ici */\n"}, checks: [["Le titre a une couleur", c => { const k = c.cs(c.q("h1")).color; return k !== "rgb(17, 17, 17)" && k !== "rgb(0, 0, 0)"; }], ["Le paragraphe .alerte a un fond coloré", c => !c.tr(c.cs(c.q(".alerte")).backgroundColor)], ["L'autre paragraphe n'a pas ce fond", c => { const p = c.qa("p"); return p.length > 1 && c.cs(p[1]).backgroundColor !== c.cs(c.q(".alerte")).backgroundColor; }]], hints: ["Pour le titre : `h1 { color: … }`.", "Pour viser la classe : `.alerte { background: … }`, avec un point."]}},
        {h: "Couleurs, unités et erreurs", p: "Les couleurs s'écrivent avec un nom (`tomato`), en hexadécimal (`#4ade80`) ou en `rgb(74, 222, 128)`. Les tailles se donnent en `px` (pixels), en `%` ou en `rem` (par rapport à la taille du texte).\n\nUne erreur en CSS ne casse rien : la règle fautive est juste ignorée. Si un style ne s'applique pas, cherche un `;` ou une `}` oubliés. Sur PC, F12 te montre les règles appliquées à chaque élément."}
      ],
      quiz: [
        {q: "Comment relie-t-on le fichier style.css à une page ?", ch: ["Dans le <head>, avec <link rel=\"stylesheet\" href=\"style.css\">", "Dans le <body>, avec <style.css>", "Avec <a href=\"style.css\">", "Il est relié automatiquement"]},
        {q: "De l'intérieur vers l'extérieur, l'ordre du modèle de boîte est :", ch: ["contenu, padding, border, margin", "margin, border, padding, contenu", "padding, margin, border, contenu", "border, padding, margin, contenu"]},
        {q: "Ton style ne s'applique pas. Que vérifies-tu d'abord ?", ch: ["Un ; ou une } oubliés, et le nom du sélecteur", "Que ton ordinateur est assez puissant", "Que le HTML est écrit en majuscules", "Rien : le CSS est aléatoire"]}
      ],
      pr: {t: "Mets ta page en forme", lien: ["Studio web : exercices 5 à 7", "#studio?x=s5"], et: ["Dans ~/web/ma-page, crée style.css et relie-le dans le head de index.html.", "Choisis une police et une couleur de fond pour body.", "Donne une couleur à tes titres.", "Transforme un bloc en carte avec padding, border et border-radius.", "Recharge la page après chaque règle pour voir l'effet."], ind: ["Si rien ne change, vérifie le nom du fichier dans href, et qu'il est dans le même dossier que index.html.", "F12, puis clic sur un élément : tu vois toutes les règles CSS qui s'y appliquent."]}},

    {id: "s1", nt: "s1", dom: "Sécurité", t: "Crypto : encoder, chiffrer, hacher", dur: 15,
      intro: "Trois mots que tout le monde confond. Un pro de la cyber, jamais.",
      ec: [
        {h: "Trois mots à ne pas confondre", p: "- **Encoder** : changer la forme d'un message pour le transporter, comme Base64. Pas de clé : tout le monde peut décoder.\n- **Chiffrer** : rendre un message illisible sans une **clé** secrète, comme César ou AES. Avec la clé, on retrouve le message.\n- **Hacher** : calculer une empreinte de taille fixe, comme SHA-256. On ne peut pas revenir en arrière."},
        {h: "Vérifie", q: {q: "« cGFzc3dvcmQ= » est du Base64. Est-ce une bonne façon de cacher un mot de passe ?", ch: ["Non : n'importe qui peut le décoder, sans clé", "Oui, c'est du chiffrement", "Oui, si personne ne connaît Base64", "Oui, grâce au = final"], ex: "Base64 est un encodage, pas un chiffrement. Ce texte se décode en « password »."}},
        {h: "Le chiffrement symétrique", p: "Une seule clé sert à chiffrer et à déchiffrer. César en est l'ancêtre : décaler chaque lettre de 3. Il ne vaut plus rien, car il n'y a que 25 clés possibles : on les essaie toutes en une seconde. C'est une attaque par **force brute**.\n\nAujourd'hui, on utilise AES, avec des clés de 128 ou 256 bits : bien trop de possibilités pour les essayer toutes."},
        {h: "Le chiffrement asymétrique", p: "Deux clés liées : une **publique**, que tout le monde peut avoir, et une **privée**, que toi seul gardes. Ce que l'une chiffre, seule l'autre peut le déchiffrer.\n\nC'est ce qui permet à ton navigateur d'échanger une clé secrète avec un site qu'il n'a jamais rencontré : c'est le début de HTTPS. Tes clés SSH fonctionnent aussi comme ça."},
        {h: "Vérifie", q: {q: "Avec le chiffrement asymétrique, quelle clé dois-tu garder secrète ?", ch: ["La clé privée", "La clé publique", "Les deux", "Aucune"], ex: "La clé publique est faite pour être donnée à tout le monde. La clé privée, jamais."}},
        {h: "Le hachage", p: "Une fonction de hachage transforme n'importe quel texte en une empreinte de taille fixe. Changer une seule lettre change toute l'empreinte, et on ne peut pas retrouver le texte à partir de l'empreinte.", code: "$ echo -n \"bonjour\" | sha256sum\n2cb4b1431b84ec15d35ed83bb927e27e8967d75f4bcd9cc4b25c8d879ae23e18\n$ echo -n \"Bonjour\" | sha256sum\n9172e8eec99f144f72eca9a568759580edadb2cfd154857f07e657569493bc44"},
        {h: "Et les mots de passe ?", p: "Un site sérieux ne garde jamais ton mot de passe : il garde son empreinte. À la connexion, il hache ce que tu tapes et compare.\n\nMais si un attaquant vole les empreintes, il peut hacher des millions de mots de passe courants et comparer : c'est l'attaque par **dictionnaire**. D'où les règles : des mots de passe longs et uniques et, côté serveur, des fonctions lentes et « salées » comme bcrypt ou Argon2. Jamais MD5."}
      ],
      quiz: [
        {q: "Quelle opération est irréversible ?", ch: ["Le hachage", "Le chiffrement", "L'encodage Base64", "La compression"]},
        {q: "Pourquoi le chiffre de César est-il facile à casser ?", ch: ["Il n'y a que 25 clés possibles : on les essaie toutes", "Parce qu'il utilise Base64", "Parce que sa clé est publique", "Il est impossible à casser"]},
        {q: "Un site stocke les mots de passe hachés en MD5, sans sel. Quel est le risque ?", ch: ["Une attaque par dictionnaire retrouve vite les mots de passe faibles", "Aucun : un hash est irréversible", "Les mots de passe sont lisibles directement", "Le site devient plus lent"]}
      ],
      pr: {t: "Expériences dans ton terminal", lien: ["Labo cyber : les défis Crypto", "#cyber"], et: ["Encode : echo -n \"bonjour\" | base64. Puis décode le résultat avec base64 -d.", "Hache : echo -n \"bonjour\" | sha256sum. Change une seule lettre et compare les empreintes.", "Fais les défis Crypto du Labo cyber.", "Projet suivant : P63 « Chiffre de César et de Vigenère, et leur casseur »."], ind: ["Le -n de echo évite d'ajouter un retour à la ligne : sans lui, l'empreinte change !"]}},

    {id: "w3", nt: "w3", dom: "Web", t: "CSS : Flexbox et responsive", dur: 12,
      intro: "Ranger des éléments côte à côte, et rendre ta page belle sur téléphone.",
      ec: [
        {h: "Ranger des boîtes", p: "Par défaut, les blocs (titres, paragraphes, div) s'empilent les uns sous les autres. Pour les mettre côte à côte, on utilise **Flexbox** : on transforme le parent en conteneur flexible, et il range ses enfants.", code: ".cartes {\n  display: flex;   /* les enfants se rangent en ligne */\n  gap: 12px;       /* de l'espace entre eux */\n}"},
        {h: "Les réglages principaux", p: "- `flex-direction` : `row` en ligne (par défaut) ou `column` en colonne ;\n- `justify-content` : la répartition sur la ligne (`center`, `space-between`…) ;\n- `align-items` : l'alignement dans l'autre sens (`center`, `flex-start`…) ;\n- `flex-wrap: wrap` : passer à la ligne quand il n'y a plus de place."},
        {h: "Vérifie", q: {q: "Sur quel élément écris-tu `display: flex` pour aligner trois cartes ?", ch: ["Sur leur parent, le conteneur", "Sur chaque carte", "Sur le body uniquement", "Sur la première carte"], ex: "C'est le parent qui range ses enfants."}},
        {h: "À toi d'essayer", p: "Mets les trois cartes en ligne et centre-les dans la page.", studio: {tabs: ["css", "html"], start: {html: "<div class=\"cartes\">\n  <div class=\"carte\">SOC</div>\n  <div class=\"carte\">Pentest</div>\n  <div class=\"carte\">Réseau</div>\n</div>\n", css: ".carte { padding: 10px; border: 1px solid #4ade80; border-radius: 8px; }\n.cartes {\n  \n}\n"}, checks: [["Le conteneur est en flex", c => /flex/.test(c.cs(c.q(".cartes")).display)], ["Les cartes sont centrées", c => c.cs(c.q(".cartes")).justifyContent === "center"], ["Les 3 cartes sont sur une ligne", c => { const k = c.qa(".carte"); return k.length === 3 && k.every(x => Math.abs(x.offsetTop - k[0].offsetTop) < 2); }]], hints: ["Tout se passe sur `.cartes` : `display: flex;`.", "Le centrage sur la ligne : `justify-content`."]}},
        {h: "Le responsive", p: "Un site **responsive** s'adapte à la taille de l'écran. Deux ingrédients :\n\n1. dans le head, `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`, sinon le téléphone affiche une version miniature ;\n2. des règles `@media`, qui ne s'appliquent que sur certains écrans.", code: "@media (max-width: 600px) {\n  .cartes {\n    flex-direction: column;\n  }\n}"},
        {h: "Vérifie", q: {q: "Une règle placée dans `@media (max-width: 600px)` s'applique…", ch: ["Sur les écrans de 600 px de large ou moins", "Sur les écrans de plus de 600 px", "Partout", "Seulement à l'impression"]}}
      ],
      quiz: [
        {q: "Que fait `gap: 12px` dans un conteneur flex ?", ch: ["Il met 12 px d'espace entre les enfants", "Il agrandit le conteneur de 12 px", "Il décale toute la page de 12 px", "Il limite la largeur à 12 px"]},
        {q: "Pour empiler en colonne les enfants d'un conteneur flex :", ch: ["flex-direction: column", "display: column", "align-items: column", "flex-wrap: column"]},
        {q: "Sans la balise meta viewport, sur un téléphone…", ch: ["La page s'affiche en miniature, comme sur un ordinateur", "La page ne s'affiche pas", "Le CSS est ignoré", "Rien ne change"]}
      ],
      pr: {t: "Rends ta page responsive", lien: ["Studio web : exercices 8 et 9", "#studio?x=s8"], et: ["Fais les exercices 8 et 9 du Studio web.", "Dans ta page sur ton PC, range trois blocs côte à côte avec Flexbox.", "Ajoute la balise meta viewport et une règle @media pour les petits écrans.", "Sur PC, teste avec F12 puis l'icône téléphone (mode responsive).", "Pour t'entraîner en jouant : Flexbox Froggy, un jeu gratuit (flexboxfroggy.com/#fr)."], ind: ["Si rien ne bouge, vérifie que display: flex est bien sur le parent, pas sur les enfants."]}},

    {id: "r2", nt: "r2", dom: "Réseau", t: "HTTP : requêtes et réponses", dur: 15,
      intro: "Ce qui se passe vraiment quand tu ouvres une page web, et pourquoi le S de HTTPS compte.",
      ec: [
        {h: "Le client et le serveur", p: "Quand tu ouvres une page, ton navigateur (le **client**) envoie une **requête** à une machine distante (le **serveur**), qui renvoie une **réponse** : le HTML, les images, le CSS… Ce dialogue suit le protocole **HTTP**."},
        {h: "Décortiquer une adresse", p: "Prenons `https://www.exemple.fr:443/articles/cyber?page=2` :\n\n- `https` : le protocole ;\n- `www.exemple.fr` : le nom de domaine, que le DNS traduit en adresse IP ;\n- `443` : le port, souvent sous-entendu ;\n- `/articles/cyber` : le chemin de la ressource ;\n- `?page=2` : des paramètres envoyés au serveur."},
        {h: "La requête et la réponse", p: "La requête commence par une **méthode** : GET pour lire, POST pour envoyer des données. Suivent des **en-têtes**. La réponse commence par un **code**, puis des en-têtes et le contenu.", code: "GET /articles/cyber HTTP/1.1\nHost: www.exemple.fr\nCookie: session=8f2a…\n\nHTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\n\n<!DOCTYPE html> …"},
        {h: "Les codes de réponse", p: "- `200` : tout va bien ;\n- `301` ou `302` : redirection vers une autre adresse ;\n- `403` : interdit ;\n- `404` : introuvable ;\n- `500` : erreur du serveur.\n\nRetiens les familles : 2xx succès, 3xx redirection, 4xx erreur du client, 5xx erreur du serveur."},
        {h: "Vérifie", q: {q: "Le serveur répond 404. Que s'est-il passé ?", ch: ["La page demandée n'existe pas", "Le serveur a planté", "Tu n'as pas le droit d'y accéder", "Tout va bien"]}},
        {h: "Cookies et sessions", p: "HTTP ne se souvient de rien d'une requête à l'autre. Pour savoir que tu es connecté, le serveur te donne un **cookie de session** (un identifiant secret), que ton navigateur renvoie à chaque requête.\n\nVoler ce cookie, c'est voler la session, donc le compte. C'est pourquoi il doit toujours voyager chiffré."},
        {h: "HTTPS", p: "HTTPS, c'est HTTP dans un tunnel chiffré (TLS). Sans le S, tout ce qui passe (mots de passe, cookies) peut être lu par quelqu'un sur le même réseau, par exemple un Wi-Fi public.\n\nLe cadenas garantit que la connexion est chiffrée… pas que le site est honnête : un site de phishing peut très bien avoir un cadenas."},
        {h: "Vérifie", q: {q: "Un site affiche le cadenas HTTPS. Que peux-tu en conclure ?", ch: ["La connexion entre toi et le site est chiffrée", "Le site est forcément honnête", "Le site n'a aucune faille", "Tes mots de passe y sont stockés chiffrés"]}}
      ],
      quiz: [
        {q: "Quelle méthode HTTP utilise-t-on pour envoyer un formulaire de connexion ?", ch: ["POST", "GET", "SEND", "OPEN"], ex: "Avec GET, les données passeraient dans l'adresse : visibles dans l'historique et dans les journaux du serveur."},
        {q: "Que contient un cookie de session ?", ch: ["Un identifiant qui prouve que tu es connecté", "Ton mot de passe en clair", "Le code HTML de la page", "Ton adresse IP"]},
        {q: "Que signifie un code de la famille 5xx ?", ch: ["Une erreur côté serveur", "Une redirection", "Une réussite", "Une page introuvable"]}
      ],
      pr: {t: "Regarde HTTP en vrai", et: ["Sur ton PC, ouvre un site, appuie sur F12, onglet Réseau (Network), puis recharge : chaque ligne est une requête.", "Clique sur la première : regarde la méthode, le code et les en-têtes.", "Dans Ubuntu : curl -I https://example.com affiche seulement les en-têtes de la réponse.", "Lance python3 -m http.server 8000, puis curl -v http://127.0.0.1:8000 : tu vois la requête et la réponse."], ind: ["Avec curl -v, les lignes qui commencent par > sont envoyées, celles qui commencent par < sont reçues."]}},

    {id: "w4", nt: "w4", dom: "Web", t: "JavaScript : variables, conditions, fonctions", dur: 15,
      intro: "Le langage qui fait agir les pages web. Tu vas retrouver beaucoup de choses du C.",
      ec: [
        {h: "Le programme de la page", p: "HTML décrit, CSS met en forme, **JavaScript agit** : il calcule, réagit aux clics, modifie la page. C'est un vrai langage de programmation, exécuté directement par le navigateur, sans compilation. Pour le tester : la console (F12 sur PC), ou le Studio web de l'appli."},
        {h: "Les variables", p: "On déclare une variable avec `let` si elle va changer, ou `const` si elle ne change pas. Pas de type à écrire : JavaScript le devine.", code: "let score = 0;\nconst pseudo = \"Eliott\";\nscore = score + 10;\nconsole.log(pseudo, score);   // affiche : Eliott 10"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "let a = 5;\nlet b = \"5\";\nconsole.log(a + 1, b + 1);", ch: ["6 51", "6 6", "51 51", "Une erreur"], ex: "a est un nombre : 5 + 1 = 6. b est un texte : + colle les textes, et \"5\" + 1 donne \"51\". Méfie-toi des types en JavaScript !"}},
        {h: "Conditions et boucles", p: "Elles s'écrivent presque comme en C. Une différence : pour comparer, on utilise `===`, qui vérifie aussi le type.", code: "for (let i = 1; i <= 3; i++) {\n  if (i % 2 === 0) {\n    console.log(i, \"est pair\");\n  } else {\n    console.log(i, \"est impair\");\n  }\n}"},
        {h: "Les fonctions", p: "Une fonction regroupe des instructions sous un nom, avec des paramètres et une valeur renvoyée.", code: "function carre(x) {\n  return x * x;\n}\nconsole.log(carre(4));   // 16"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "function double(n) {\n  return n * 2;\n}\nlet r = double(3) + double(1);\nconsole.log(r);", ch: ["8", "6", "4", "double(3) + double(1)"], ex: "double(3) vaut 6, double(1) vaut 2 : 6 + 2 = 8."}},
        {h: "À toi d'essayer", p: "Écris une fonction `estPair(n)` qui renvoie `true` si n est pair et `false` sinon. Puis affiche `estPair(4)` et `estPair(7)` dans la console.", studio: {tabs: ["js"], start: {js: "function estPair(n) {\n  // ton code ici\n}\n\n"}, checks: [["estPair(10) vaut true et estPair(3) vaut false", c => typeof c.w.estPair === "function" && c.w.estPair(10) === true && c.w.estPair(3) === false], ["La console affiche true, puis false", c => c.logs.slice(-2).join("|") === "true|false"]], hints: ["Un nombre est pair quand le reste de sa division par 2 vaut 0 : l'opérateur `%`, comme en C.", "`return` peut renvoyer directement le résultat d'une comparaison : elle vaut déjà true ou false."]}}
      ],
      quiz: [
        {q: "Quelle est la différence entre let et const ?", ch: ["Une variable const ne peut pas être réaffectée", "const est plus rapide", "let est réservé aux nombres", "Aucune"]},
        {q: "Que va afficher ce code ?", code: "console.log(2 + \"2\");", ch: ["22", "4", "Une erreur", "2 2"], ex: "Dès qu'un des deux est un texte, + colle les textes."},
        {q: "Pour comparer deux valeurs en JavaScript, on préfère…", ch: ["===", "=", "==", "equals"], ex: "= range une valeur, === compare la valeur et le type. == convertit les types avant de comparer, ce qui réserve des surprises."}
      ],
      pr: {t: "JavaScript sur ton PC", lien: ["Studio web : exercice 11", "#studio?x=s11"], et: ["Dans ~/web/ma-page, crée script.js et relie-le à la fin du body : <script src=\"script.js\"></script>.", "Écris console.log(\"Bonjour\") et regarde la console (F12).", "Écris une boucle qui affiche la table de 7 dans la console.", "Fais l'exercice 11 du Studio web."], ind: ["Si rien ne s'affiche, regarde la console : une erreur rouge te dit quelle ligne pose problème."]}},

    {id: "s2", nt: "s2", dom: "Sécurité", t: "Failles web : injection SQL et XSS", dur: 15,
      intro: "Les deux failles web les plus célèbres, comment elles marchent, et comment les empêcher.",
      ec: [
        {h: "La règle d'or", p: "**Ne jamais faire confiance à ce qui vient de l'utilisateur.** Un formulaire, une adresse, un cookie : tout peut être modifié par un attaquant. Les deux failles de cette leçon viennent de l'oubli de cette règle."},
        {h: "L'injection SQL", p: "Beaucoup de sites rangent leurs données dans une base qu'on interroge en **SQL**. Imagine un site qui construit sa requête en collant ce que tu tapes :", code: "SELECT * FROM users\nWHERE login = 'CE_QUE_TU_TAPES' AND pass = '…';", note: "Si quelqu'un tape admin'-- : l'apostrophe ferme le texte, et -- transforme la suite en commentaire. La vérification du mot de passe disparaît, et il se connecte en admin."},
        {h: "Vérifie", q: {q: "Pourquoi l'apostrophe est-elle dangereuse dans cet exemple ?", ch: ["Elle ferme le texte, et la suite est lue comme du code SQL", "Elle fait planter le navigateur", "Elle chiffre la requête", "Elle n'est pas dangereuse"]}},
        {h: "La parade : les requêtes préparées", p: "On n'assemble jamais une requête en collant du texte. On écrit la requête avec des emplacements `?`, et la base reçoit les données **à part** : elles ne peuvent plus être prises pour du code.", code: "# Python, avec sqlite3\ncur.execute(\"SELECT * FROM users WHERE login = ?\", (login,))"},
        {h: "Le XSS", p: "Le **Cross-Site Scripting** : un site réaffiche ce que tu as tapé sans l'échapper. Si un attaquant tape du code JavaScript, ce code s'exécute dans le navigateur des autres visiteurs. Il peut alors voler leur cookie de session, et donc leur compte.\n\nLa parade : **échapper** les caractères spéciaux avant d'afficher (`<` devient `&lt;`), et en JavaScript, utiliser `textContent` plutôt que `innerHTML`."},
        {h: "Vérifie", q: {q: "Quelle est la bonne parade contre le XSS ?", ch: ["Échapper les caractères spéciaux avant d'afficher", "Interdire la lettre s", "Passer le site en HTTPS", "Écrire le site en majuscules"], ex: "HTTPS chiffre le transport, mais n'empêche pas le site d'afficher un script piégé."}},
        {h: "La loi", p: "En France, accéder ou tenter d'accéder sans droit à un système informatique est un délit (article 323-1 du Code pénal).\n\nOn s'entraîne **uniquement** sur des labos faits pour ça : le Labo cyber de cette appli, PortSwigger Web Security Academy, Root-Me, TryHackMe. Jamais sur un vrai site, même « juste pour voir »."}
      ],
      quiz: [
        {q: "Un champ de recherche affiche « Résultats pour : test », avec test en gras, alors que tu as tapé <b>test</b>. Que soupçonnes-tu ?", ch: ["Le site n'échappe pas ce qu'on tape : possible XSS", "Le site est très bien protégé", "Une injection SQL réussie", "Un problème de police d'écriture"]},
        {q: "Quelle est la meilleure protection contre l'injection SQL ?", ch: ["Les requêtes préparées", "Cacher le formulaire", "Limiter la longueur du mot de passe", "Passer le site en HTTPS"]},
        {q: "Où as-tu le droit de tester des attaques web ?", ch: ["Sur des labos prévus pour ça, ou avec une autorisation écrite", "Sur n'importe quel site, si tu ne casses rien", "Sur le site de ton lycée", "Sur les sites étrangers"]}
      ],
      pr: {t: "Passe à la pratique, légalement", lien: ["Labo cyber : les défis Web", "#cyber"], et: ["Fais les défis Web du Labo cyber de l'appli.", "Fais l'exercice 13 du Studio web : afficher du code sans l'exécuter.", "Crée un compte gratuit sur PortSwigger Web Security Academy et fais un premier labo « SQL injection ».", "Projet de la Route Cyber : P68 « Failles web en laboratoire »."], ind: ["Dans chaque défi, pose-toi la question : où est-ce que mon texte est recollé dans du code ?"]}},

    {id: "w5", nt: "w5", dom: "Web", t: "JavaScript : le DOM et les événements", dur: 15,
      intro: "Faire réagir ta page : lire et modifier ses éléments, répondre aux clics.",
      ec: [
        {h: "Le DOM : la page vue par JavaScript", p: "Quand le navigateur lit ton HTML, il construit un arbre d'objets : le **DOM**. JavaScript peut s'y promener, lire un élément, changer son texte, lui ajouter une classe…", code: "const titre = document.querySelector(\"h1\");\ntitre.textContent = \"Nouveau titre\";\ntitre.classList.add(\"alerte\");"},
        {h: "Trouver un élément", p: "- `document.getElementById(\"compteur\")` : l'élément qui a cet id ;\n- `document.querySelector(\".carte\")` : le premier élément qui correspond à ce sélecteur CSS ;\n- `document.querySelectorAll(\".carte\")` : tous les éléments qui y correspondent."},
        {h: "Vérifie", q: {q: "Quelle ligne trouve l'élément `<p id=\"score\">` ?", ch: ["document.getElementById(\"score\")", "document.getElementById(\"#score\")", "document.score", "getElement(\"p\")"], ex: "Avec getElementById, on donne l'id sans le #. Avec querySelector, il faudrait \"#score\"."}},
        {h: "Réagir à un clic", p: "Un **événement**, c'est quelque chose qui se passe : un clic, une touche, un formulaire envoyé. `addEventListener` attache une fonction à un événement : elle s'exécutera à chaque fois qu'il se produit.", code: "const bouton = document.getElementById(\"go\");\nbouton.addEventListener(\"click\", function () {\n  console.log(\"Clic !\");\n});"},
        {h: "À toi d'essayer", p: "Quand on clique sur le bouton, le paragraphe `#etat` doit afficher « Scan terminé ».", studio: {tabs: ["js", "html"], start: {html: "<p id=\"etat\">Scan en attente…</p>\n<button id=\"go\">Lancer le scan</button>\n", js: "// trouve le bouton, puis réagis au clic\n\n"}, checks: [["Au départ : « Scan en attente… »", c => /attente/.test(c.txt(c.q("#etat")))], ["Après un clic : « Scan terminé »", c => { c.q("#go").click(); return /Scan terminé/.test(c.txt(c.q("#etat"))); }]], hints: ["Commence par ranger le bouton dans une variable, avec getElementById.", "Dans la fonction du clic, change le `.textContent` de #etat."]}},
        {h: "textContent ou innerHTML ?", p: "`textContent` met du texte brut. `innerHTML` interprète le HTML.\n\nSi tu affiches avec `innerHTML` quelque chose que l'utilisateur a tapé, il peut y glisser ses propres balises… et du code : c'est la faille **XSS**. Règle : pour du texte venant de l'utilisateur, toujours `textContent`."}
      ],
      quiz: [
        {q: "Que fait `bouton.addEventListener(\"click\", f)` ?", ch: ["Il exécute f à chaque clic sur le bouton", "Il exécute f tout de suite", "Il supprime le bouton", "Il crée un nouveau bouton"]},
        {q: "Pour afficher le pseudo tapé par un visiteur, sans risque :", ch: ["element.textContent = pseudo", "element.innerHTML = pseudo", "document.write(pseudo)", "eval(pseudo)"]},
        {q: "Que renvoie `document.querySelectorAll(\".carte\")` ?", ch: ["Tous les éléments de classe carte", "Le premier élément de classe carte", "Le nombre de cartes", "Une erreur s'il y a plusieurs cartes"]}
      ],
      pr: {t: "Une page qui réagit", lien: ["Studio web : exercices 12 et 14", "#studio?x=s12"], et: ["Fais les exercices 12 et 14 du Studio web.", "Sur ton PC, ajoute à ta page un bouton qui passe du thème clair au thème sombre, en ajoutant ou retirant une classe sur le body (classList.toggle).", "Projet suivant dans Parcours › Projets : P29 « Calculatrice »."], ind: ["classList.toggle(\"sombre\") ajoute la classe si elle n'y est pas, et la retire si elle y est.", "Le style du thème sombre se met dans le CSS : body.sombre { … }."]}},

    {id: "y1", nt: "y1", dom: "Python", t: "Python : les bases", dur: 15,
      intro: "Le langage préféré de la cybersécurité, de l'IA et de l'automatisation. Avec le C, tu as déjà fait le plus dur.",
      ec: [
        {h: "Python : simple et puissant", p: "Python sert partout en cybersécurité (scripts, automatisation, outils d'attaque et de défense), en IA et en analyse de données. Il se lit presque comme de l'anglais, et rien n'est à compiler : `python3 mon_script.py` l'exécute directement."},
        {h: "Variables et affichage", p: "Pas de type, pas de point-virgule. `input` lit ce que tape l'utilisateur, toujours sous forme de texte. Les **f-strings** (`f\"…{x}…\"`) insèrent des valeurs dans un texte.", code: "nom = input(\"Ton prénom ? \")\nage = 17\nprint(\"Salut\", nom, \"!\")\nprint(f\"Dans 5 ans, tu auras {age + 5} ans.\")"},
        {h: "Vérifie", q: {q: "Que va afficher ce code, si on tape 4 ?", code: "x = input(\"Nombre ? \")\nprint(x * 2)", ch: ["44", "8", "x2", "Une erreur"], ex: "input renvoie toujours du texte. \"4\" * 2 répète le texte : \"44\". Pour calculer, il faut convertir : int(x)."}},
        {h: "L'indentation compte", p: "En Python, pas d'accolades : ce sont les **espaces en début de ligne** qui disent ce qui est dans le if ou dans la boucle. Après les deux-points `:`, on décale de 4 espaces.", code: "n = int(input(\"Un nombre : \"))\nif n % 2 == 0:\n    print(\"pair\")\nelif n < 0:\n    print(\"impair et négatif\")\nelse:\n    print(\"impair\")"},
        {h: "Les boucles", p: "`range(3)` donne 0, 1, 2 : le 3 est exclu. Et `for` sait parcourir directement les lettres d'un texte : plus besoin de chercher le `'\\0'` comme en C.", code: "i = 0\nwhile i < 3:\n    print(i)\n    i += 1\n\nfor i in range(3):       # 0, 1, 2\n    print(i)\n\nfor lettre in \"abc\":     # a, b, c\n    print(lettre)"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "total = 0\nfor i in range(1, 4):\n    total += i\nprint(total)", ch: ["6", "10", "3", "4"], ex: "range(1, 4) donne 1, 2 et 3 : 1 + 2 + 3 = 6."}}
      ],
      quiz: [
        {q: "Comment Python sait-il quelles lignes sont dans un if ?", ch: ["Grâce à l'indentation, les espaces en début de ligne", "Grâce aux accolades", "Grâce aux points-virgules", "Il ne le sait pas"]},
        {q: "Que va afficher ce code ?", code: "print(len(\"cyber\"))", ch: ["5", "6", "cyber", "Une erreur"], ex: "len donne la longueur. Pas de '\\0' compté en Python."},
        {q: "Que renvoie input() ?", ch: ["Toujours du texte", "Un nombre si on tape un nombre", "Rien", "Un booléen"]}
      ],
      pr: {t: "Ton premier script Python", lien: ["Projet P37 : Plus ou moins, puis le pendu", "#projet?p=P37"], et: ["Dans Ubuntu, vérifie que Python est installé : python3 --version.", "Crée ~/python/devine.py.", "Le programme choisit un nombre entre 1 et 100 (import random, puis random.randint(1, 100)) et te fait deviner avec « plus grand » ou « plus petit ».", "Lance-le avec python3 devine.py.", "Ajoute un compteur d'essais, affiché à la fin."], ind: ["Une boucle while qui continue tant que le nombre n'est pas trouvé.", "N'oublie pas de convertir ce que tape le joueur avec int()."]}},

    {id: "y2", nt: "y2", dom: "Python", t: "Python : listes et dictionnaires", dur: 15,
      intro: "Ranger et compter des données. Avec un vrai cas de défense : repérer une attaque dans un journal.",
      ec: [
        {h: "Les listes", p: "Une liste range plusieurs valeurs dans l'ordre. Les cases commencent à 0, comme en C, mais la liste grandit toute seule avec `append`.", code: "ports = [22, 80, 443]\nports.append(8080)\nprint(ports[0])      # 22\nprint(len(ports))    # 4\nfor p in ports:\n    print(\"port\", p)"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "l = [5, 8, 2]\nl.append(9)\nprint(l[1] + l[3])", ch: ["17", "13", "7", "Une erreur"], ex: "l devient [5, 8, 2, 9] : l[1] vaut 8 et l[3] vaut 9, total 17."}},
        {h: "Les dictionnaires", p: "Un dictionnaire associe des **clés** à des **valeurs**, comme un annuaire. On retrouve une valeur instantanément grâce à sa clé.", code: "services = {22: \"ssh\", 80: \"http\", 443: \"https\"}\nprint(services[22])        # ssh\nservices[23] = \"telnet\"    # ajoute une entrée\nfor port, nom in services.items():\n    print(port, nom)"},
        {h: "Un vrai usage : compter dans un journal", p: "Voici l'idée d'un petit outil de défense : compter les échecs de connexion par adresse IP. `echecs.get(ip, 0)` donne la valeur actuelle, ou 0 si l'IP n'est pas encore dans le dictionnaire.", code: "echecs = {}\nfor ligne in open(\"auth.log\"):\n    if \"Failed password\" in ligne:\n        ip = ligne.split(\" from \")[1].split()[0]\n        echecs[ip] = echecs.get(ip, 0) + 1\nprint(echecs)", note: "C'est le cœur du projet P15 « Détecteur d'activités suspectes ». Les défis Journaux du Labo cyber te montrent à quoi ressemble un vrai journal."},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "d = {\"a\": 1}\nd[\"b\"] = d.get(\"b\", 0) + 1\nd[\"a\"] = d.get(\"a\", 0) + 1\nprint(d)", ch: ["{'a': 2, 'b': 1}", "{'a': 1, 'b': 1}", "{'a': 2}", "Une erreur"], ex: "\"b\" n'existait pas : get renvoie 0, puis + 1. \"a\" valait 1 : il passe à 2."}}
      ],
      quiz: [
        {q: "Comment ajoute-t-on un élément à la fin d'une liste l ?", ch: ["l.append(x)", "l.add(x)", "l + x", "append(l, x)"]},
        {q: "Que fait `d.get(\"x\", 0)` si la clé \"x\" n'existe pas ?", ch: ["Il renvoie 0", "Il plante", "Il ajoute \"x\" au dictionnaire", "Il renvoie \"x\""]},
        {q: "Que va afficher ce code ?", code: "l = [3, 1, 2]\nprint(sorted(l), l)", ch: ["[1, 2, 3] [3, 1, 2]", "[1, 2, 3] [1, 2, 3]", "[3, 1, 2] [1, 2, 3]", "Une erreur"], ex: "sorted renvoie une nouvelle liste triée, sans toucher à l'originale. l.sort(), lui, trierait l elle-même."}
      ],
      pr: {t: "Ton détecteur de force brute", lien: ["Labo cyber : les défis Journaux", "#cyber"], et: ["Fais d'abord les défis Journaux du Labo cyber pour voir le format d'un vrai journal.", "Crée un fichier auth.log avec une dizaine de lignes inventées sur ce modèle (adresses de test en 203.0.113.x).", "Écris un script qui compte les échecs par IP avec un dictionnaire.", "Affiche seulement les IP qui dépassent 5 échecs.", "Projet complet : P15 « Détecteur d'activités suspectes »."], ind: ["Teste d'abord ton script sur un fichier minuscule de 3 lignes : le bon résultat est facile à vérifier à la main.", "Pour trier par nombre d'échecs : sorted(echecs.items(), key=lambda x: x[1], reverse=True)."]}}
  ];
  const ORDER = ["a1", "c6", "w1", "r1", "c7", "w2", "s1", "w3", "r2", "w4", "s2", "w5", "y1", "y2"];
  const LX = {}; LECONS.forEach(l => { LX[l.id] = l; });
  const DOMS = ["Méthode", "C", "Web", "Réseau", "Sécurité", "Python"];

  /* ---------- progression ---------- */
  const rec = id => LC()[id] || null;
  const isDone = id => !!(rec(id) && rec(id).d);
  const nextLecon = () => { for (const id of ORDER) if (!isDone(id)) return LX[id]; return null; };
  const level = nt => { const S = B().S; return S && S.levels ? Number(S.levels[nt]) || 0 : 0; };
  function raise(nt, to) { const S = B().S; if (S && S.levels && level(nt) < to) S.levels[nt] = to; }
  function markDone(l, score) { const r = LC()[l.id] || {}; if (!r.d) r.d = today(); r.s = Math.max(r.s || 0, score); LC()[l.id] = r; raise(l.nt, 1); if (B().touch) B().touch(); }
  function markPr(l) { const r = LC()[l.id] || {}; r.p = r.p ? "" : today(); if (!r.d) r.d = today(); LC()[l.id] = r; if (r.p) raise(l.nt, 2); if (B().touch) B().touch(); }

  /* ---------- styles ---------- */
  const CSS = `.lc-scr{font-size:16px}.lc-scr p{margin:0 0 12px}.lc-scr ul,.lc-scr ol{margin:0 0 12px;padding-left:22px}.lc-scr li{margin:4px 0}
.lc-scr h3.lc-h{font:700 19px var(--mono);color:var(--ink);margin:0 0 12px}.lc-scr pre{margin:4px 0 12px;white-space:pre;overflow-x:auto}
.lc-note{margin:0 0 12px;padding:10px 12px;border-left:3px solid var(--b);background:var(--bd);border-radius:0 8px 8px 0}
.lc-q{display:grid;gap:8px;margin:10px 0}.lc-o{min-height:46px;padding:8px 12px;border-radius:8px;border:1px solid var(--line);background:var(--soft);text-align:left;font:500 15px Inter,system-ui,sans-serif;color:var(--ink);cursor:pointer}
.lc-o.good{border-color:var(--acc);background:var(--accd);color:var(--acc)}.lc-o.bad{border-color:var(--r);background:var(--rd)}.lc-o:disabled{cursor:default}
.lc-ex{margin:6px 0 0;padding:10px 12px;border-radius:8px;background:var(--soft);border-left:4px solid var(--acc)}.lc-ex.bad{border-left-color:var(--r)}
.lc-nav{display:flex;gap:10px;margin-top:14px}.lc-nav .btn{flex:1}
.lc-steps{display:flex;gap:4px;margin:6px 0 14px}.lc-steps i{flex:1;height:6px;border-radius:3px;background:var(--line)}.lc-steps i.on{background:var(--acc)}.lc-steps i.cur{background:var(--y)}
.lc-qz{border-top:1px solid var(--line);padding-top:12px;margin-top:12px}.lc-qz:first-of-type{border-top:0;margin-top:0;padding-top:0}
.lc-tag{display:inline-block;font:600 12px var(--mono);color:var(--b);background:var(--bd);border-radius:4px;padding:1px 7px;margin-right:6px}
.lc-pr ol{padding-left:22px;margin:8px 0}.lc-pr li{margin:6px 0}
.lc-help label{display:block;font:600 13px var(--mono);color:var(--mute);margin:12px 0 4px}.lc-help textarea,.lc-help input{width:100%;background:#050806;border:1px solid var(--line);border-radius:8px;padding:10px;color:var(--ink);font:14px/1.5 var(--mono)}
.lc-help textarea{min-height:90px;resize:vertical}.lc-chk{display:flex;gap:10px;align-items:flex-start;margin:6px 0;cursor:pointer}.lc-chk input{width:22px;height:22px;flex:none;accent-color:var(--acc)}
.lc-out{white-space:pre-wrap;font:13px/1.5 var(--mono);background:#050806;border:1px solid var(--line);border-radius:8px;padding:12px;margin:10px 0;max-height:260px;overflow:auto}
.lc-job{border:1px solid var(--line);border-radius:10px;padding:14px;margin-bottom:10px;background:var(--card)}.lc-job h4{font:700 16px var(--mono);margin:0 0 6px;color:var(--acc)}.lc-job p{margin:6px 0}.lc-job .mute{font-size:14px}`;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  /* ---------- une question à choix ---------- */
  function qcmHTML(q, k) {
    const ord = shuffle(q.ch.length);
    return `<div class="lc-qb" data-q="${k}" data-ord="${ord.join(",")}"><p style="margin:0 0 6px;font-weight:600">${md(q.q)}</p>${q.code ? `<pre>${esc(q.code)}</pre>` : ""}<div class="lc-q">${ord.map(i => `<button type="button" class="lc-o" data-o="${i}">${esc(q.ch[i])}</button>`).join("")}</div><div data-r="ex"></div></div>`;
  }
  function answer(box, q, i) {
    const ok = i === 0;
    box.querySelectorAll(".lc-o").forEach(b => { const j = +b.dataset.o; if (ok) b.disabled = true; if (j === i) b.classList.add(ok ? "good" : "bad"); });
    box.querySelector("[data-r=ex]").innerHTML = ok ? `<div class="lc-ex"><b>✓ Exact.</b>${q.ex ? " " + md(q.ex) : ""}</div>` : `<div class="lc-ex bad"><b>Pas tout à fait.</b> Relis l'écran précédent et réessaie : l'explication s'affichera quand tu auras trouvé.</div>`;
    return ok;
  }

  /* ---------- affichage d'une leçon ---------- */
  let cur = null;
  function renderLecon(box, id) {
    const l = LX[id]; if (!l) { renderList(box); return; }
    const pos = lget("lec.pos." + id);
    cur = {l, k: Math.min(typeof pos === "number" ? pos : 0, l.ec.length), ok: {}};
    paint(box);
  }
  function paint(box) {
    const {l, k} = cur, n = l.ec.length, r = rec(l.id);
    const head = `<a class="lp-back" href="#lecons">← Leçons</a><p class="kick" style="margin:6px 0 4px"><span class="lc-tag">${esc(l.dom)}</span>${l.dur} min${isDone(l.id) ? " · réussie ✓" : ""}</p><h2 class="h2" style="margin-top:0">${esc(l.t)}</h2>
      <div class="lc-steps" aria-hidden="true">${l.ec.map((_, i) => `<i class="${i < k ? "on" : i === k ? "cur" : ""}"></i>`).join("")}<i class="${k >= n ? "cur" : ""}"></i></div>`;
    lset("lec.pos." + l.id, k);
    if (k >= n) {
      box.innerHTML = head + `<div class="card"><h3>quiz final</h3><p class="mute" style="margin:0 0 12px">3 questions. Réussis-en au moins 2 pour valider la leçon.</p>${l.quiz.map((q, i) => `<div class="lc-qz">${qcmHTML(q, "z" + i)}</div>`).join("")}<div data-r="res"></div></div>
        <div class="card lc-pr" ${isDone(l.id) ? "" : "hidden"} data-r="pr"><h3>à toi, sur ton PC</h3><p style="margin:0"><b>${esc(l.pr.t)}</b></p><ol>${l.pr.et.map(x => `<li>${md(x)}</li>`).join("")}</ol>
          ${(l.pr.ind || []).length ? `<button type="button" class="btn" data-a="ind">Un indice</button><div data-r="ind"></div>` : ""}
          ${l.pr.lien ? `<a class="btn full" href="${esc(l.pr.lien[1])}">${esc(l.pr.lien[0])}</a>` : ""}
          <button type="button" class="btn ${r && r.p ? "" : "primary"} full" data-a="pr">${r && r.p ? "Exercice fait ✓ (annuler)" : "J'ai fait l'exercice sur mon PC"}</button>
          <p class="mute" style="margin:10px 0 0;font-size:14px">Ta notion « ${esc(ntName(l.nt))} » est au niveau : <b>${esc(LVN[level(l.nt)])}</b>. La leçon la fait passer à « Je reconnais », l'exercice à « Je reproduis ».</p></div>
        <div class="lc-nav"><button type="button" class="btn" data-a="prev">← Revoir</button>${nextAfter(l) ? `<a class="btn" href="#lecons?lc=${nextAfter(l).id}">Leçon suivante →</a>` : `<a class="btn" href="#lecons">Toutes les leçons</a>`}</div>`;
      cur.qz = {};
      return;
    }
    const e = l.ec[k];
    let body = `<h3 class="lc-h">${esc(e.h)}</h3>`;
    if (e.p) body += rich(e.p);
    if (e.code) body += `<pre>${esc(e.code)}</pre>`;
    if (e.note) body += `<p class="lc-note">${md(e.note)}</p>`;
    if (e.q) body += qcmHTML(e.q, "e" + k);
    if (e.studio) body += `<div data-r="studio"></div>`;
    const need = e.q && !cur.ok[k];
    box.innerHTML = head + `<div class="card lc-scr">${body}</div><div class="lc-nav">${k > 0 ? `<button type="button" class="btn" data-a="prev">← Précédent</button>` : ""}<button type="button" class="btn primary" data-a="next" ${need ? "disabled" : ""}>${k === n - 1 ? "Quiz final →" : "Continuer →"}</button></div>
      ${k === 0 ? `<p class="mute" style="font-size:14px;margin:12px 0 0">${md(l.intro)}</p>` : ""}`;
    if (e.studio && window.LPStudio) window.LPStudio.mount(box.querySelector("[data-r=studio]"), e.studio, {key: "lec-" + l.id + "-" + k});
  }
  const nextAfter = l => { const i = ORDER.indexOf(l.id); for (let j = i + 1; j < ORDER.length; j++) if (!isDone(ORDER[j])) return LX[ORDER[j]]; return ORDER[i + 1] ? LX[ORDER[i + 1]] : null; };
  const ntName = id => { const N = B().NOTIONS || []; for (const g of N) for (const n of g[1]) if (n[0] === id) return n[1]; return id; };

  /* ---------- la liste des leçons ---------- */
  function renderList(box) {
    cur = null;
    const n = LECONS.filter(l => isDone(l.id)).length, nx = nextLecon();
    box.innerHTML = `<h2 class="h2">leçons guidées</h2>
      <p class="lead">Des cours pas à pas, comme avec un prof : une idée par écran, des exemples, des questions pour vérifier que tu as compris, puis un exercice à faire sur ton PC. Chaque leçon réussie fait monter ta notion dans Parcours › Notions.</p>
      <div class="card"><h3>ta prochaine leçon</h3>${nx ? `<p style="margin:0"><span class="lc-tag">${esc(nx.dom)}</span><b>${esc(nx.t)}</b></p><p class="mute" style="margin:6px 0 0">${md(nx.intro)} · ${nx.dur} min</p><a class="btn primary full" href="#lecons?lc=${nx.id}">${lget("lec.pos." + nx.id) ? "Reprendre" : "Commencer"}</a>` : `<p style="margin:0"><b>Toutes les leçons sont réussies. Bravo !</b> Continue avec les projets du Parcours et le Labo cyber.</p>`}
        <div class="lp-bar"><i style="width:${Math.round(n / LECONS.length * 100)}%"></i></div><p class="mute" style="margin:0;font-size:14px">${n} / ${LECONS.length} leçons réussies</p></div>
      <div class="card"><h3>je bloque</h3><p style="margin:0 0 4px">Bloqué sur un exercice ? Une checklist pour te débloquer seul, puis une demande d'aide bien préparée pour ton prof, Claude, qui te guidera sans te donner la solution.</p><a class="btn full" href="#lecons?lc=aide">Je bloque sur un exercice</a></div>
      <div class="card"><h3>les métiers de la cyber</h3><p style="margin:0 0 4px">Analyste SOC, pentesteur, ingénieur réseau… Ce que fait chaque métier, et par où commencer dès maintenant, avec ou sans école.</p><a class="btn full" href="#lecons?lc=metiers">Découvrir les métiers</a></div>
      ${DOMS.map(d => { const ls = LECONS.filter(l => l.dom === d); return `<h4 class="lp-gh">${esc(d)}</h4><div class="lp-list">${ls.map(l => { const r = rec(l.id), dn = isDone(l.id), now = nx && nx.id === l.id;
        return `<a class="lp-it${dn ? " done" : ""}${now ? " next" : ""}" href="#lecons?lc=${l.id}"><span class="n">${dn ? (r.p ? "✓✓" : "✓") : ORDER.indexOf(l.id) + 1}</span><span><b>${esc(l.t)}</b><small>${dn ? (r.p ? "Leçon et exercice faits" : "Leçon réussie · exercice à faire") : now ? "Ta prochaine leçon · " + l.dur + " min" : l.dur + " min"}</small></span><span class="ch">›</span></a>`; }).join("")}</div>`; }).join("")}`;
  }

  /* ---------- « Je bloque » ---------- */
  function renderAide(box) {
    cur = null;
    const d = lget("aide") || {};
    const CK = ["J'ai lu le message d'erreur en entier, en commençant par le premier", "Je l'ai collé dans le décodeur d'erreurs de l'appli", "J'ai affiché mes variables (printf, print, console.log) pour voir ce qui se passe", "J'ai testé avec un exemple tout simple, que je sais faire à la main", "J'ai expliqué mon code à voix haute, ligne par ligne", "J'ai relu le cours ou la leçon de la notion"];
    box.innerHTML = `<a class="lp-back" href="#lecons">← Leçons</a><h2 class="h2" style="margin-top:0">je bloque</h2>
      <p class="lead">Bloquer fait partie de l'apprentissage. Suis cette checklist : la moitié du temps, tu trouveras seul. Sinon, prépare une demande claire, et ton prof pourra t'aider vraiment.</p>
      <div class="card"><h3>1. avant de demander</h3>${CK.map((x, i) => `<label class="lc-chk"><input type="checkbox" data-ck="${i}" ${d["c" + i] ? "checked" : ""}><span>${esc(x)}</span></label>`).join("")}
        <div class="row" style="margin-top:10px"><a class="btn" href="#erreurs">Décodeur d'erreurs</a><a class="btn" href="#lecons?lc=a1">Leçon : découper un problème</a></div></div>
      <div class="card lc-help"><h3>2. prépare ta demande</h3>
        <label for="lcA1">Sur quoi tu travailles</label><input id="lcA1" data-f="a1" placeholder="Ex. : testeur de mot de passe en C" value="${esc(d.a1 || "")}">
        <label for="lcA2">Ce que ton programme doit faire</label><textarea id="lcA2" data-f="a2" placeholder="Ex. : compter les caractères du mot de passe">${esc(d.a2 || "")}</textarea>
        <label for="lcA3">Ton code</label><textarea id="lcA3" data-f="a3" placeholder="Colle ton code ici" style="min-height:140px">${esc(d.a3 || "")}</textarea>
        <label for="lcA4">Ce qui se passe : l'erreur exacte, ou ce qui s'affiche</label><textarea id="lcA4" data-f="a4">${esc(d.a4 || "")}</textarea>
        <label for="lcA5">Ce que tu as déjà essayé</label><textarea id="lcA5" data-f="a5">${esc(d.a5 || "")}</textarea>
        <button type="button" class="btn primary full" data-a="build">Préparer ma demande</button><div data-r="out"></div></div>`;
  }
  function buildAide(box) {
    const d = lget("aide") || {};
    if (!(d.a3 || "").trim() && !(d.a4 || "").trim()) { box.querySelector("[data-r=out]").innerHTML = `<p class="lc-ex bad">Colle au moins ton code ou ton message d'erreur : sans eux, personne ne peut t'aider.</p>`; return; }
    const done = [0, 1, 2, 3, 4, 5].filter(i => d["c" + i]).length;
    const txt = "Tu es mon prof de programmation. Je suis débutant. Ne me donne pas la solution ni le code corrigé : aide-moi à trouver moi-même, avec des questions et des indices progressifs, et explique-moi la notion qui me manque.\n\n"
      + "Sur quoi je travaille : " + (d.a1 || "(non précisé)") + "\n"
      + "Ce que mon programme doit faire : " + (d.a2 || "(non précisé)") + "\n\n"
      + "Mon code :\n" + (d.a3 || "(pas de code)") + "\n\n"
      + "Ce qui se passe :\n" + (d.a4 || "(non précisé)") + "\n\n"
      + "Ce que j'ai déjà essayé : " + (d.a5 || "rien encore") + " (checklist de débogage : " + done + " points sur 6 faits)";
    const url = "https://claude.ai/new?q=" + encodeURIComponent(txt);
    box.querySelector("[data-r=out]").innerHTML = `<div class="lc-out">${esc(txt)}</div><div class="row"><button type="button" class="btn" data-a="copy">Copier la demande</button><a class="btn primary" href="${url.length < 7000 ? esc(url) : "https://claude.ai/new"}" target="_blank" rel="noopener">Ouvrir Claude</a></div><p class="mute" style="font-size:14px">Si la demande n'apparaît pas toute seule dans Claude, colle-la : elle est copiée quand tu touches « Copier ».</p>`;
    box.querySelector("[data-r=out]").dataset.txt = txt;
  }

  /* ---------- les métiers ---------- */
  const JOBS = [
    ["Analyste SOC", "Défense", "Tu surveilles les alertes d'une entreprise, tu repères une attaque en cours dans les journaux, et tu déclenches la réponse.", "Réseau, Linux, lecture de journaux, scripts Python, sang-froid.", [["Leçon : Python, listes et dictionnaires", "#lecons?lc=y2"], ["Labo cyber : défis Journaux", "#cyber"]], "Gratuit : les salles gratuites de TryHackMe (parcours défense), et les défis « Forensic » de Root-Me."],
    ["Pentesteur", "Attaque autorisée", "Des entreprises te paient pour attaquer leurs systèmes, avec leur accord écrit, et écrire un rapport des failles trouvées avant que de vrais attaquants ne les trouvent.", "Web, réseau, Linux, programmation, beaucoup de curiosité, et savoir rédiger.", [["Leçon : failles web", "#lecons?lc=s2"], ["Labo cyber : défis Web", "#cyber"]], "Gratuit : PortSwigger Web Security Academy, Root-Me, OverTheWire."],
    ["Ingénieur réseau et sécurité", "Infrastructure", "Tu conçois et protèges les réseaux : pare-feu, VPN, segmentation, accès à distance. Quand un incident arrive, tu sais où regarder.", "Réseau (adressage, routage, TCP/IP), Linux, pare-feu, rigueur.", [["Leçon : IP, ports et TCP", "#lecons?lc=r1"], ["Labo cyber : calcul réseau", "#cyber?c=net"]], "Gratuit : Cisco Networking Academy, et l'entraîneur Calcul réseau de l'appli."],
    ["Architecte réseau", "Conception", "Tu dessines l'infrastructure d'une entreprise entière : comment les sites, les serveurs et le cloud se relient, avec la sécurité pensée dès le départ. C'est le métier visé par le titre RNCP 7 de 42.", "Tout ce qui précède, plus de l'expérience, et savoir expliquer tes choix.", [["Leçon : HTTP", "#lecons?lc=r2"], ["Projet P9 : serveur web personnel", "#projet?p=P9"]], "On y arrive après quelques années comme ingénieur réseau ou système."],
    ["Sécurité du cloud", "Cloud", "Tu protèges des applications hébergées chez AWS, Azure ou Google Cloud : droits d'accès, configurations, surveillance. De plus en plus d'entreprises en cherchent.", "Linux, réseau, scripts, et les bases d'un fournisseur de cloud.", [["Leçon : Python, les bases", "#lecons?lc=y1"], ["Leçon : crypto", "#lecons?lc=s1"]], "Gratuit : AWS Skill Builder et Microsoft Learn proposent des parcours d'initiation."]
  ];
  function renderMetiers(box) {
    cur = null;
    box.innerHTML = `<a class="lp-back" href="#lecons">← Leçons</a><h2 class="h2" style="margin-top:0">les métiers de la cyber</h2>
      <p class="lead">L'école est un chemin, pas le seul. Ce qui compte pour un recruteur : ce que tu sais faire et ce que tu peux montrer (projets sur GitHub, défis réussis, comptes rendus). Tout ce qui suit se commence gratuitement, dès aujourd'hui.</p>
      ${JOBS.map(j => `<div class="lc-job"><h4>${esc(j[0])}</h4><p class="mute" style="margin:0"><span class="lc-tag">${esc(j[1])}</span></p><p>${esc(j[2])}</p><p><b>Ce qu'il faut savoir :</b> ${esc(j[3])}</p><p><b>Commence ici :</b> ${j[4].map(x => `<a href="${esc(x[1])}">${esc(x[0])}</a>`).join(" · ")}</p><p class="mute">${esc(j[5])}</p></div>`).join("")}
      <div class="card"><h3>le point commun</h3><p style="margin:0">Les cinq métiers reposent sur les mêmes bases : <b>Linux</b>, le <b>réseau</b>, la <b>programmation</b> (C pour comprendre la mémoire, Python pour automatiser) et l'<b>anglais technique</b>. C'est exactement ce que tu construis avec les leçons, les exercices et les projets de l'appli.</p></div>`;
  }

  /* ---------- clics et saisies ---------- */
  document.addEventListener("click", e => {
    const box = document.getElementById("lpLecons"); if (!box || !box.contains(e.target)) return;
    const o = e.target.closest(".lc-o");
    if (o && cur) {
      const qb = o.closest("[data-q]"), qk = qb.dataset.q, i = +o.dataset.o;
      if (qk[0] === "e") { const k = +qk.slice(1), ok = answer(qb, cur.l.ec[k].q, i); if (ok) { cur.ok[k] = true; const nb = box.querySelector("[data-a=next]"); if (nb) nb.disabled = false; } return; }
      const z = +qk.slice(1), q = cur.l.quiz[z];
      if (cur.qz[z] != null) return;
      cur.qz[z] = i === 0;
      qb.querySelectorAll(".lc-o").forEach(b => { b.disabled = true; const j = +b.dataset.o; if (j === 0) b.classList.add("good"); else if (j === i) b.classList.add("bad"); });
      qb.querySelector("[data-r=ex]").innerHTML = `<div class="lc-ex${i === 0 ? "" : " bad"}"><b>${i === 0 ? "✓ Exact." : "Raté."}</b>${q.ex ? " " + md(q.ex) : i === 0 ? "" : " La bonne réponse est en vert."}</div>`;
      if (Object.keys(cur.qz).length === cur.l.quiz.length) {
        const sc = Object.values(cur.qz).filter(Boolean).length, pass = sc >= 2;
        box.querySelector("[data-r=res]").innerHTML = pass ? `<div class="lc-ex"><b>${sc} / 3 : leçon réussie !</b> Ta notion passe au niveau « Je reconnais ». Il reste l'exercice sur ton PC, juste en dessous.</div>` : `<div class="lc-ex bad"><b>${sc} / 3.</b> Relis la leçon, puis recommence le quiz.</div><button type="button" class="btn full" data-a="retry">Recommencer le quiz</button>`;
        if (pass) { const l = cur.l; markDone(l, sc); const pr = box.querySelector("[data-r=pr]"); if (pr) pr.hidden = false; }
      }
      return;
    }
    const a = e.target.closest("[data-a]"); if (!a) return;
    const act = a.dataset.a;
    if (act === "next" && cur) { cur.k++; paint(box); window.scrollTo(0, 0); return; }
    if (act === "prev" && cur) { cur.k = Math.max(0, cur.k - 1); paint(box); window.scrollTo(0, 0); return; }
    if (act === "retry" && cur) { paint(box); return; }
    if (act === "ind" && cur) { const s = cur.l.pr.ind || [], el = box.querySelector("[data-r=ind]"), n = el.children.length; if (n < s.length) el.insertAdjacentHTML("beforeend", `<p class="lp-hint"><b>Indice ${n + 1}</b> · ${md(s[n])}</p>`); if (n + 1 >= s.length) { a.disabled = true; a.textContent = "Plus d'indice"; } return; }
    if (act === "pr" && cur) { markPr(cur.l); const r = rec(cur.l.id); a.textContent = r && r.p ? "Exercice fait ✓ (annuler)" : "J'ai fait l'exercice sur mon PC"; a.classList.toggle("primary", !(r && r.p)); return; }
    if (act === "build") { buildAide(box); return; }
    if (act === "copy") { const t = box.querySelector("[data-r=out]").dataset.txt || ""; if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => { a.textContent = "Copiée ✓"; }, () => { a.textContent = "Copie impossible"; }); }
  });
  document.addEventListener("input", e => {
    const box = document.getElementById("lpLecons"); if (!box || !box.contains(e.target)) return;
    const f = e.target.dataset.f, c = e.target.dataset.ck; if (f == null && c == null) return;
    const d = lget("aide") || {}; if (f) d[f] = e.target.value; else d["c" + c] = e.target.checked; lset("aide", d);
  });
  document.addEventListener("change", e => {
    const box = document.getElementById("lpLecons"); if (!box || !box.contains(e.target) || e.target.dataset.ck == null) return;
    const d = lget("aide") || {}; d["c" + e.target.dataset.ck] = e.target.checked; lset("aide", d);
  });

  function render() {
    const box = document.getElementById("lpLecons"); if (!box) return;
    const {h, a} = args(); if (h !== "lecons") return;
    if (a.lc === "aide") renderAide(box); else if (a.lc === "metiers") renderMetiers(box); else if (a.lc) renderLecon(box, a.lc); else renderList(box);
  }

  /* ---------- la leçon du jour, dans la carte « Aujourd'hui » ---------- */
  function todayStep() {
    const t = today(), doneToday = LECONS.find(l => { const r = rec(l.id); return r && r.d === t; });
    if (doneToday) return {done: true, t: "🎓 Ta leçon guidée", d: "Fait : **" + doneToday.t + "**. Pense à son exercice sur ton PC.", a: ""};
    if (window.LPPython && window.LPPython.main() === "py") return null; /* Python est le langage principal : une seule leçon par jour, celle de la page Python */
    const nx = nextLecon(); if (!nx) return null;
    return {done: false, t: "🎓 Ta leçon guidée", d: "**" + nx.t + "** · environ " + nx.dur + " min. " + nx.intro, a: "<a class=\"btn\" href=\"#lecons?lc=" + nx.id + "\">" + (lget("lec.pos." + nx.id) ? "Reprendre" : "Commencer") + "</a>"};
  }
  window.LPLecons = {LECONS, render, done: () => LECONS.filter(l => isDone(l.id)).length, total: LECONS.length, todayStep};
  const L42 = B(); if (L42.today) { L42.today.push(todayStep); if (L42.rerender) L42.rerender(); }
  addEventListener("hashchange", render);
  render();
})();
