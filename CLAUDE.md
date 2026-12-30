# logiciel_coordo — instructions projet

Outil de coordination (« topage ») pour événements sportifs, surtout l'athlétisme :
1. **Conducteur** (préparation) : construit un conducteur propre à partir de l'horaire,
   des routines, des contraintes TV / marketing / lumière / écran géant / show.
2. **Live** (exploitation, phase 2) : le topeur (seul éditeur) valide les tops en direct ;
   chaque poste (DJ, speaker, écran, lumière, TV…) suit sur son appareil le compte à rebours
   à la seconde et ce qui vient après.

## Utilisateur
- Alexandre, topeur événementiel et speaker athlétisme. **Aucune formation en code** :
  expliquer simplement, livrer des fichiers complets, pas d'extraits à recoller.
- Teste entre les sessions et revient avec des retours terrain.
- Projet **indépendant** du projet CIS speaker (ne pas mélanger).

## Façon de travailler (Claude Code)
- **Parler uniquement en français** à Alexandre, toujours (messages, explications, points
  d'étape, questions, résumés). Demande explicite d'Alexandre du 16/12/2026.
- Travailler directement dans ce dépôt : modifier les fichiers, tester, puis résumer en
  français simple ce qui a changé et ce qu'Alexandre doit tester.
- Toujours vérifier avant de dire « c'est fait » : ouvrir la page dans un navigateur de test
  (Playwright), rejouer le scénario démo (ouvrir → conducteur → LIVE → tops → vue poste),
  vérifier qu'il n'y a aucune erreur console.
- Ne jamais casser la démo « Meeting de l'Eure » (`js/demo.js`) : c'est le jeu de test de référence.
- Pas d'outil de build, pas de dépendance à installer : tout doit marcher en double-cliquant
  sur `index.html` et sur GitHub Pages.
- Une fonctionnalité = un commit au message clair en français. Ne pas pousser sans accord.
- Les retours terrain d'Alexandre sont prioritaires sur toute idée d'amélioration.

## Règles métier (validées le 14/11/2026)
- Précision des horaires et durées : **paliers de 15 secondes**.
- Un seul éditeur en live : le topeur. Les autres postes sont en lecture seule.
- Certaines contraintes sont **fixes** (horaires de diffusion TV) ; les autres sont mobiles.
- En cas de retard : **rattraper progressivement**, en raccourcissant / supprimant
  d'abord les séquences **secondaires**, sans jamais déplacer une contrainte fixe.
- Connexion internet (4G/5G/wifi) supposée stable sur site.
- **Concours horizontaux (longueur, triple)** — règle d'Alexandre du 22/12/2026 : 1 essai = **75"
  max par athlète** (temps entre 2 sauteurs). 10 athlètes, début 17:00 → 2e essai à 17:12:30.
  6 essais, 8 athlètes max à partir du 4e. Le conducteur affiche « Fin 1er essai … Fin 6e essai
  (fin estimée) » en italique (pas de top ; en live : régie seulement, décalées avec le retard).
  Toujours **signaler l'écart** entre la fin calculée et la fin de concours de l'horaire
  officiel (si indiquée). Champ `athletes` de l'élément ; `essaiSec` = temps entre 2 sauts d'un même
  concours si différent de 75 ; `noEnd: true` = pas de fin officielle.
- Modèle de référence : conducteur Google Sheets du Meeting de l'Eure Crédit Mutuel 2026
  (colonnes N° / Heure / Durée / Action / DJ / Speaker / Écran géant / Comp 1-2-3,
  routines présentation → start-list → line-up → épreuve → résultat, calcul à rebours
  depuis l'heure de l'épreuve).

## Préparer un événement à partir de documents (usage principal)
Quand Alexandre envoie des documents (horaire, ancien conducteur, contraintes TV, plan
partenaires, mails…) ou demande de « préparer / monter » un événement : suivre le skill
`.claude/skills/preparer-evenement/SKILL.md` (lire → questions groupées → fichier .json →
vérification → livraison).
- Format du fichier : `docs/format-evenement.md`. Exemple de référence : `js/demo.js`.
- Fichiers produits : `evenements/AAAA-MM-JJ_nom-court.json` (un par événement).
- Vérification obligatoire avant livraison : `node outils/verifier-evenement.js <fichier>`
  (format, conducteur, chevauchements, LIVE régie + poste, erreurs console, captures).
- Ne jamais inventer une heure TV / contrainte fixe ou un naming : demander.
- Ne jamais modifier l'horaire officiel pour supprimer un chevauchement : le signaler.
- Livraison : envoyer le .json + la capture du conducteur ; Alexandre l'ouvre avec
  Mes événements → « 📂 Importer un fichier .json… ». Mode d'emploi côté Alexandre :
  `docs/envoyer-mes-documents.md`.

## Technique
- Site statique (HTML/CSS/JS sans outil de build), hébergeable sur GitHub Pages.
- Données d'un événement = un objet JSON (sauvegarde locale + fichier .json).
- Phase 2 : synchronisation temps réel via un service gratuit (Firebase Realtime Database
  envisagé, avec correction d'horloge serveur pour des comptes à rebours identiques).
- Tout le texte de l'interface en français.

## Fichiers
- `index.html` + `js/app.js` : accueil « Mes événements » + éditeur de conducteur.
  Bibliothèque dans localStorage : `coordo.lib` (index) + `coordo.ev.<id>` (un événement).
  L'événement ouvert est dans l'adresse (`#e=<id>`) → plusieurs onglets possibles.
  Chaque événement a son code live (`liveCode`). « Passer en LIVE » écrit le plan dans
  `coordo.liveplan.<id>` et ouvre `live.html?regie=1&e=<id>`. Le plan contient `rows` (lignes
  à toper) et `marks` (repères « fin d'essai », affichés en régie seulement).
- `live.html` + `js/live.js` : régie (`?regie=1`), postes (`?code=…&poste=…`), accueil.
  Projection du retard : une ligne démarre au plus tôt à son heure prévue et après la fin de
  la précédente (le retard se résorbe dans les trous) ; une ligne FIXE ne bouge jamais
  (« menacée » si retard).
- Journal / RETEX : `LIVE.journal` (tops avec écart, annulations, suppressions, durées, messages,
  notes) + `LIVE.notes` par ligne. Page `live.html?journal=1&e=<id>&code=…` (synthèse, chronologie,
  détail ligne par ligne, export Excel, impression). Archives dans `coordo.retex.<id>`
  (incluses dans l'export .json de l'événement).
- `js/firebase-config.js` : config Firebase (null = mode local). Mode d'emploi : `docs/firebase.md`.

- `sw.js` : copie hors connexion (service worker, GitHub Pages uniquement) : fichiers du
  logiciel « réseau d'abord », bibliothèques Firebase / QR « copie d'abord ». Changer `CACHE`
  (`coordo-v1` → `v2`…) seulement si on veut forcer l'effacement des anciennes copies.
- Robustesse réseau (`js/live.js`, objet `Sync`) : bandeau `#netbar`, signal de vie régie
  `events/<code>/hb` toutes les 10 s (poste : alerte au-delà de 35 s), reconnexion forcée
  (`goOffline/goOnline`), écritures en attente (`pending`, `dirty`), copie de secours régie
  `coordo.live.backup.<code>` avec numéro de version `LIVE.rev` (la plus récente l'emporte),
  dernier état du poste `coordo.poste.last.<code>`, régie déjà reconnue `coordo.regieok.<code>`.
- Anticipation des tops : `LIVE.arm = { at, dur, target, rowId }` (heure serveur de fin du
  décompte) ; la régie déclenche `top(i, arm.at)` à zéro (heure du top = fin exacte du
  décompte) ; `project()` place la ligne visée à `arm.at` ; les postes affichent « TOP DANS ».
- Tests sur le simulateur Firebase : `outils/tests/verrou-regie.js` (17 contrôles),
  `outils/tests/reseau.js` (20 contrôles) et `outils/tests/anticipation.js` (14 contrôles). À relancer après toute modification de `js/live.js`.
  Mode d'emploi en tête des fichiers.
- `FEUILLE-DE-ROUTE.md` : feuille de route lisible par Alexandre (fait / à faire / idées).
  **La tenir à jour à chaque séance**, en cohérence avec ce fichier.
- Conducteur : `condView()` (lignes d'une vue) partagé par l'écran (`condTable`), l'impression
  (`doPrint` : marges de page `@page` avec titre et « Page X / Y », colonne `.reel` visible
  seulement à l'impression, fiches postes `.print-postes`) et l'Excel (`xlsxSheet`).
- `js/xlsx.js` : fabrication d'un vrai .xlsx sans bibliothèque (zip sans compression, styles,
  volets figés, titres répétés, mise en page A4 paysage, en-tête / pied de page).
- `evenements/` : événements préparés par Claude (.json). `outils/verifier-evenement.js` :
  vérification automatique d'un fichier événement (Playwright, sans installation).

Voir `docs/cahier-des-charges.md`.

## État du projet (16/12/2026)
- Fait (14-15/11/2026) : module Conducteur V1, module Live (régie, postes, rattrapage,
  messages, QR codes), « Mes événements », journal / RETEX.
- Testé en local par Claude (aucune erreur console sur le parcours démo). Testé sur vrais téléphones
  le 16/12/2026 ; pas encore utilisé sur un vrai événement.
- Firebase **configuré** le 16/12/2026 (projet `coordo-1bbf3`, base europe-west1, config dans
  `js/firebase-config.js`). Testé par Claude avec deux navigateurs séparés : top → poste en
  ~0,15 s, messages OK, horloges identiques, aucune erreur console. **Testé sur vrais téléphones par
  Alexandre le 16/12/2026 : les 9 étapes de `docs/protocole-test.md` confirmées.** Les règles de la base n'autorisent que `events/<code>` (pas de liste
  des codes possible).
- Tests Claude : l'environnement cloud « logiciel_coordo » autorise la base Firebase et
  www.gstatic.com. `outils/verifier-evenement.js` force le mode local (n'écrit jamais dans la
  vraie base). Après un test en ligne, supprimer les données de test
  (`curl -X DELETE <databaseURL>/events/<CODE>.json`).
- Verrouillage de l'écriture à la régie (16/12/2026) : clé régie secrète (`regieKey` de
  l'événement, `coordo.regiekey.<code>` dans le navigateur) + connexion anonyme Firebase +
  règles `database.rules.json` (secrets/, admins/, events/). Testé sur le simulateur Firebase
  (`outils/tests/verrou-regie.js`, 17 contrôles OK) puis **activé sur la vraie base le
  16/12/2026** (connexion anonyme + règles publiées par Alexandre ; mêmes 17 contrôles OK).
  Procédure : `docs/firebase.md` § 5. Conséquences : une écriture sans connexion (ex.
  `curl -X DELETE`) est refusée ; pour effacer des données de test, passer par la régie
  (`firebase.database().ref('events/<CODE>').remove()`). Les entrées `secrets/` et `admins/`
  ne peuvent pas être effacées (voulu).
- Réseau des tests Claude : Firebase redirige parfois vers un serveur `s-gke-euw1-…
  .europe-west1.firebasedatabase.app` ; s'il est refusé par le proxy, l'ajouter à
  l'environnement « logiciel_coordo » (déjà fait : `s-gke-euw1-nssi3-6`).
- Retours d'Alexandre (16/12/2026) : test sur vrais téléphones concluant (9 étapes OK),
  plan B papier (PDF, fiches, Excel) validé. Aucun problème signalé.
- Check-up du 30/12/2026 : 3 corrections (ordre de la liste « À venir » en régie quand une
  contrainte fixe est menacée ; barre d'espace maintenue = un seul top ; durées ≥ 1 h avec
  secondes « 1h07'30" »). Règle : la liste de la régie suit toujours l'ordre du conducteur.
- **Meeting de l'Eure 2027 (30/01/2027)** : documents d'Alexandre dans son Google Drive, dossier
  « Animations/2027/Meeting de l'Eure » (lecture via le connecteur Google Drive ; à relire à chaque
  mise à jour). Fichier fabriqué par `evenements/sources/2027-01-30_meeting-eure.py` → `evenements/
  2027-01-30_meeting-eure.json` ; analyse et points à risque : `evenements/2027-01-30_meeting-eure_analyse.md`.
  Triples sauts F et H sur **deux sautoirs** (Alexandre, 30/12/2026) : F et H **en alternance**
  (bac ratissé pendant le saut de l'autre) → `essaiSec: 120` (60" par saut, supposé). Le Drive partagé du meeting contient
  aussi un dossier « Meeting international » (le plus à jour) ; vérifier aussi ses mails (lecture seule).
  Dépôt PUBLIC : ne jamais y mettre coordonnées, mails ou informations confidentielles.
- Idées d'évolutions proposées à Alexandre : voir `FEUILLE-DE-ROUTE.md` § 6 (rien lancé sans
  son accord).
- 16/12/2026 : circuit « documents → événement prêt à importer » en place (skill
  preparer-evenement, format documenté, script de vérification). Pas encore utilisé sur un
  vrai événement.

## Feuille de route (par priorité)
1. ~~Brancher Firebase et tester sur vrais téléphones~~ (fait le 16/12/2026 : 9 étapes
   confirmées par Alexandre).
2. **Répétition à blanc** de la démo en live avec de vrais tops ; noter tout ce qui gêne
   (voir `docs/protocole-test.md`) et corriger.
3. ~~Verrouiller l'écriture à la régie~~ (fait et vérifié sur la vraie base le 16/12/2026).
4. ~~Robustesse réseau~~ (fait le 16/12/2026 : bandeaux, signal de vie, reconnexion rapide,
   tops hors ligne conservés, pages rouvrables sans réseau ; 20 contrôles OK sur la vraie base).
5. ~~Plan B papier~~ (fait le 16/12/2026 : PDF avec en-têtes / pieds de page et colonne
   « Réel », fiches de tous les postes, vrai export .xlsx un onglet par poste).
6. Ensuite seulement : améliorations issues du terrain (import de l'Excel réel, modèles de
   routines supplémentaires, etc.).
