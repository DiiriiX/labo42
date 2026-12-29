# Labo 42

Appli pour préparer la Piscine de 42 Lyon : parcours en six phases avec tests de passage, notions, 24 projets, dix exercices avec indices progressifs, 54 fiches de révision espacée, guides pas à pas, aide-mémoire, journal de séances, chrono, profil (calendrier des jours travaillés façon GitHub, statistiques, historique des bilans) veille tech, dev et cyber, et des outils pour s’entraîner : terminal d’entraînement avec 20 missions, quiz « Lire du code » (réponses vérifiées en compilant), examen blanc chronométré, décodeur d’erreurs (gcc, clang, norminette, terminal, Git), vérificateur de Norme et glossaire.

Installée depuis https://diiriix.github.io/labo42/ (Safari : Partager → Sur l'écran d'accueil ; Chrome : ⋮ → Installer l'application).

- `index.html` : l'appli (une seule page, style terminal).
- `lecons.js` : les leçons guidées (Apprendre › Leçons) : 14 cours pas à pas (méthode, C, web, réseau, sécurité, Python) avec questions, quiz final et exercice sur PC ; la leçon du jour dans la carte « Aujourd’hui », l’aide « Je bloque » et la page des métiers de la cyber.
- `python.js` et `python-data.js` : la page Python (Apprendre › Python) : 10 étapes, des leçons avec du code à lancer, 48 exercices corrigés automatiquement, 9 projets, des vidéos et un traducteur d’erreurs. Le contenu est dans `python-data.js`, le fonctionnement dans `python.js`.
- `py/` : [Skulpt](https://skulpt.org) 1.2.0, le moteur qui exécute Python dans la page, même hors connexion (licence dans `py/LICENSE-skulpt.txt`).
- `studio.js` : le Studio web : éditeur HTML, CSS et JavaScript avec aperçu en direct, console et 15 exercices vérifiés automatiquement.
- `cyber.js` : le Labo cyber : 19 défis simulés (crypto, journaux, web, réseau) dont les réponses sont vérifiées par empreinte SHA-256, une boîte à outils et un entraîneur de calcul réseau.
  La progression de ces trois modules est rangée dans `state.plus` et synchronisée avec le reste.
- `widget/labo42-widget.js` : le widget d’écran d’accueil pour iPhone (appli Scriptable). Le petit script collé dans Scriptable télécharge ce fichier à chaque mise à jour du widget ; il lit la progression dans `labo42-sync` avec le code copié depuis les réglages.
- `actus.json` : les actus de la veille, mises à jour par une tâche programmée.
- `manifest.webmanifest`, `sw.js`, icônes : ce qui la rend installable et utilisable hors connexion.
- Synchronisation : la progression est rangée dans le dépôt privé `labo42-sync` (fichier `parcours.json`, qui contient aussi les fiches révisées et les indices utilisés), avec le jeton saisi dans les réglages de chaque appareil. Le bilan du mentor du dimanche y est écrit dans `mentor.json`.
- `push/` : les notifications. `outbox.json` contient le prochain message (veille ou mentor) ; à chaque changement, l'action « Notifier » l'envoie aux téléphones de `subscriptions.json`. L'action « Rappels de séance » envoie les rappels du planning. `pause.json` liste les types autorisés. La clé privée est le secret `VAPID_PRIVATE_KEY` du dépôt.

## Notifications

- **Défi 42** (`defi.yml`) : une fois par jour, à une heure surprise comme BeReal (17 h-20 h 30 en semaine, 10 h-20 h le week-end). L'heure est calculée à partir de la date, de la même façon dans `push/send.js` et dans l'appli. L'heure réelle d'envoi est écrite dans `push/defi.json`.
- **Rappels de série** (`serie.yml`) : comme Duolingo, à 19 h 30 puis 22 h, seulement s'il n'a rien fait de la journée. Ils lisent la progression dans `labo42-sync` grâce au secret `SYNC_TOKEN` (le jeton de synchronisation de l'appli).
- **Rappel de séance** (`rappel.yml`) : à l'heure de la séance ; avec `SYNC_TOKEN`, il est personnalisé et ne part pas s'il a déjà travaillé.
- **Veille et mentor** (`notifier.yml`) : envoyés quand `push/outbox.json` change.
- `verif.yml` vérifie toutes les 2 heures que `SYNC_TOKEN` fonctionne et l'écrit dans `push/etat.json`.

Rien de personnel n'est écrit dans ce dépôt public ni dans les journaux des workflows : les messages personnalisés partent directement vers le téléphone.

## Moulinette

Sous chaque exercice, l’appli envoie le code collé dans le dépôt privé `labo42-sync` (`moulinette/inbox`). Un workflow de ce dépôt le corrige comme à 42 : norminette officielle, fonctions interdites, compilation `-Wall -Wextra -Werror` avec un main de test caché, puis tests comparés aux sorties attendues. Le résultat (`moulinette/results`) s’affiche sous l’exercice ; à 100/100, l’exercice est coché.
