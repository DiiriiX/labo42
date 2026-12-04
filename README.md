# Labo 42

Appli pour préparer la Piscine de 42 Lyon : parcours en six phases avec tests de passage, notions, 24 projets, dix exercices avec indices progressifs, 54 fiches de révision espacée, guides pas à pas, aide-mémoire, journal de séances, chrono, profil (calendrier des jours travaillés façon GitHub, statistiques, historique des bilans) et veille tech, dev et cyber.

Installée depuis https://diiriix.github.io/labo42/ (Safari : Partager → Sur l'écran d'accueil ; Chrome : ⋮ → Installer l'application).

- `index.html` : l'appli (une seule page, style terminal).
- `actus.json` : les actus de la veille, mises à jour par une tâche programmée.
- `manifest.webmanifest`, `sw.js`, icônes : ce qui la rend installable et utilisable hors connexion.
- Synchronisation : la progression est rangée dans le dépôt privé `labo42-sync` (fichier `parcours.json`, qui contient aussi les fiches révisées et les indices utilisés), avec le jeton saisi dans les réglages de chaque appareil. Le bilan du mentor du dimanche y est écrit dans `mentor.json`.
- `push/` : les notifications. `outbox.json` contient le prochain message (veille ou mentor) ; à chaque changement, l'action « Notifier » l'envoie aux téléphones de `subscriptions.json`. L'action « Rappels de séance » envoie les rappels du planning. `pause.json` liste les types autorisés. La clé privée est le secret `VAPID_PRIVATE_KEY` du dépôt.
