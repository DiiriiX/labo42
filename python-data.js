/* Labo 42 · Python : le contenu (étapes, leçons, exercices, projets, vidéos).
   Jamais de solution ici : des explications, des exemples différents de l'exercice, et des indices progressifs.
   Écran de leçon : {h, p, run (code à lancer), note, q}. Question : la bonne réponse est toujours la première (l'ordre est mélangé).
   Test d'exercice : {in: réponses tapées, want: ce qui doit s'afficher, has: morceaux attendus, sub: change une donnée du code,
   add: lignes ajoutées après le code, n + ok: plusieurs lancements (hasard)}. */
(function () {
  "use strict";
  const YT = (id, t, qui, dur, s) => ({id, t, qui, dur, s: s || 0});
  const D = (s, t, dur) => YT("LamjAFnybo0", t, "Docstring", dur, s);
  const nums = o => (o.match(/-?\d+/g) || []).map(Number);

  const ETAPES = [
    /* ------------------------------------------------------------------ 1 */
    {n: 1, t: "Parler à Python", d: "Afficher, ranger, demander", nt: "y1", dur: 20,
      sais: "Tu sais afficher du texte, garder une information et poser une question.",
      lec: [
        {h: "Un programme, c'est une liste d'instructions", p: "Python lit ton fichier **de haut en bas** et exécute les lignes **une par une**.\n\nVoici un vrai programme. Touche **Lancer**, puis change le texte entre guillemets et relance.", run: "print(\"Bonjour\")\nprint(\"Je suis un programme Python\")"},
        {h: "print : afficher", p: "`print` veut dire « affiche ». Ce qu'il faut afficher va entre les parenthèses.\n\n- Du **texte** s'écrit entre guillemets : `\"Salut\"`.\n- Un **nombre** s'écrit sans guillemets : `42`.\n- Une **virgule** permet d'afficher plusieurs choses à la suite.", run: "print(\"Salut\")\nprint(42)\nprint(\"J'ai\", 3, \"jeux\")"},
        {h: "Vérifie", q: {q: "Quelle ligne affiche le mot Bonjour ?", ch: ["print(\"Bonjour\")", "print(Bonjour)", "Print(\"Bonjour\")", "print \"Bonjour\""], ex: "Il faut les guillemets (c'est du texte), les parenthèses, et `print` en minuscules : Python fait la différence entre `print` et `Print`."}},
        {h: "La variable : une boîte avec un nom", p: "Une **variable** garde une information pour plus tard. Le signe `=` veut dire « range dans ».\n\nLance ce code et compare les deux dernières lignes : sans guillemets, Python ouvre la boîte ; avec guillemets, il affiche juste le mot.", run: "pseudo = \"dirix\"\nprint(pseudo)\nprint(\"pseudo\")"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "ville = \"Lyon\"\nprint(\"ville\")", ch: ["ville", "Lyon", "\"ville\"", "Une erreur"], ex: "Il y a des guillemets autour de ville : c'est du texte. Pour afficher Lyon, il faudrait `print(ville)`."}},
        {h: "input : poser une question", p: "`input` affiche une question et **attend** que tu tapes une réponse, puis Entrée. La réponse est rangée dans la boîte.", run: "pseudo = input(\"Ton pseudo : \")\nprint(\"Bienvenue\", pseudo)"},
        {h: "Bien nommer tes boîtes", p: "Un nom de variable s'écrit en minuscules, sans espace ni accent, avec `_` entre les mots : `jeu_prefere`. Il ne commence jamais par un chiffre.\n\nChoisis un nom qui dit ce qu'il y a dedans : `age` est plus clair que `a`.", q: {q: "Quel nom de variable est correct ?", ch: ["jeu_prefere", "jeu préféré", "2jeux", "jeu-prefere"], ex: "Pas d'espace, pas de tiret (Python croirait à une soustraction), et pas de chiffre au début."}}
      ],
      ex: [
        {id: "1.1", f: "trois_lignes.py", t: "Trois lignes sur toi", c: "Affiche trois lignes : ton pseudo, ton jeu préféré, et ce que tu veux apprendre.", ex: "dirix\nMario Kart\nJe veux apprendre la cybersécurité", start: "# Une instruction print par ligne\n",
          tests: [{lab: "Ton programme affiche au moins 3 lignes", ok: o => o[0].split("\n").filter(l => l.trim()).length >= 3, want: "3 lignes de texte"}],
          ind: ["Chaque `print` affiche une ligne. Combien t'en faut-il ?", "Le texte se met entre guillemets, à l'intérieur des parenthèses.", "La forme d'une ligne : `print(\"mon texte\")`."],
          bravo: "Trois `print`, trois lignes : chaque `print` va à la ligne tout seul à la fin."},
        {id: "1.2", f: "langage.py", t: "Range avant d'afficher", c: "Range le mot `Python` dans une boîte appelée `langage`, puis affiche la phrase « J'apprends Python » **en utilisant la boîte**.", ex: "J'apprends Python", start: "langage = \n",
          need: [["La boîte langage contient « Python »", c => /langage\s*=\s*["']python["']/i.test(c)], ["Le print utilise la boîte langage", c => /print\([^\n]*\blangage\b/.test(c.replace(/f?"[^"\n]*"|f?'[^'\n]*'/g, m => /^f/.test(m) ? m : '""'))]],
          tests: [{want: "J'apprends Python"}],
          ind: ["Complète d'abord la première ligne : quel texte ranges-tu dans la boîte ?", "Dans `print`, il y a deux morceaux : du texte fixe et une boîte. Ils sont séparés par une virgule.", "L'apostrophe de J'apprends ne pose pas de problème si tu utilises des guillemets doubles `\"` autour du texte."],
          bravo: "Si demain tu apprends un autre langage, tu n'auras qu'un seul mot à changer : c'est tout l'intérêt des variables."},
        {id: "1.3", f: "perroquet.py", t: "Le perroquet", c: "Demande un mot, puis affiche-le **deux fois** sur la même ligne.", ex: "Un mot : coco\ncoco coco", start: "",
          tests: [{in: ["coco"], want: "coco coco"}, {in: ["python"], want: "python python"}],
          ind: ["Il te faut une boîte pour ranger le mot : sers-toi de `input`.", "Tu peux utiliser la même boîte plusieurs fois dans un seul `print`.", "Les morceaux d'un `print` sont séparés par des virgules, et Python ajoute l'espace."],
          bravo: "Une boîte peut servir autant de fois que tu veux : la lire ne la vide pas."},
        {id: "1.4", f: "bonjour.py", t: "La carte du joueur", c: "Pose deux questions (le pseudo, puis le jeu préféré), et affiche la phrase.", ex: "Ton pseudo : dirix\nTon jeu préféré : Mario Kart\ndirix joue à Mario Kart", start: "",
          tests: [{in: ["dirix", "Mario Kart"], want: "dirix joue à Mario Kart"}, {in: ["Zoé", "Tetris"], want: "Zoé joue à Tetris"}],
          ind: ["Deux questions, donc deux `input` et deux boîtes avec des noms différents.", "La phrase a trois morceaux : une boîte, du texte fixe, une boîte.", "Ce qui change selon le joueur est une boîte, ce qui ne change jamais est du texte entre guillemets."],
          bravo: "Tu l'as déjà réussi sur ton PC, et là tu viens de le refaire de mémoire : c'est comme ça qu'une notion rentre."},
        {id: "1.5", f: "erreurs1.py", t: "Trouve les erreurs", c: "Ce programme contient **3 erreurs**. Répare-le pour qu'il affiche la bonne phrase.", ex: "Ton prénom : Léa\nEnchanté Léa", start: "prenom = input(\"Ton prénom : )\nPrint(\"Enchanté\" prenom)\n",
          tests: [{in: ["Léa"], want: "Enchanté Léa"}, {in: ["Tom"], want: "Enchanté Tom"}],
          ind: ["Lance le programme et lis le message : il te donne le numéro de la ligne.", "Ligne 1 : compte les guillemets.", "Ligne 2 : regarde la première lettre, puis ce qui devrait séparer les deux morceaux."],
          bravo: "Guillemet oublié, majuscule, virgule oubliée : les trois erreurs les plus fréquentes quand on débute. Tu sais maintenant les repérer."}
      ],
      vid: [YT("psaDHhZ0cPs", "Apprendre le Python #1 : les bases", "Graven", "9 min"), YT("nvyX8JfoOWY", "Apprendre le Python #2 : les variables", "Graven", "11 min"), D(8788, "Récupérer ce que tape l'utilisateur", "2 min")]},

    /* ------------------------------------------------------------------ 2 */
    {n: 2, t: "Les nombres", d: "Calculer, et transformer du texte en nombre", nt: "y1", dur: 20,
      sais: "Tu sais calculer avec ce que tape l'utilisateur.",
      lec: [
        {h: "Python est une calculatrice", p: "Les opérations de base : `+`, `-`, `*` (multiplier), `/` (diviser), et `**` (puissance). Les parenthèses marchent comme en maths.", run: "print(7 + 3)\nprint(7 * 3)\nprint((2 + 3) * 4)\nprint(2 ** 10)"},
        {h: "Mettre une boîte à jour", p: "`points = points + 5` veut dire : prends ce qu'il y a dans la boîte, ajoute 5, et range le résultat **dans la même boîte**.\n\nIl existe un raccourci : `points += 5`.", run: "points = 10\npoints = points + 5\nprint(points)\npoints += 100\nprint(points)"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "vies = 3\nvies = vies - 1\nvies = vies - 1\nprint(vies)", ch: ["1", "3", "2", "vies - 1"], ex: "La boîte vaut 3, puis 2, puis 1. Chaque ligne repart de ce que contient la boîte à ce moment-là."}},
        {h: "Le piège : texte ou nombre ?", p: "Pour Python, `\"5\"` est du **texte** et `5` est un **nombre**. Avec du texte, `+` colle les morceaux au lieu d'additionner.", run: "print(\"5\" + \"5\")\nprint(5 + 5)"},
        {h: "int( ) : du texte vers un nombre", p: "`input` donne **toujours du texte**, même si tu tapes un nombre. Pour calculer, transforme-le avec `int( )`.\n\nPython commence par l'intérieur : `input` pose la question, puis `int` transforme la réponse.", run: "nombre = int(input(\"Un nombre : \"))\nprint(\"Le double :\", nombre * 2)", note: "Attention aux deux parenthèses à la fin : une pour input, une pour int."},
        {h: "Vérifie", q: {q: "Tu veux calculer l'âge de quelqu'un dans 5 ans. Quelle ligne est correcte ?", ch: ["age = int(input(\"Ton âge : \"))", "age = input(\"Ton âge : \")", "age = input(int(\"Ton âge : \"))", "age = \"int(input)\""], ex: "Sans `int`, `age` serait du texte et `age + 5` provoquerait une erreur. Et c'est la réponse de `input` qu'on transforme : `int` se met autour."}},
        {h: "Partager : // et %", p: "Tu as 17 bonbons pour 5 enfants :\n\n- `17 // 5` donne **3** : la part de chacun (division entière) ;\n- `17 % 5` donne **2** : ce qui reste.\n\nLe `%` sert tout le temps : si `n % 2` vaut 0, le nombre est pair.", run: "print(17 // 5)\nprint(17 % 5)\nprint(17 / 5)"},
        {h: "Les nombres à virgule", p: "Ils s'écrivent avec un **point** : `3.5`. Pour en lire un, on utilise `float( )` à la place de `int( )`. Et `round(x, 2)` arrondit à 2 chiffres après la virgule.", run: "prix = 4.99\nprint(prix * 3)\nprint(round(10 / 3, 2))", q: {q: "Que vaut `10 % 3` ?", ch: ["1", "3", "3.33", "0"], ex: "10 = 3 × 3 + 1 : il reste 1."}}
      ],
      ex: [
        {id: "2.1", f: "age.py", t: "Dans 10 ans", c: "Demande l'âge, puis affiche l'âge dans 10 ans.", ex: "Ton âge : 17\nDans 10 ans, tu auras 27 ans", start: "",
          tests: [{in: ["17"], want: "Dans 10 ans, tu auras 27 ans"}, {in: ["40"], want: "Dans 10 ans, tu auras 50 ans"}],
          ind: ["Tu vas calculer avec l'âge : texte ou nombre ?", "La phrase a trois morceaux : du texte, un calcul, du texte.", "Un `print` accepte un calcul entre deux virgules, par exemple `points + 5`."],
          bravo: "Tu as transformé, calculé, affiché : c'est la structure de presque tous les petits programmes."},
        {id: "2.2", f: "rectangle.py", t: "La surface d'un écran", c: "Demande la largeur, puis la hauteur (deux nombres entiers), et affiche la surface.", ex: "Largeur : 30\nHauteur : 20\nSurface : 600", start: "",
          tests: [{in: ["30", "20"], want: "Surface : 600"}, {in: ["7", "8"], want: "Surface : 56"}],
          ind: ["Deux questions, deux boîtes, et les deux doivent être des nombres.", "La surface d'un rectangle : largeur fois hauteur. Quel est le signe de la multiplication ?", "Si tu as une erreur avec `str`, il manque un `int( )` quelque part."],
          bravo: "Même méthode que pour l'âge, avec deux nombres. Tu commences à reconnaître le schéma."},
        {id: "2.3", f: "minutes.py", t: "Heures et minutes", c: "Demande une durée en minutes et convertis-la en heures et minutes.", ex: "Minutes : 135\n2 h 15 min", start: "",
          tests: [{in: ["135"], want: "2 h 15 min"}, {in: ["60"], want: "1 h 0 min"}, {in: ["59"], want: "0 h 59 min"}],
          ind: ["Dans une heure, il y a 60 minutes. Combien de fois 60 entre-t-il dans 135 ?", "« Combien de fois » : c'est `//`. « Combien il reste » : c'est `%`.", "La phrase a quatre morceaux : un nombre, `\"h\"`, un nombre, `\"min\"`."],
          bravo: "`//` et `%` vont toujours par deux quand on convertit : secondes en minutes, centimes en euros, pixels en lignes…"},
        {id: "2.4", f: "partage.py", t: "Le partage", c: "Demande un nombre de bonbons, puis un nombre d'enfants. Affiche la part de chacun et ce qui reste.", ex: "Bonbons : 17\nEnfants : 5\nChacun : 3\nReste : 2", start: "",
          tests: [{in: ["17", "5"], want: "Chacun : 3\nReste : 2"}, {in: ["20", "4"], want: "Chacun : 5\nReste : 0"}],
          ind: ["Relis l'écran « Partager : // et % » de la leçon.", "Deux résultats à afficher, donc deux `print`.", "Si tu obtiens 3.4, tu as utilisé `/` au lieu de `//`."],
          bravo: "Et avec 0 enfant ? Essaie avec le bouton Lancer : tu verras `ZeroDivisionError`. À l'étape 10, tu apprendras à éviter que ça plante."},
        {id: "2.5", f: "erreurs2.py", t: "Le total est faux", c: "Avec 5 et 7, ce programme affiche 57 au lieu de 12. Répare-le.", ex: "A : 5\nB : 7\nTotal : 12", start: "a = input(\"A : \")\nb = input(\"B : \")\nprint(\"Total :\", a + b)\n",
          tests: [{in: ["5", "7"], want: "Total : 12"}, {in: ["100", "1"], want: "Total : 101"}],
          ind: ["Que donne toujours `input` : du texte ou un nombre ?", "Avec du texte, `+` colle : \"5\" et \"7\" donnent \"57\".", "Il y a deux endroits à corriger."],
          bravo: "Ce bug n'affiche aucune erreur : le programme marche, mais le résultat est faux. Ce sont les plus sournois, d'où l'intérêt de tester avec des valeurs dont tu connais la réponse."}
      ],
      vid: [D(8264, "Les fonctions de conversion : int, str, float", "2 min"), D(10688, "Les opérateurs", "6 min")]},

    /* ------------------------------------------------------------------ 3 */
    {n: 3, t: "Le hasard et les belles phrases", d: "random et les f-strings", nt: "y1", dur: 15,
      sais: "Tu sais tirer au hasard et écrire des phrases propres : tout ce qu'il faut pour un premier jeu.",
      lec: [
        {h: "Des boîtes à outils : import", p: "Python est livré avec des **modules** : des boîtes à outils toutes prêtes. On en ouvre une avec `import`, tout en haut du fichier. C'est l'équivalent du `#include` en C.\n\n`random` est la boîte à outils du hasard. Lance ce code plusieurs fois.", run: "import random\n\nnombre = random.randint(1, 100)\nprint(nombre)"},
        {h: "randint et choice", p: "- `random.randint(1, 6)` tire un nombre entier de 1 à 6, **les deux compris** ;\n- `random.choice([\"pile\", \"face\"])` choisit un élément au hasard dans une liste.", run: "import random\n\nprint(random.choice([\"rouge\", \"vert\", \"bleu\"]))", q: {q: "Quels nombres peut donner `random.randint(1, 3)` ?", ch: ["1, 2 ou 3", "1 ou 2", "0, 1, 2 ou 3", "Seulement 2"], ex: "Avec `randint`, le premier et le dernier nombre sont compris tous les deux."}},
        {h: "Les f-strings : une phrase à trous", p: "Mets un `f` juste avant les guillemets, et écris tes boîtes entre `{ }` directement dans la phrase. C'est plus lisible que les virgules, et tu choisis toi-même les espaces.", run: "pseudo = \"dirix\"\nscore = 250\nprint(f\"{pseudo} : {score} points !\")"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "nom = \"Zoé\"\nprint(\"Salut {nom}\")", ch: ["Salut {nom}", "Salut Zoé", "Salut nom", "Une erreur"], ex: "Il manque le `f` devant les guillemets : Python affiche les accolades telles quelles. C'est l'oubli classique."}},
        {h: "Un calcul dans la phrase", p: "Entre les accolades, tu peux aussi écrire un calcul. Et `:.2f` affiche exactement 2 chiffres après la virgule, comme le `%.2f` du C.", run: "a = 4\nb = 2\nprint(f\"{a} + {b} = {a + b}\")\nprix = 3.5\nprint(f\"Prix : {prix:.2f} €\")"}
      ],
      ex: [
        {id: "3.1", f: "de.py", t: "Lancer un dé", c: "Affiche un nombre au hasard entre 1 et 6.", ex: "4", start: "",
          need: [["Tu utilises le module random", c => /import random|from random/.test(c)]],
          tests: [{n: 14, lab: "Toujours un nombre de 1 à 6", ok: o => o.every(x => { const v = nums(x); return v.length === 1 && v[0] >= 1 && v[0] <= 6; }), want: "un seul nombre, entre 1 et 6"}, {n: 14, lab: "Le nombre change d'un lancement à l'autre", ok: o => new Set(o.map(x => x.trim())).size > 1, want: "pas toujours le même nombre"}],
          ind: ["Quelle boîte à outils faut-il ouvrir en haut du fichier ?", "La fonction s'appelle `randint`, et elle est dans `random` : on écrit `random.` devant.", "`randint` a besoin de deux nombres : le plus petit et le plus grand."],
          bravo: "Tu viens d'écrire le cœur du lanceur de dés."},
        {id: "3.2", f: "pile_face.py", t: "Pile ou face", c: "Affiche `pile` ou `face`, au hasard.", ex: "face", start: "import random\n",
          tests: [{n: 16, lab: "Seulement pile ou face", ok: o => o.every(x => /^(pile|face)$/i.test(x.trim())), want: "pile ou face, rien d'autre"}, {n: 24, lab: "Les deux résultats sortent", ok: o => new Set(o.map(x => x.trim().toLowerCase())).size === 2, want: "parfois pile, parfois face"}],
          ind: ["Cherche dans la leçon la fonction qui choisit dans une liste.", "Une liste s'écrit entre crochets, avec des virgules : `[\"rouge\", \"vert\"]`.", "N'oublie pas d'afficher le résultat avec `print`."],
          bravo: "`random.choice` marche avec n'importe quelle liste : des cartes, des prénoms, des questions de quiz…"},
        {id: "3.3", f: "score.py", t: "L'affichage du score", c: "Demande le pseudo, puis le score, et affiche la phrase **exactement** comme dans l'exemple, avec une f-string.", ex: "Pseudo : dirix\nScore : 250\n[dirix] 250 points !", start: "",
          need: [["Tu utilises une f-string", c => /\bf["']/.test(c)]],
          tests: [{in: ["dirix", "250"], want: "[dirix] 250 points !", strict: 1}, {in: ["Zoé", "3"], want: "[Zoé] 3 points !", strict: 1}],
          ind: ["Écris d'abord la phrase entière entre guillemets, avec `[dirix]` et `250` en dur.", "Remplace ensuite `dirix` et `250` par tes boîtes entre `{ }`.", "Vérifie qu'il y a bien un `f` collé devant le premier guillemet."],
          bravo: "Avec des virgules, tu aurais eu des espaces en trop autour des crochets. La f-string affiche exactement ce que tu écris."},
        {id: "3.4", f: "deux_des.py", t: "Deux dés et leur total", c: "Lance deux dés et affiche l'addition.", ex: "4 + 2 = 6", start: "import random\n",
          tests: [{n: 14, lab: "L'addition est toujours juste", ok: o => o.every(x => { const v = nums(x); return v.length === 3 && v[0] + v[1] === v[2] && v[0] >= 1 && v[0] <= 6 && v[1] >= 1 && v[1] <= 6; }), want: "par exemple 4 + 2 = 6"}, {n: 20, lab: "Les deux dés sont indépendants", ok: o => o.some(x => { const v = nums(x); return v[0] !== v[1]; }), want: "les deux dés n'ont pas toujours la même valeur"}],
          ind: ["Il te faut deux tirages, rangés dans deux boîtes différentes.", "Si tu relances le dé dans la phrase, l'addition sera fausse : utilise tes boîtes.", "Une f-string avec trois trous : le premier dé, le deuxième, et leur somme."],
          bravo: "Tu as tout pour le projet « Le lanceur de dés » : il est débloqué dans l'onglet Projets."},
        {id: "3.5", f: "prix.py", t: "La facture", c: "Demande un prix (nombre à virgule) et une quantité, et affiche le total avec 2 chiffres après la virgule.", ex: "Prix : 2.5\nQuantité : 3\nTotal : 7.50 €", start: "",
          tests: [{in: ["2.5", "3"], want: "Total : 7.50 €"}, {in: ["10", "2"], want: "Total : 20.00 €"}, {in: ["0.99", "10"], want: "Total : 9.90 €"}],
          ind: ["Un prix comme 2.5 n'est pas un entier : quelle fonction utiliser à la place de `int` ?", "La quantité, elle, est un nombre entier.", "Pour les 2 chiffres après la virgule, regarde le dernier écran de la leçon : `:.2f` dans les accolades."],
          bravo: "`.2f` en Python, `%.2f` en C : la même idée, écrite un peu autrement."}
      ],
      vid: [D(14505, "Le module random", "5 min"), D(11314, "Concaténation et f-strings", "3 min")]},

    /* ------------------------------------------------------------------ 4 */
    {n: 4, t: "Choisir", d: "if, elif, else", nt: "y1", dur: 20,
      sais: "Tes programmes prennent des décisions.",
      lec: [
        {h: "if : seulement si…", p: "`if` veut dire « si ». Les lignes **décalées** en dessous s'exécutent seulement si la condition est vraie.\n\nLance deux fois : avec 20, puis avec 10.", run: "age = int(input(\"Ton âge : \"))\nif age >= 18:\n    print(\"Tu es majeur\")\nprint(\"Fin du programme\")", note: "Deux choses à ne jamais oublier : les deux-points : à la fin de la ligne du if, et les 4 espaces de décalage en dessous. En C, c'étaient des accolades."},
        {h: "else et elif", p: "- `else` : « sinon », dans tous les autres cas ;\n- `elif` : « sinon, si… », pour ajouter d'autres conditions.\n\nPython les essaie **dans l'ordre** et s'arrête à la première qui est vraie.", run: "temp = int(input(\"Température : \"))\nif temp < 0:\n    print(\"Il gèle\")\nelif temp < 20:\n    print(\"Il fait frais\")\nelse:\n    print(\"Il fait bon\")"},
        {h: "Comparer", p: "- `==` : égal à (deux signes !) ;\n- `!=` : différent de ;\n- `<` `>` `<=` `>=` : plus petit, plus grand, ou égal.\n\n`=` range dans une boîte, `==` compare.", q: {q: "Comment tester si le score est égal à 10 ?", ch: ["if score == 10:", "if score = 10:", "if score == 10", "if (score equals 10):"], ex: "Deux signes `=` pour comparer, et les deux-points à la fin."}},
        {h: "Le décalage fait tout", p: "Une ligne décalée appartient au `if`. Une ligne collée à gauche s'exécute **toujours**.", q: {q: "Que va afficher ce code ?", code: "score = 5\nif score > 10:\n    print(\"Bravo\")\nprint(\"Fin\")", ch: ["Fin", "Bravo puis Fin", "Bravo", "Rien"], ex: "5 n'est pas plus grand que 10 : « Bravo » est sauté. « Fin » n'est pas décalé : il s'affiche dans tous les cas."}},
        {h: "L'ordre compte", p: "Python s'arrête à la **première** condition vraie. C'est le même piège que dans ton programme `bissextile.c`.", run: "score = 95\nif score > 50:\n    print(\"Bien\")\nelif score > 90:\n    print(\"Excellent\")", q: {q: "Avec 95, on voudrait « Excellent ». Que faut-il changer ?", ch: ["Tester score > 90 en premier", "Remplacer elif par else", "Ajouter des guillemets autour de 95", "Rien, c'est impossible"], ex: "95 est aussi plus grand que 50 : le premier test est vrai, et Python ne regarde pas la suite. On teste toujours le cas le plus exigeant d'abord."}},
        {h: "and, or, not", p: "En C, tu écrivais `&&` et `||`. En Python, ce sont des mots :\n\n- `and` : les deux conditions sont vraies ;\n- `or` : au moins une est vraie ;\n- `not` : le contraire.", run: "age = 15\nif age >= 13 and age < 18:\n    print(\"Adolescent\")"}
      ],
      ex: [
        {id: "4.1", f: "majeur.py", t: "Majeur ou mineur", c: "Demande l'âge et affiche `Majeur` à partir de 18 ans, sinon `Mineur`.", ex: "Ton âge : 17\nMineur", start: "",
          tests: [{in: ["17"], want: "Mineur"}, {in: ["18"], want: "Majeur"}, {in: ["42"], want: "Majeur"}],
          ind: ["Deux cas seulement : `if` et `else` suffisent.", "Que doit-il se passer à 18 ans pile ? Choisis entre `>` et `>=`.", "Les deux `print` sont décalés de 4 espaces, et les lignes `if` et `else` finissent par `:`."],
          bravo: "Tu as pensé à tester 18 pile ? C'est un cas limite, et c'est là que se cachent les bugs."},
        {id: "4.2", f: "pair.py", t: "Pair ou impair", c: "Demande un nombre et affiche `pair` ou `impair`.", ex: "Nombre : 7\nimpair", start: "",
          tests: [{in: ["7"], want: "impair", strict: 1}, {in: ["10"], want: "pair", strict: 1}, {in: ["0"], want: "pair", strict: 1}],
          ind: ["Un nombre est pair quand on peut le partager en deux sans reste.", "Quel opérateur donne le reste d'une division ?", "Compare ce reste avec 0."],
          bravo: "`n % 2 == 0` : tu le reverras dans tous les langages, C compris."},
        {id: "4.3", f: "mention.py", t: "La mention", c: "Demande une note sur 20 et affiche : `Raté` en dessous de 10, `Passable` de 10 à 13, `Bien` de 14 à 15, `Très bien` à partir de 16.", ex: "Note : 14\nBien", start: "",
          tests: [{in: ["9"], want: "Raté"}, {in: ["10"], want: "Passable"}, {in: ["13"], want: "Passable"}, {in: ["14"], want: "Bien", strict: 1}, {in: ["16"], want: "Très bien"}, {in: ["20"], want: "Très bien"}],
          ind: ["Quatre cas : un `if`, deux `elif` et un `else`.", "Si tu commences par la plus haute note, chaque test suivant devient plus simple.", "Quand tu arrives au deuxième test, tu sais déjà que le premier était faux : pas besoin de le répéter."],
          bravo: "Un seul `if` et des `elif` : une seule réponse possible. Avec quatre `if` séparés, plusieurs mentions pourraient s'afficher."},
        {id: "4.4", f: "acces.py", t: "Accès autorisé", c: "Demande un mot de passe. Si c'est `python42`, affiche `Accès autorisé`, sinon `Accès refusé`.", ex: "Mot de passe : azerty\nAccès refusé", start: "",
          tests: [{in: ["azerty"], want: "Accès refusé"}, {in: ["python42"], want: "Accès autorisé"}, {in: ["Python42"], want: "Accès refusé"}],
          ind: ["Ici, tu compares du texte : pas besoin de `int`.", "Le bon mot de passe est du texte : il lui faut des guillemets.", "Pour comparer : un ou deux signes `=` ?"],
          bravo: "En vrai, on n'écrit jamais un mot de passe dans le code : n'importe qui peut le lire. On compare des empreintes : c'est expliqué dans la leçon guidée « Crypto »."},
        {id: "4.5", f: "double.py", t: "Double !", c: "Demande les valeurs de deux dés. Affiche `Double !` si elles sont égales, `Gagné !` si leur total est au moins 10, et `Raté` dans les autres cas.", ex: "Dé 1 : 6\nDé 2 : 5\nGagné !", start: "",
          tests: [{in: ["6", "5"], want: "Gagné !"}, {in: ["3", "3"], want: "Double !"}, {in: ["6", "6"], want: "Double !"}, {in: ["2", "4"], want: "Raté"}, {in: ["6", "4"], want: "Gagné !"}],
          ind: ["Regarde le cas 6 et 6 : les deux premières conditions sont vraies. Laquelle doit gagner ?", "L'ordre des conditions répond à cette question.", "Le total se calcule directement dans la condition : `if a + b >= …`."],
          bravo: "6 et 6 affiche « Double ! » et pas « Gagné ! » : tu as mis les conditions dans le bon ordre."},
        {id: "4.6", f: "erreurs3.py", t: "Répare la porte", c: "Ce programme contient **3 erreurs**. Avec le code 1234, il doit afficher `Porte ouverte`, sinon `Code faux`.", ex: "Code : 1234\nPorte ouverte", start: "code = input(\"Code : \")\nif code = \"1234\"\n    print(\"Porte ouverte\")\nelse:\nprint(\"Code faux\")\n",
          tests: [{in: ["1234"], want: "Porte ouverte", strict: 1}, {in: ["0000"], want: "Code faux", strict: 1}],
          ind: ["Ligne 2 : il y a deux erreurs. L'une est à la fin.", "Ligne 2, l'autre : ranger ou comparer ?", "Ligne 5 : à quel bloc appartient ce `print` ?"],
          bravo: "Deux-points oubliés, `=` au lieu de `==`, décalage oublié : les trois erreurs du `if`. Tu les reconnaîtras vite, maintenant."}
      ],
      vid: [YT("_AgUOsvMt8s", "Apprendre le Python #3 : les conditions", "Graven", "13 min"), D(12564, "Les structures conditionnelles", "14 min")]},

    /* ------------------------------------------------------------------ 5 */
    {n: 5, t: "Répéter tant que…", d: "La boucle while", nt: "y1", dur: 20,
      sais: "Tu sais répéter une action, et faire durer une partie jusqu'à la victoire.",
      lec: [
        {h: "while : tant que c'est vrai", p: "Tu la connais déjà : c'est la même qu'en C. Python répète les lignes décalées **tant que** la condition est vraie.", run: "i = 1\nwhile i <= 5:\n    print(i)\n    i = i + 1\nprint(\"Fini\")"},
        {h: "Les trois morceaux", p: "1. **Le départ**, avant la boucle : `i = 1`.\n2. **La condition** : `while i <= 5:`.\n3. **Ce qui avance**, à la fin de la boucle : `i = i + 1`.\n\nSans le troisième, la boucle ne s'arrête jamais. Essaie : efface la ligne `i = i + 1` et lance. L'appli l'arrêtera pour toi. Sur ton PC, c'est `Ctrl + C`.", run: "i = 1\nwhile i <= 3:\n    print(\"tour\", i)\n    i = i + 1"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1", ch: ["3, 2, 1", "3, 2, 1, 0", "0, 1, 2, 3", "Il ne s'arrête jamais"], ex: "Quand n vaut 0, la condition `n > 0` est fausse : la boucle s'arrête avant d'afficher 0."}},
        {h: "Répéter une question", p: "La boucle peut dépendre de ce que tape l'utilisateur : on ne sait pas d'avance combien de tours il y aura.", run: "reponse = \"\"\nwhile reponse != \"stop\":\n    reponse = input(\"Écris stop pour arrêter : \")\nprint(\"Au revoir\")", note: "On donne une valeur vide à reponse avant la boucle : sinon, Python ne pourrait pas tester la condition au premier tour."},
        {h: "break : sortir tout de suite", p: "`while True:` tourne sans fin, et `break` permet d'en sortir quand tu veux. Pratique quand on ne connaît la bonne condition qu'au milieu de la boucle.", run: "while True:\n    mot = input(\"Le mot magique : \")\n    if mot == \"abracadabra\":\n        break\n    print(\"Raté, essaie encore\")\nprint(\"Ouvert !\")"},
        {h: "Compter les tours", p: "Pour compter, il faut une boîte qui commence à 0 **avant** la boucle, et qui gagne 1 à chaque tour.", q: {q: "Où faut-il écrire `essais = 0` ?", ch: ["Avant la boucle", "Au début de la boucle", "À la fin de la boucle", "N'importe où"], ex: "Dans la boucle, le compteur reviendrait à 0 à chaque tour, et il ne compterait jamais plus de 1."}}
      ],
      ex: [
        {id: "5.1", f: "decollage.py", t: "Compte à rebours", c: "Demande un nombre, compte à rebours jusqu'à 1, puis affiche `Décollage !`.", ex: "Départ : 3\n3\n2\n1\nDécollage !", start: "",
          tests: [{in: ["3"], want: "3\n2\n1\nDécollage !", strict: 1}, {in: ["5"], want: "5\n4\n3\n2\n1\nDécollage !", strict: 1}],
          ind: ["Le départ, c'est ce que tape l'utilisateur.", "À chaque tour, le nombre diminue de 1. Jusqu'à quand faut-il continuer ?", "« Décollage » s'affiche une seule fois : est-il dans la boucle ou après ?"],
          bravo: "Départ, condition, avancer : les trois morceaux sont là."},
        {id: "5.2", f: "table.py", t: "La table de multiplication", c: "Demande un nombre et affiche sa table, de 1 à 10.", ex: "Table de : 7\n7 x 1 = 7\n7 x 2 = 14\n…\n7 x 10 = 70", start: "",
          tests: [{in: ["7"], want: Array.from({length: 10}, (_, i) => `7 x ${i + 1} = ${7 * (i + 1)}`).join("\n")}, {in: ["12"], want: Array.from({length: 10}, (_, i) => `12 x ${i + 1} = ${12 * (i + 1)}`).join("\n")}],
          ind: ["Deux nombres : celui de la table, qui ne change pas, et un compteur, de 1 à 10.", "Une f-string avec trois trous pour chaque ligne.", "Vérifie que le 10 s'affiche bien : `<` ou `<=` ?"],
          bravo: "Tu l'avais faite en C : compare les deux programmes. La même logique, avec deux fois moins de lignes."},
        {id: "5.3", f: "porte.py", t: "La porte blindée", c: "Demande le mot de passe **jusqu'à ce que** ce soit `python42`. À chaque erreur, affiche `Raté`. À la fin, affiche `Accès autorisé`.", ex: "Mot de passe : azerty\nRaté\nMot de passe : python42\nAccès autorisé", start: "",
          tests: [{in: ["azerty", "1234", "python42"], want: "Raté\nRaté\nAccès autorisé", strict: 1, all: 1}, {in: ["python42"], want: "Accès autorisé", strict: 1, all: 1}],
          ind: ["Une boucle `while`, et une question à l'intérieur.", "« Raté » ne doit pas s'afficher quand le mot de passe est bon.", "Deux façons de faire : `while True` avec `break`, ou une question avant la boucle et une autre dedans."],
          bravo: "En vrai, une bonne porte limite aussi le nombre d'essais, pour bloquer les attaques par force brute. Ajoute-le si tu veux : 3 essais maximum."},
        {id: "5.4", f: "somme.py", t: "La caisse", c: "Demande des nombres, encore et encore, jusqu'à ce qu'on tape 0. Affiche ensuite le total.", ex: "Nombre : 5\nNombre : 10\nNombre : 0\nTotal : 15", start: "",
          tests: [{in: ["5", "10", "0"], want: "Total : 15", all: 1}, {in: ["1", "2", "3", "4", "0"], want: "Total : 10", all: 1}, {in: ["0"], want: "Total : 0", all: 1}],
          ind: ["Il te faut une boîte `total`. Combien vaut-elle avant la boucle ?", "À chaque tour, tu ajoutes le nombre au total.", "Ajouter 0 ne change pas le total : tu peux donc l'ajouter sans risque."],
          bravo: "Une boîte qui grossit à chaque tour s'appelle un **accumulateur**. Tu t'en serviras tout le temps."},
        {id: "5.5", f: "essais.py", t: "Combien d'essais ?", c: "Le nombre secret est 7. Demande une proposition jusqu'à ce que le joueur trouve, puis affiche le nombre d'essais.", ex: "Ta proposition : 3\nTa proposition : 9\nTa proposition : 7\nTrouvé en 3 essais", start: "secret = 7\n",
          tests: [{in: ["3", "9", "7"], want: "Trouvé en 3 essais", all: 1}, {in: ["7"], want: "Trouvé en 1 essais", has: ["Trouvé en 1 essai"], all: 1}, {in: ["1", "2", "3", "4", "7"], want: "Trouvé en 5 essais", all: 1}],
          ind: ["Deux boîtes : la proposition, et le compteur d'essais.", "Le compteur gagne 1 à chaque proposition, même la bonne.", "La boucle continue tant que la proposition est différente du secret : `!=`."],
          bravo: "Remplace 7 par un nombre au hasard, ajoute « plus grand » et « plus petit » : tu as le projet « Plus ou moins ». Il est débloqué."}
      ],
      vid: [YT("BrknhzrHm8w", "Apprendre le Python #5 : les boucles", "Graven", "15 min"), D(19067, "La boucle while", "5 min")]},

    /* ------------------------------------------------------------------ 6 */
    {n: 6, t: "Répéter pour chaque…", d: "La boucle for et range", nt: "y1", dur: 15,
      sais: "Tu sais parcourir des nombres et des mots en une ligne.",
      lec: [
        {h: "for : quand on sait combien de fois", p: "`for i in range(5)` répète 5 fois. La boîte `i` vaut 0, puis 1, 2, 3 et 4 : elle avance toute seule.\n\nÀ 42, le `for` est interdit en C. En Python, utilise-le sans te priver.", run: "for i in range(5):\n    print(\"tour\", i)"},
        {h: "Choisir le départ et le pas", p: "- `range(1, 6)` : de 1 à 5. **Le dernier nombre n'est jamais compris.**\n- `range(0, 10, 2)` : de 2 en 2.", run: "for i in range(1, 6):\n    print(i)\nprint(\"---\")\nfor i in range(0, 10, 2):\n    print(i)", q: {q: "Quels nombres donne `range(1, 4)` ?", ch: ["1, 2, 3", "1, 2, 3, 4", "0, 1, 2, 3", "1, 4"], ex: "Le départ est compris, la fin ne l'est pas."}},
        {h: "Parcourir un mot", p: "`for` sait aussi lire un mot lettre par lettre. Pas besoin de numéro de case ni de `'\\0'` comme en C !", run: "for lettre in \"code\":\n    print(lettre)"},
        {h: "Chercher dans un mot", p: "`in` teste si une lettre se trouve dans un texte. C'est très pratique dans un `if`.", run: "if \"y\" in \"python\":\n    print(\"Il y a un y\")\nfor lettre in \"labo42\":\n    if lettre in \"0123456789\":\n        print(lettre, \"est un chiffre\")"},
        {h: "Construire un texte", p: "Tu peux coller des morceaux de texte avec `+`, un par tour. On part d'un texte **vide** : `\"\"`.\n\nEt `\"*\" * 5` répète un texte 5 fois.", run: "resultat = \"\"\nfor lettre in \"abc\":\n    resultat = resultat + lettre + \"-\"\nprint(resultat)\nprint(\"*\" * 5)"},
        {h: "while ou for ?", p: "- Tu sais **combien de fois** répéter, ou tu parcours quelque chose : `for`.\n- Tu répètes **jusqu'à ce qu'il se passe quelque chose** : `while`.", q: {q: "Tu redemandes un mot de passe jusqu'à ce qu'il soit bon. Quelle boucle ?", ch: ["while", "for", "Aucune, un if suffit", "Les deux en même temps"], ex: "On ne sait pas combien d'essais il faudra : c'est un `while`."}}
      ],
      ex: [
        {id: "6.1", f: "pairs.py", t: "Les nombres pairs", c: "Affiche les nombres pairs de 2 à 20, un par ligne.", ex: "2\n4\n6\n…\n20", start: "",
          tests: [{want: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20].join("\n"), strict: 1}],
          need: [["Tu utilises une boucle", c => /\b(for|while)\b/.test(c)]],
          ind: ["`range` accepte trois nombres : le départ, la fin, le pas.", "Attention : la fin n'est pas comprise. Que mettre pour que 20 s'affiche ?", "Autre solution : parcourir tous les nombres et tester s'ils sont pairs."],
          bravo: "Deux lignes suffisent. Et si le 20 manquait, tu sais maintenant pourquoi."},
        {id: "6.2", f: "triangle.py", t: "Le triangle d'étoiles", c: "Demande une hauteur et dessine un triangle.", ex: "Hauteur : 4\n*\n**\n***\n****", start: "",
          tests: [{in: ["4"], want: "*\n**\n***\n****", strict: 1}, {in: ["2"], want: "*\n**", strict: 1}],
          ind: ["La première ligne a 1 étoile, la deuxième 2, la troisième 3… Quel lien avec le numéro de la ligne ?", "Python sait répéter un texte : `\"*\" * 3`.", "Tes lignes commencent à 1 : choisis bien le départ de `range`, et sa fin."],
          bravo: "En C, il aurait fallu deux boucles l'une dans l'autre. Ici, `\"*\" * i` remplace la deuxième."},
        {id: "6.3", f: "voyelles.py", t: "Compte les voyelles", c: "Demande un mot en minuscules et affiche le nombre de voyelles (a, e, i, o, u, y).", ex: "Un mot : bonjour\n3 voyelles", start: "",
          tests: [{in: ["bonjour"], want: "3 voyelles"}, {in: ["python"], want: "2 voyelles"}, {in: ["grr"], want: "0 voyelles"}],
          ind: ["Un compteur qui part de 0, et une boucle sur les lettres.", "Pour tester une voyelle : `if lettre in \"aeiouy\":`.", "L'affichage se fait après la boucle, donc sans décalage."],
          bravo: "Un compteur, une boucle, un `if` : tu sauras faire pareil avec les chiffres d'un mot de passe ou les erreurs d'un journal."},
        {id: "6.4", f: "envers.py", t: "À l'envers", c: "Demande un mot et affiche-le à l'envers, avec une boucle `for`.", ex: "Un mot : salut\ntulas", start: "",
          need: [["Tu utilises une boucle for", c => /\bfor\b/.test(c)]],
          tests: [{in: ["salut"], want: "tulas"}, {in: ["python"], want: "nohtyp"}],
          ind: ["Pars d'un texte vide et ajoute une lettre à chaque tour.", "`resultat + lettre` ajoute la lettre à la fin. Et si tu l'ajoutais… de l'autre côté ?", "Fais-le à la main avec « abc » : quel est le résultat après chaque tour ?"],
          bravo: "Il existe un raccourci en Python, `mot[::-1]`, mais tu as compris ce qu'il fait derrière : c'est bien plus utile."},
        {id: "6.5", f: "fizzbuzz.py", t: "FizzBuzz", c: "Affiche les nombres de 1 à 15, mais remplace les multiples de 3 par `Fizz`, ceux de 5 par `Buzz`, et ceux des deux par `FizzBuzz`.", ex: "1\n2\nFizz\n4\nBuzz\n…\n14\nFizzBuzz", start: "",
          tests: [{want: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", strict: 1}],
          ind: ["Multiple de 3 : le reste de la division par 3 vaut 0.", "15 est multiple de 3 **et** de 5 : quel cas faut-il tester en premier ?", "Un `if`, deux `elif`, un `else`, dans une boucle `for`."],
          bravo: "FizzBuzz est une vraie question d'entretien d'embauche pour développeurs. Tu viens de la réussir."}
      ],
      vid: [D(18714, "La boucle for", "6 min"), D(19339, "continue et break", "2 min")]},

    /* ------------------------------------------------------------------ 7 */
    {n: 7, t: "Les listes", d: "Garder plusieurs choses ensemble", nt: "y2", dur: 20,
      sais: "Tu sais garder et parcourir plein de données : il est temps de coder « Craque le code ».",
      lec: [
        {h: "Une boîte à plusieurs cases", p: "Une **liste** garde plusieurs valeurs dans l'ordre, entre crochets. Les cases sont numérotées **à partir de 0**, comme les tableaux en C.\n\n`len` donne le nombre de cases, et `[-1]` la dernière.", run: "jeux = [\"Mario\", \"Zelda\", \"Tetris\"]\nprint(jeux[0])\nprint(jeux[-1])\nprint(len(jeux))"},
        {h: "Ajouter, retirer, chercher", p: "La liste grandit toute seule, pas besoin de prévoir sa taille :\n\n- `jeux.append(\"Doom\")` ajoute à la fin ;\n- `jeux.remove(\"Mario\")` retire ;\n- `\"Zelda\" in jeux` dit si c'est dedans.", run: "jeux = [\"Mario\", \"Zelda\"]\njeux.append(\"Doom\")\njeux.remove(\"Mario\")\nprint(jeux)\nif \"Zelda\" in jeux:\n    print(\"Zelda est dans la liste\")"},
        {h: "Vérifie", q: {q: "Que va afficher ce code ?", code: "l = [4, 8]\nl.append(1)\nprint(l[2], len(l))", ch: ["1 3", "8 2", "1 2", "Une erreur"], ex: "La liste devient [4, 8, 1]. La case 2 est la troisième, et il y a 3 cases."}},
        {h: "Parcourir une liste", p: "`for jeu in jeux` donne chaque élément, l'un après l'autre.\n\nSi tu as besoin du **numéro** de la case, utilise `range(len(...))`.", run: "scores = [12, 45, 7]\nfor s in scores:\n    print(s)\nfor i in range(len(scores)):\n    print(\"case\", i, \":\", scores[i])"},
        {h: "Remplir une liste avec une boucle", p: "On part d'une liste **vide** `[]`, et on ajoute un élément à chaque tour.", run: "import random\n\ndes = []\nfor i in range(3):\n    des.append(random.randint(1, 6))\nprint(des)"},
        {h: "Les outils tout prêts", p: "`sum` (total), `min`, `max`, `sorted` (trier), et `random.shuffle` pour mélanger.", run: "notes = [12, 8, 15]\nprint(sum(notes), min(notes), max(notes))\nprint(sorted(notes))", q: {q: "Avec `l = [10, 20, 30]`, que donne `l[3]` ?", ch: ["Une erreur : IndexError", "30", "0", "None"], ex: "Les cases vont de 0 à 2. La case 3 n'existe pas : contrairement au C, Python refuse au lieu de lire n'importe quoi en mémoire."}}
      ],
      ex: [
        {id: "7.1", f: "premier.py", t: "Le premier et le dernier", c: "Affiche le premier jeu de la liste, puis le dernier. Ton programme doit marcher même si la liste change de taille.", ex: "Mario\nTetris", start: "jeux = [\"Mario\", \"Zelda\", \"Doom\", \"Tetris\"]\n",
          tests: [{want: "Mario\nTetris", strict: 1}, {lab: "Avec une autre liste", sub: [/jeux\s*=\s*\[[^\]]*\]/, "jeux = [\"Pong\", \"Snake\"]"], want: "Pong\nSnake", strict: 1}],
          ind: ["Quel est le numéro de la première case ?", "Pour la dernière, un numéro négatif est bien pratique.", "Si tu écris `jeux[3]`, ça casse dès que la liste change."],
          bravo: "`[-1]` marche avec toutes les listes et tous les textes."},
        {id: "7.2", f: "moyenne.py", t: "La moyenne", c: "Demande 3 notes, range-les dans une liste, puis affiche leur moyenne.", ex: "Note : 10\nNote : 12\nNote : 14\nMoyenne : 12.0", start: "",
          tests: [{in: ["10", "12", "14"], has: ["Moyenne : 12"], want: "Moyenne : 12.0"}, {in: ["20", "0", "10"], has: ["Moyenne : 10"], want: "Moyenne : 10.0"}, {in: ["15", "16", "18"], has: ["Moyenne : 16.3"], want: "Moyenne : 16.33…"}],
          need: [["Tu utilises une liste", c => /\[/.test(c)]],
          ind: ["Trois fois la même question : une boucle `for` et `append`.", "La moyenne : le total divisé par le nombre de notes.", "`sum` donne le total, `len` le nombre de cases. Souviens-toi du bug de ton `notes.c` : on ne divise pas par un nombre écrit en dur."],
          bravo: "Avec `len`, ton programme marchera aussi pour 5 ou 30 notes. Dans ton `notes.c`, la division par 5.00 posait justement ce problème."},
        {id: "7.3", f: "maximum.py", t: "Le plus grand, sans max", c: "Affiche le plus grand nombre de la liste, **sans** utiliser `max` ni `sorted`.", ex: "89", start: "nombres = [12, 45, 7, 89, 23]\n",
          need: [["Sans max, sorted ni sort", c => !/\bmax\s*\(|\bsorted\s*\(|\.sort\s*\(/.test(c)]],
          tests: [{want: "89", strict: 1}, {lab: "Avec d'autres nombres", sub: [/nombres\s*=\s*\[[^\]]*\]/, "nombres = [99, 3, 4]"], want: "99", strict: 1}, {lab: "Avec des nombres négatifs", sub: [/nombres\s*=\s*\[[^\]]*\]/, "nombres = [-8, -3, -20]"], want: "-3", strict: 1}],
          ind: ["Fais-le à la main : tu retiens un nombre, et tu en changes quand tu en vois un plus grand.", "Il te faut une boîte pour « le plus grand vu jusqu'ici ». Avec quoi la remplir au départ ?", "Si tu commences à 0, que se passe-t-il quand tous les nombres sont négatifs ? Pars plutôt de la première case."],
          bravo: "Tu as géré les nombres négatifs : beaucoup de débutants tombent dans ce piège."},
        {id: "7.4", f: "courses.py", t: "La liste de courses", c: "Demande des articles jusqu'à ce qu'on tape `fin`. Affiche ensuite leur nombre, puis chaque article avec un tiret.", ex: "Article : pain\nArticle : lait\nArticle : fin\n2 articles\n- pain\n- lait", start: "",
          tests: [{in: ["pain", "lait", "fin"], want: "2 articles\n- pain\n- lait", strict: 1, all: 1}, {in: ["riz", "eau", "sel", "fin"], want: "3 articles\n- riz\n- eau\n- sel", strict: 1, all: 1}],
          ind: ["Deux boucles : une `while` pour demander, puis une `for` pour afficher.", "« fin » ne doit pas être ajouté à la liste : teste avant d'ajouter.", "Pour la ligne avec le tiret : `print(\"-\", article)`."],
          bravo: "Tu viens de combiner tout ce que tu sais : liste, `while`, `if`, `for`. C'est un vrai programme."},
        {id: "7.5", f: "bien_places.py", t: "Les bien placés", c: "Compte combien de chiffres sont **identiques et à la même place** dans les deux listes, et affiche ce nombre.", ex: "2", start: "secret = [4, 1, 7, 2]\nessai = [4, 7, 7, 9]\n",
          tests: [{want: "2", strict: 1}, {lab: "Quand tout est bon", sub: [/essai\s*=\s*\[[^\]]*\]/, "essai = [4, 1, 7, 2]"], want: "4", strict: 1}, {lab: "Quand rien n'est à sa place", sub: [/essai\s*=\s*\[[^\]]*\]/, "essai = [1, 4, 2, 7]"], want: "0", strict: 1}],
          ind: ["Tu dois comparer la case 0 avec la case 0, puis la 1 avec la 1…", "Il te faut donc le numéro de la case : `for i in range(4)`.", "Un compteur qui part de 0, et un `if` qui compare les deux cases numéro `i`."],
          bravo: "C'est la pièce la plus difficile de « Craque le code », et tu l'as faite. Le projet est débloqué !"}
      ],
      vid: [YT("kyxF5eH3Kic", "Apprendre le Python #4 : les listes", "Graven", "14 min"), D(15747, "Les listes, de A à Z", "42 min")]},

    /* ------------------------------------------------------------------ 8 */
    {n: 8, t: "Les fonctions", d: "Créer tes propres outils", nt: "y3", dur: 20,
      sais: "Tu sais découper un gros programme en petits morceaux réutilisables.",
      lec: [
        {h: "def : fabriquer un outil", p: "`print`, `input`, `len` sont des **fonctions**. Avec `def`, tu fabriques les tiennes.\n\nÉcrire la fonction ne l'exécute pas : il faut l'**appeler** par son nom, avec des parenthèses.", run: "def saluer():\n    print(\"Salut !\")\n    print(\"Bienvenue dans le jeu\")\n\nsaluer()\nsaluer()"},
        {h: "Les paramètres", p: "Un **paramètre** est une information que tu donnes à la fonction. Il s'écrit entre les parenthèses.", run: "def saluer(pseudo, niveau):\n    print(f\"{pseudo}, niveau {niveau}\")\n\nsaluer(\"dirix\", 3)\nsaluer(\"Zoé\", 12)"},
        {h: "return : donner un résultat", p: "`return` renvoie une valeur à celui qui a appelé la fonction, et la fonction s'arrête là. Tu peux ranger cette valeur ou calculer avec, comme en C.", run: "def carre(n):\n    return n * n\n\nresultat = carre(5)\nprint(resultat)\nprint(carre(3) + carre(4))"},
        {h: "print ou return ?", p: "`print` montre à l'écran. `return` donne la valeur **au programme**. Une fonction qui fait seulement `print` ne renvoie rien : `None`.", q: {q: "Que va afficher ce code ?", code: "def double(n):\n    return n * 2\n\ndouble(4)\nprint(double(5))", ch: ["10", "8 puis 10", "8", "Rien"], ex: "`double(4)` calcule 8, mais personne ne l'affiche : le résultat est perdu. Seul `print(double(5))` montre quelque chose."}},
        {h: "Les boîtes de la fonction restent dedans", p: "Une variable créée dans une fonction n'existe pas à l'extérieur. C'est une bonne chose : deux fonctions ne peuvent pas se mélanger les boîtes.", run: "def calcul():\n    secret = 42\n    return secret\n\nprint(calcul())\nprint(secret)", note: "La dernière ligne provoque une erreur, c'est normal : secret n'existe que dans la fonction. Pour récupérer la valeur, on utilise return."},
        {h: "Pourquoi découper ?", p: "- Tu donnes un **nom** à chaque morceau : le programme se lit presque comme du français.\n- Tu **testes** chaque morceau séparément.\n- Tu **réutilises** sans recopier.", q: {q: "Quelle fonction est la mieux nommée pour vérifier un mot de passe ?", ch: ["est_solide(mdp)", "f(x)", "truc()", "fonction2(mdp)"], ex: "Un bon nom dit ce que la fonction fait. `est_solide` annonce même la réponse : vrai ou faux."}}
      ],
      ex: [
        {id: "8.1", f: "double.py", t: "Ta première fonction", c: "Écris une fonction `triple(n)` qui **renvoie** trois fois n.", ex: "triple(4) renvoie 12", start: "def triple(n):\n    \n",
          tests: [{lab: "triple(4)", add: "print(triple(4))", want: "12", strict: 1}, {lab: "triple(0) + triple(10)", add: "print(triple(0) + triple(10))", want: "30", strict: 1}],
          ind: ["Renvoyer, c'est `return`, pas `print`.", "`n` contient le nombre reçu : que veux-tu en faire ?", "Une seule ligne suffit, décalée de 4 espaces."],
          bravo: "`triple(0) + triple(10)` marche parce que ta fonction **renvoie** un nombre. Avec `print`, on aurait eu une erreur."},
        {id: "8.2", f: "est_pair.py", t: "Vrai ou faux", c: "Écris `est_pair(n)` qui renvoie `True` si n est pair, `False` sinon.", ex: "est_pair(8) renvoie True\nest_pair(3) renvoie False", start: "",
          tests: [{lab: "est_pair(8)", add: "print(est_pair(8))", want: "True", strict: 1}, {lab: "est_pair(3)", add: "print(est_pair(3))", want: "False", strict: 1}, {lab: "est_pair(0)", add: "print(est_pair(0))", want: "True", strict: 1}],
          ind: ["Commence par `def est_pair(n):`.", "`True` et `False` s'écrivent avec une majuscule, sans guillemets.", "Astuce : une comparaison vaut déjà True ou False. Tu peux la renvoyer directement."],
          bravo: "Une fonction qui répond par oui ou non se lit très bien : `if est_pair(n):`."},
        {id: "8.3", f: "plus_grand.py", t: "Le plus grand des deux", c: "Écris `plus_grand(a, b)` qui renvoie le plus grand des deux nombres, sans utiliser `max`.", ex: "plus_grand(3, 9) renvoie 9", start: "",
          need: [["Sans max", c => !/\bmax\s*\(/.test(c)]],
          tests: [{lab: "plus_grand(3, 9)", add: "print(plus_grand(3, 9))", want: "9", strict: 1}, {lab: "plus_grand(12, 5)", add: "print(plus_grand(12, 5))", want: "12", strict: 1}, {lab: "plus_grand(4, 4)", add: "print(plus_grand(4, 4))", want: "4", strict: 1}],
          ind: ["Un `if`, et un `return` dans chaque cas.", "Après un `return`, la fonction s'arrête : le `else` n'est même pas obligatoire.", "Que renvoies-tu si les deux sont égaux ?"],
          bravo: "La même fonction s'écrit aussi en C : compare les deux, seuls les types et les accolades changent."},
        {id: "8.4", f: "compter.py", t: "Compter une lettre", c: "Écris `compter(mot, lettre)` qui renvoie le nombre de fois où la lettre apparaît, sans utiliser `.count`.", ex: "compter(\"banane\", \"a\") renvoie 2", start: "",
          need: [["Sans .count", c => !/\.count\s*\(/.test(c)]],
          tests: [{lab: "compter(\"banane\", \"a\")", add: "print(compter(\"banane\", \"a\"))", want: "2", strict: 1}, {lab: "compter(\"python\", \"z\")", add: "print(compter(\"python\", \"z\"))", want: "0", strict: 1}, {lab: "compter(\"\", \"a\")", add: "print(compter(\"\", \"a\"))", want: "0", strict: 1}],
          ind: ["C'est « Compte les voyelles », rangé dans une fonction.", "Le compteur part de 0 **dans** la fonction, avant la boucle.", "Attention au décalage de `return` : s'il est dans la boucle, la fonction s'arrête dès la première lettre."],
          bravo: "Le piège du `return` dans la boucle fait perdre des heures aux débutants. Pas à toi."},
        {id: "8.5", f: "solide.py", t: "Mot de passe solide ?", c: "Écris `est_solide(mdp)` qui renvoie `True` si le mot de passe a **au moins 8 caractères et au moins un chiffre**, sinon `False`.", ex: "est_solide(\"bonjour42\") renvoie True\nest_solide(\"bonjour\") renvoie False", start: "",
          tests: [{lab: "est_solide(\"bonjour42\")", add: "print(est_solide(\"bonjour42\"))", want: "True", strict: 1}, {lab: "est_solide(\"bonjour\")", add: "print(est_solide(\"bonjour\"))", want: "False", strict: 1}, {lab: "est_solide(\"abc1\")", add: "print(est_solide(\"abc1\"))", want: "False", strict: 1}, {lab: "est_solide(\"motdepasse\")", add: "print(est_solide(\"motdepasse\"))", want: "False", strict: 1}, {lab: "est_solide(\"1aaaaaaa\")", add: "print(est_solide(\"1aaaaaaa\"))", want: "True", strict: 1}],
          ind: ["Deux règles à vérifier : commence par la longueur, avec `len`.", "`lettre.isdigit()` dit si un caractère est un chiffre.", "Dès que tu trouves un chiffre, tu peux répondre. Et si tu arrives à la fin de la boucle sans en avoir trouvé ?"],
          bravo: "C'est ton testeur de mot de passe commencé en C, terminé en Python ! Deux projets sont débloqués : les mots de passe et le chiffre de César."}
      ],
      vid: [YT("sgJt64iTOYM", "Apprendre le Python #6 : les fonctions", "Graven", "18 min")]},

    /* ------------------------------------------------------------------ 9 */
    {n: 9, t: "Les dictionnaires", d: "Associer une clé à une valeur", nt: "y2", dur: 15,
      sais: "Tu sais ranger et compter des données, comme les analystes en cybersécurité.",
      lec: [
        {h: "Un annuaire", p: "Un **dictionnaire** associe une **clé** à une **valeur**, entre accolades. On retrouve la valeur grâce à sa clé, pas grâce à un numéro de case.", run: "services = {22: \"ssh\", 80: \"http\", 443: \"https\"}\nprint(services[22])\nprint(services[443])"},
        {h: "Ajouter, modifier, tester", p: "- `scores[\"Zoé\"] = 10` ajoute la clé, ou change sa valeur si elle existe déjà ;\n- `\"Zoé\" in scores` dit si la **clé** existe.", run: "scores = {\"dirix\": 250}\nscores[\"Zoé\"] = 10\nscores[\"dirix\"] = 300\nprint(scores)\nprint(\"Tom\" in scores)"},
        {h: "Quand la clé n'existe pas", p: "`scores[\"Tom\"]` provoque une erreur `KeyError`. Avec `.get`, tu choisis ce que tu obtiens à la place.", run: "scores = {\"dirix\": 250}\nprint(scores.get(\"dirix\", 0))\nprint(scores.get(\"Tom\", 0))", q: {q: "Que donne `d.get(\"x\", 0)` si la clé \"x\" n'existe pas ?", ch: ["0", "Une erreur", "None", "\"x\""], ex: "Le deuxième nombre est la valeur de secours."}},
        {h: "Parcourir", p: "`.items()` donne la clé et la valeur ensemble, à chaque tour.", run: "services = {22: \"ssh\", 80: \"http\"}\nfor port, nom in services.items():\n    print(f\"port {port} : {nom}\")"},
        {h: "Compter avec un dictionnaire", p: "La technique à retenir : la clé est ce qu'on compte, la valeur est le compteur. `.get(cle, 0) + 1` marche même la première fois.", run: "votes = [\"chat\", \"chien\", \"chat\", \"chat\"]\ntotal = {}\nfor v in votes:\n    total[v] = total.get(v, 0) + 1\nprint(total)", note: "C'est exactement ce que fait un outil de défense qui compte les tentatives de connexion par adresse IP."}
      ],
      ex: [
        {id: "9.1", f: "ports.py", t: "L'annuaire des ports", c: "Demande un numéro de port et affiche son service. S'il n'est pas dans le dictionnaire, affiche `inconnu`.", ex: "Port : 22\nssh", start: "services = {22: \"ssh\", 53: \"dns\", 80: \"http\", 443: \"https\"}\n",
          tests: [{in: ["22"], want: "ssh", strict: 1}, {in: ["443"], want: "https", strict: 1}, {in: ["9999"], want: "inconnu", strict: 1}],
          ind: ["Les clés du dictionnaire sont des nombres : que faut-il faire de la réponse de `input` ?", "Deux solutions : un `if … in services`, ou `.get`.", "Avec `.get`, tu peux donner « inconnu » comme valeur de secours."],
          bravo: "Tu te resserviras de ce dictionnaire dans ton scanner de ports."},
        {id: "9.2", f: "classement.py", t: "Le tableau des scores", c: "Affiche chaque joueur avec son score, dans l'ordre du dictionnaire.", ex: "dirix : 250\nZoé : 310\nTom : 90", start: "scores = {\"dirix\": 250, \"Zoé\": 310, \"Tom\": 90}\n",
          tests: [{want: "dirix : 250\nZoé : 310\nTom : 90", strict: 1}, {lab: "Avec d'autres joueurs", sub: [/scores\s*=\s*\{[^}]*\}/, "scores = {\"Ada\": 1, \"Linus\": 2}"], want: "Ada : 1\nLinus : 2", strict: 1}],
          ind: ["Une boucle `for` avec `.items()`.", "À chaque tour, tu reçois deux boîtes : donne-leur des noms clairs.", "Une f-string pour l'affichage."],
          bravo: "Et pour trouver le meilleur joueur ? `max(scores, key=scores.get)`. Essaie-le dans le bac à sable."},
        {id: "9.3", f: "lettres.py", t: "Combien de chaque lettre ?", c: "Demande un mot et affiche combien de fois chaque lettre apparaît, dans l'ordre où on les rencontre.", ex: "Un mot : banane\nb : 1\na : 2\nn : 2\ne : 1", start: "",
          tests: [{in: ["banane"], want: "b : 1\na : 2\nn : 2\ne : 1", strict: 1}, {in: ["oui"], want: "o : 1\nu : 1\ni : 1", strict: 1}],
          ind: ["Pars d'un dictionnaire vide : `{}`.", "Première boucle : compter, avec la technique `.get(…, 0) + 1`.", "Deuxième boucle, **après** la première : afficher."],
          bravo: "Compter les lettres, c'est l'**analyse de fréquences** : la technique qui casse les vieux chiffrements comme celui de César."},
        {id: "9.4", f: "suspect.py", t: "Trouve le suspect", c: "Cette liste contient l'adresse IP de chaque connexion ratée. Affiche les adresses qui ont **au moins 3 échecs**, avec leur nombre.", ex: "ALERTE 203.0.113.7 : 4 échecs", start: "echecs = [\"203.0.113.7\", \"192.168.1.5\", \"203.0.113.7\", \"198.51.100.2\", \"203.0.113.7\", \"203.0.113.7\"]\n",
          tests: [{want: "ALERTE 203.0.113.7 : 4 échecs", strict: 1}, {lab: "Avec un autre journal", sub: [/echecs\s*=\s*\[[^\]]*\]/, "echecs = [\"10.0.0.1\", \"10.0.0.2\", \"10.0.0.1\", \"10.0.0.2\", \"10.0.0.1\", \"10.0.0.2\", \"10.0.0.3\"]"], want: "ALERTE 10.0.0.1 : 3 échecs\nALERTE 10.0.0.2 : 3 échecs", strict: 1}],
          ind: ["Même méthode que pour les lettres : compter d'abord.", "Dans la deuxième boucle, ajoute un `if` avant d'afficher.", "Au moins 3 : `>` ou `>=` ?"],
          bravo: "Tu viens d'écrire le cœur d'un détecteur d'attaque par force brute. Des outils comme fail2ban font la même chose."}
      ],
      vid: [YT("3KjmH629rb4", "Les dictionnaires en Python : guide pour débutants", "", ""), YT("pbWAOHAd39U", "Les dictionnaires", "", "")]},

    /* ------------------------------------------------------------------ 10 */
    {n: 10, t: "Erreurs et fichiers", d: "try, except, open, et les bibliothèques", nt: "y4", dur: 20,
      sais: "Tes programmes ne plantent plus, et ils savent lire et écrire des fichiers.",
      lec: [
        {h: "try / except : prévoir l'erreur", p: "Si l'utilisateur tape `abc` au lieu d'un nombre, `int` provoque une erreur et le programme s'arrête. Avec `try`, tu essaies ; avec `except`, tu dis quoi faire si ça rate.\n\nLance deux fois : avec 5, puis avec abc.", run: "try:\n    n = int(input(\"Un nombre : \"))\n    print(\"Le double :\", n * 2)\nexcept ValueError:\n    print(\"Ce n'est pas un nombre\")"},
        {h: "Quelle erreur attraper ?", p: "Après `except`, écris le **nom** de l'erreur : c'est celui qui s'affiche à la dernière ligne du message. `ValueError`, `ZeroDivisionError`, `KeyError`…\n\nN'écris pas `except:` tout seul : tu cacherais aussi les vrais bugs.", q: {q: "Quelle erreur provoque `10 / 0` ?", ch: ["ZeroDivisionError", "ValueError", "SyntaxError", "Aucune, ça donne 0"], ex: "Une division par zéro est impossible : Python le dit clairement."}},
        {h: "Insister jusqu'à la bonne réponse", p: "`while True`, `try` et `break` forment un trio très utile : on redemande tant que la réponse n'est pas valable.", run: "while True:\n    try:\n        age = int(input(\"Ton âge : \"))\n        break\n    except ValueError:\n        print(\"Écris un nombre, par exemple 17\")\nprint(\"Merci\")"},
        {h: "Écrire un fichier (sur ton PC)", p: "`open` ouvre un fichier : `\"w\"` pour écrire (et effacer l'ancien contenu), `\"a\"` pour ajouter à la fin. `with` le referme tout seul.\n\nEssaie ce code **sur ton PC** : l'appli ne peut pas créer de fichiers.", code: "with open(\"scores.txt\", \"a\") as f:\n    f.write(\"dirix 250\\n\")", note: "Le \\n va à la ligne : write ne le fait pas tout seul, contrairement à print. Dans le terminal, cat scores.txt affiche le résultat."},
        {h: "Lire un fichier (sur ton PC)", p: "Une boucle `for` sur le fichier donne une ligne à chaque tour. `.strip()` enlève le retour à la ligne, et `.split()` découpe la ligne en mots.", code: "with open(\"scores.txt\") as f:\n    for ligne in f:\n        mots = ligne.strip().split()\n        print(mots[0], \"a\", mots[1], \"points\")", q: {q: "Que donne `\"dirix 250\".split()` ?", ch: ["[\"dirix\", \"250\"]", "[\"dirix 250\"]", "\"dirix\"", "250"], ex: "Une liste de mots, coupée aux espaces. Attention : `\"250\"` est encore du texte."}},
        {h: "Installer une bibliothèque (sur ton PC)", p: "Pour un bot Discord ou un site, il faut des outils qui ne sont pas livrés avec Python. On les installe avec `pip`, dans un **environnement virtuel** : un dossier à part pour chaque projet. Sur Ubuntu, c'est obligatoire.", code: "sudo apt install python3-venv\ncd ~/dev/python/jeux\npython3 -m venv .venv\nsource .venv/bin/activate\npip install flask", note: "Quand l'environnement est activé, (.venv) s'affiche au début de la ligne du terminal. Pour en sortir : deactivate. Ajoute .venv/ dans ton fichier .gitignore."}
      ],
      ex: [
        {id: "10.1", f: "sans_planter.py", t: "Sans planter", c: "Demande un nombre et affiche son double. Si ce n'est pas un nombre, affiche `Ce n'est pas un nombre`.", ex: "Un nombre : abc\nCe n'est pas un nombre", start: "",
          tests: [{in: ["12"], want: "24"}, {in: ["abc"], want: "Ce n'est pas un nombre"}, {in: [""], lab: "Si on appuie juste sur Entrée", want: "Ce n'est pas un nombre"}],
          ind: ["La ligne qui peut provoquer l'erreur va dans le `try`.", "`int(\"abc\")` provoque une `ValueError`.", "`try:` et `except ValueError:` finissent par deux-points, et leurs lignes sont décalées."],
          bravo: "Un bon programme ne fait jamais confiance à ce que tape l'utilisateur. C'est aussi la règle n°1 de la sécurité."},
        {id: "10.2", f: "insister.py", t: "Insiste !", c: "Redemande un nombre jusqu'à ce que la réponse soit valable, puis affiche `Merci : ` suivi du nombre.", ex: "Un nombre : abc\nUn nombre : 5\nMerci : 5", start: "",
          tests: [{in: ["abc", "", "5"], want: "Merci : 5", all: 1}, {in: ["8"], want: "Merci : 8", all: 1}],
          ind: ["Le trio de la leçon : `while True`, `try`, `break`.", "Où mettre `break` pour ne sortir que si `int` a réussi ?", "Le « Merci » s'affiche après la boucle."],
          bravo: "Garde ce morceau de code : tu le réutiliseras dans tous tes jeux. Encore mieux, fais-en une fonction !"},
        {id: "10.3", f: "division.py", t: "La division prudente", c: "Demande deux nombres et affiche le résultat de la division. Si le deuxième est 0, affiche `Impossible de diviser par 0`.", ex: "A : 10\nB : 4\nRésultat : 2.5", start: "",
          tests: [{in: ["10", "4"], want: "Résultat : 2.5"}, {in: ["7", "0"], want: "Impossible de diviser par 0"}],
          ind: ["Deux solutions : un `if` avant de diviser, ou `try` et `except ZeroDivisionError`.", "Attention : `/` ou `//` ?", "Avec `try`, le `print` du résultat reste dans le `try`."],
          bravo: "Tu as fini les bases de Python ! Les gros projets t'attendent : l'analyse de journal, ton scanner de ports, un bot Discord et un site."}
      ],
      vid: [D(13886, "Comprendre les erreurs", "9 min"), D(20709, "Projet : la calculatrice qui ne plante pas", "7 min")]}
  ];

  /* ------------------------------------------------------------------ projets */
  const JOURNAL = `Dec 28 03:12:41 srv sshd[2291]: Failed password for root from 203.0.113.77 port 41102 ssh2
Dec 28 03:12:44 srv sshd[2291]: Failed password for root from 203.0.113.77 port 41102 ssh2
Dec 28 03:12:48 srv sshd[2293]: Failed password for test from 203.0.113.77 port 41130 ssh2
Dec 28 03:12:53 srv sshd[2295]: Failed password for oracle from 203.0.113.77 port 41162 ssh2
Dec 28 03:13:02 srv sshd[2297]: Failed password for admin from 203.0.113.77 port 41190 ssh2
Dec 28 03:13:15 srv sshd[2301]: Failed password for ubuntu from 198.51.100.23 port 52011 ssh2
Dec 28 03:13:31 srv sshd[2303]: Failed password for admin from 203.0.113.77 port 41244 ssh2
Dec 28 08:02:10 srv sshd[2410]: Failed password for dirix from 192.168.1.10 port 50310 ssh2
Dec 28 08:02:19 srv sshd[2410]: Accepted password for dirix from 192.168.1.10 port 50310 ssh2
Dec 28 09:40:55 srv sshd[2502]: Failed password for ubuntu from 198.51.100.23 port 52144 ssh2
`;
  const PROJETS = [
    {id: "des", t: "Le lanceur de dés", ap: 3, lv: "Facile", h: "30 min", f: "jeux/des.py", pitch: "Ton tout premier vrai programme : il demande ton pseudo, lance deux dés et annonce le total.",
      voir: "Ton pseudo : dirix\ndirix a fait 4 et 2. Total : 6",
      et: [["Demande le pseudo et souhaite la bienvenue", "Tu l'as déjà fait dans l'exercice 1.4."], ["Lance un premier dé et affiche-le", "Relance plusieurs fois : est-ce que le nombre change ?"], ["Ajoute un deuxième dé", "Peux-tu réutiliser la même boîte ? Que deviendrait le premier résultat ?"], ["Calcule le total et affiche tout sur une ligne", "Une f-string avec quatre trous."], ["Teste au moins 5 lancements", "Vérifie l'addition à la main à chaque fois."]],
      plus: ["Affiche « Double ! » quand les deux dés sont égaux (étape 4).", "Fais jouer deux joueurs et annonce le gagnant (étape 4).", "Propose de rejouer (étape 5)."], vid: []},
    {id: "plus", t: "Plus ou moins", ap: 5, lv: "Facile", h: "1 h", f: "jeux/plus_ou_moins.py", pitch: "L'ordinateur choisit un nombre de 1 à 100. À toi de le trouver, avec ses indices.",
      voir: "Je pense à un nombre entre 1 et 100.\nTa proposition : 50\nC'est plus petit\nTa proposition : 25\nC'est plus grand\nTa proposition : 37\nGagné en 3 essais !",
      et: [["Choisis un nombre secret au hasard", "Affiche-le pendant que tu programmes : c'est plus facile pour tester. Tu l'enlèveras à la fin."], ["Demande une proposition et réponds « plus grand » ou « plus petit »", "Trois cas possibles : lesquels ?"], ["Répète jusqu'à la bonne réponse", "Quelle boucle, quand on ne sait pas combien de tours il y aura ?"], ["Compte les essais", "Le compteur part de 0 avant la boucle."], ["Teste les cas limites", "Trouver du premier coup, proposer 1, proposer 100, proposer 500."]],
      plus: ["Limite à 7 essais. Pourquoi 7 suffisent-ils toujours, si on joue bien ?", "Ajoute trois niveaux de difficulté.", "Garde le meilleur score de la partie."], vid: [D(22276, "Le même jeu en vidéo, à regarder seulement après l'avoir fini", "15 min")]},
    {id: "craque", t: "Craque le code", ap: 7, lv: "Moyen", h: "2 à 3 h", f: "jeux/craque.py", pitch: "Un code secret de 4 chiffres, 10 essais. Ton jeu de hacker, celui que tu as choisi pour débuter.",
      voir: "Code à 4 chiffres : 1234\n2 chiffres bien placés. Il te reste 9 essais.\nCode à 4 chiffres : 1794\nCRAQUÉ en 2 essais !",
      et: [["Crée le code secret : une liste de 4 chiffres au hasard, de 0 à 9", "Une boucle qui tourne 4 fois, et `append`. Affiche le secret pendant que tu programmes."], ["Lis la proposition et transforme-la en liste de nombres", "Le joueur tape « 1234 » : c'est un texte de 4 caractères. Comment parcourt-on un texte ?"], ["Compte les chiffres bien placés", "C'est l'exercice 7.5."], ["Fais durer la partie : 10 essais maximum", "Deux façons de finir : gagner ou épuiser ses essais. Laquelle fait sortir de la boucle avant la fin ?"], ["Refuse les mauvaises réponses", "Que se passe-t-il si on tape « 12 » ou « abcd » ? `len` et `.isdigit()` peuvent t'aider."], ["Cache le secret et fais jouer quelqu'un", "Regarde où il hésite : tes messages sont-ils clairs ?"]],
      plus: ["Compte aussi les chiffres présents mais **mal placés**.", "Range chaque partie du programme dans une fonction (étape 8).", "Ajoute un mode difficile : 6 chiffres, 8 essais."], vid: []},
    {id: "mdp", t: "Le coffre à mots de passe", ap: 8, lv: "Moyen", h: "2 h", f: "jeux/mots_de_passe.py", pitch: "Un programme qui fabrique des mots de passe solides, et qui note ceux qu'on lui donne.",
      voir: "1. Créer un mot de passe\n2. Tester un mot de passe\nTon choix : 1\nLongueur : 14\nq7R!mZ2pLx@9vT",
      et: [["Écris une fonction qui fabrique un mot de passe", "Un texte vide, une boucle, et un caractère au hasard ajouté à chaque tour. Le module `string` contient `ascii_letters` et `digits`."], ["Remplace random par secrets", "`random` est prévisible, il ne convient pas à la sécurité. `secrets.choice` s'utilise pareil. Il marche sur ton PC, pas dans l'appli."], ["Écris une fonction qui donne une note de 0 à 5", "Un point par règle respectée : la longueur, une majuscule, une minuscule, un chiffre, un symbole."], ["Ajoute un menu", "Il se répète jusqu'à ce qu'on choisisse de quitter."], ["Teste avec des mots de passe inventés", "Jamais avec les tiens."]],
      plus: ["Refuse les mots de passe trop connus : azerty, 123456, motdepasse…", "Fabrique des phrases de passe avec 4 mots au hasard."], vid: [D(18279, "Exercice : vérificateur de mot de passe", "6 min")]},
    {id: "cesar", t: "Le chiffre de César", ap: 8, lv: "Moyen", h: "2 h", f: "jeux/cesar.py", pitch: "Chiffre des messages, déchiffre-les, puis casse le code sans connaître la clé.",
      voir: "Message : BONJOUR\nClé : 3\nERQMRXU",
      et: [["Décale une seule lettre", "`ord(\"A\")` donne 65 et `chr(66)` donne « B ». Tu l'as déjà fait en C : c'est la même idée."], ["Gère la fin de l'alphabet", "Après Z, on revient à A. `%` peut t'éviter un `if`."], ["Écris chiffrer(message, cle)", "Que faire des espaces et de la ponctuation ?"], ["Écris dechiffrer(message, cle)", "Peux-tu réutiliser chiffrer au lieu de tout réécrire ?"], ["Casse un message sans la clé", "Il n'y a que 25 clés possibles. Affiche tous les essais : l'œil repère le bon."]],
      plus: ["Trouve la clé automatiquement, en comptant les lettres (étape 9) : en français, la plus fréquente est le e.", "Compare ton programme avec ta version en C."], vid: []},
    {id: "journal", t: "Le détecteur d'intrus", ap: 10, lv: "Moyen", h: "3 h", f: "jeux/detecteur.py", pitch: "Ton programme lit le journal d'un serveur et repère qui essaie d'entrer de force. Le quotidien d'un analyste en cybersécurité.",
      voir: "10 lignes lues, 9 échecs\nALERTE 203.0.113.77 : 6 échecs\nRapport enregistré dans rapport.txt", doc: ["auth.log", JOURNAL],
      et: [["Crée le fichier auth.log", "Copie le journal d'exemple ci-dessus, puis `code jeux/auth.log`, colle et enregistre."], ["Lis le fichier ligne par ligne et compte les lignes", "Relis l'écran « Lire un fichier » de l'étape 10."], ["Garde seulement les échecs", "Quel texte est présent dans toutes ces lignes, et dans aucune autre ?"], ["Récupère l'adresse IP", "Découpe la ligne avec `.split()`, affiche le résultat, et cherche dans quelle case se trouve l'adresse."], ["Compte les échecs par adresse et affiche une alerte à partir de 5", "C'est l'exercice 9.4."], ["Écris le rapport dans un fichier", "`open(\"rapport.txt\", \"w\")`."]],
      plus: ["Trie les adresses, de la plus active à la moins active.", "Repère une attaque **réussie** : des échecs, puis « Accepted » depuis la même adresse.", "Essaie sur le vrai journal de ta machine Ubuntu."], vid: []},
    {id: "scan", t: "Ton scanner de ports", ap: 10, lv: "Costaud", h: "4 h", f: "jeux/scanner.py", pitch: "Il teste les ports de ta machine et affiche ceux qui sont ouverts, avec le nom du service.",
      loi: "Scanne seulement ta propre machine (127.0.0.1) ou tes machines virtuelles. Scanner celle de quelqu'un d'autre sans autorisation est interdit.",
      voir: "Cible : 127.0.0.1, ports 1 à 9000\n8000 ouvert   http de test\n1 port ouvert, scan terminé en 0.8 s", fiche: "P8",
      et: [["Ouvre une porte pour t'entraîner", "Dans un deuxième terminal : `python3 -m http.server 8000`. Laisse-le tourner."], ["Découvre le module socket", "`s = socket.socket()` crée une prise. `s.settimeout(0.5)` limite l'attente. `s.connect_ex((adresse, port))` toque à la porte et renvoie **0** si elle est ouverte. N'oublie pas `s.close()`."], ["Écris une fonction port_ouvert(adresse, port)", "Elle renvoie True ou False. Teste-la avec 8000, puis 8001."], ["Scanne une plage de ports", "Une boucle `for` et ta fonction."], ["Affiche le nom du service", "Le dictionnaire de l'exercice 9.1, et `.get` pour les inconnus."], ["Mesure la durée", "`time.time()` avant et après."], ["Compare avec nmap", "`nmap -p 1-9000 127.0.0.1` : trouvez-vous la même chose ?"]],
      plus: ["Enregistre les résultats dans un fichier : il servira à ton site.", "Rends-le beaucoup plus rapide avec des threads.", "Refais-le en C : tu sauras déjà comment il marche."], vid: [YT("4xFOQ7BB3eI", "Python pour hacker éthique : les sockets", "", ""), YT("0OxMblzjcXI", "Python pour hacker éthique : scanner de ports (après avoir essayé seul)", "", "")]},
    {id: "bot", t: "Ton bot Discord", ap: 10, lv: "Costaud", h: "une semaine", f: "jeux/bot.py", pitch: "Un bot sur ton serveur, qui répond à tes commandes et propose de jouer à « Craque le code ».",
      voir: "toi : !ping\nbot : pong !\ntoi : !de\nbot : Tu as fait 5",
      loi: "Le jeton du bot est un mot de passe : quiconque le possède contrôle ton bot. Ne l'écris jamais dans ton code et ne l'envoie jamais sur GitHub. S'il fuite, régénère-le tout de suite.", fiche: "P39",
      et: [["Crée ton application sur le portail développeur de Discord", "Dans la partie Bot : récupère le jeton et active « Message Content Intent ». Invite ensuite le bot sur un serveur à toi."], ["Prépare le projet", "Un environnement virtuel, puis `pip install discord.py python-dotenv` (dernier écran de l'étape 10)."], ["Mets le jeton à l'abri", "Un fichier `.env`, et `.env` ajouté dans `.gitignore` **avant** ton premier commit."], ["Fais répondre « pong ! » à !ping", "La documentation de discord.py donne un exemple minimal : lis-le ligne par ligne avant de le recopier."], ["Ajoute une commande !de", "Tu sais déjà tirer un nombre au hasard."], ["Adapte « Craque le code »", "Un bot ne peut pas utiliser `input`. Où garder le code secret entre deux messages ? Et si deux personnes jouent en même temps ?"]],
      plus: ["Affiche un classement avec un dictionnaire.", "Une commande qui montre le résultat de ton dernier scan."], vid: [YT("vDmed9KcGRc", "Codez un bot Discord en 10 minutes (Python)", "", "")]},
    {id: "site", t: "Le site de tes scans", ap: 10, lv: "Costaud", h: "1 à 2 semaines", f: "jeux/site/app.py", pitch: "Une page web, à toi, qui affiche les résultats de ton scanner. Python fait le travail, ton HTML et ton CSS font le style.",
      voir: "http://127.0.0.1:5000\n→ Tableau : port · état · service · date du scan", fiche: "P35",
      et: [["Installe Flask et affiche « Bonjour » dans ton navigateur", "Un environnement virtuel, `pip install flask`, puis l'exemple minimal de la documentation."], ["Fais enregistrer ses résultats à ton scanner", "Le module `json` écrit une liste ou un dictionnaire dans un fichier : `json.dump`, puis `json.load` pour relire."], ["Affiche les résultats dans un tableau HTML", "Un dossier `templates`, et une boucle `{% for … %}` dans la page. Reprends la page du Studio web."], ["Ajoute ton CSS", "Un dossier `static`. Ouvert en rouge, fermé en gris ?"], ["Garde l'historique des scans", "Une page par date, ou un tableau de plus."]],
      plus: ["Un bouton « Relancer le scan ».", "Compare deux scans : quel port s'est ouvert depuis hier ?"], vid: [YT("Ihp_cG7c2Rk", "Tutoriel Flask #1 : découverte, routes et templates", "", "")]}
  ];

  const LONG = [
    {t: "Apprendre le Python : la série de Graven", d: "Des vidéos courtes de 10 à 18 minutes, une notion à la fois. Celles des 6 premiers épisodes sont rangées dans tes étapes. Il utilise un autre éditeur que VS Code, mais le code est le même.", u: "https://www.youtube.com/playlist?list=PLMS9Cy4Enq5JmIZtKE5OHJCI3jZfpASbR"},
    {t: "Apprendre Python de A à Z : Docstring", d: "Une seule très longue vidéo, découpée en chapitres. Ne la regarde pas d'un coup : les liens de tes étapes t'amènent directement au bon moment.", u: "https://www.youtube.com/watch?v=LamjAFnybo0"}
  ];
  window.LPPyData = {ETAPES, PROJETS, LONG};
})();
