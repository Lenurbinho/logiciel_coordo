# Coordo — feuille de route

*Mise à jour : 16/12/2026. Ce document est tenu à jour par Claude à chaque séance de travail.*

---

## 1. Le projet en deux phrases

**Coordo** est l'outil de **topage** d'Alexandre pour les événements sportifs (athlétisme d'abord).
Il sert à **préparer** un conducteur propre à partir de l'horaire et des contraintes (TV,
partenaires, lumière, écran géant, show), puis à **l'exploiter en direct** : le topeur valide
les tops, et chaque poste (DJ, speaker, écran, lumière, TV…) suit sur son téléphone le compte à
rebours à la seconde et ce qui vient après.

- **En ligne** : https://lenurbinho.github.io/logiciel_coordo/
- **Sans internet** : double-cliquer sur `index.html` (le live entre appareils demande internet).
- Rien à installer, aucun abonnement : site web + base Firebase gratuite.

---

## 2. Comment s'en servir

| Étape | Où | Ce qu'on fait |
|---|---|---|
| Préparer | `index.html` → **Mes événements** | Créer / ouvrir / importer un événement. Ou **faire préparer l'événement par Claude** à partir de tes documents (`docs/envoyer-mes-documents.md`). |
| Construire | Onglets Événement, Routines, Programme | Postes, zones, routines (présentation → start-list → line-up → épreuve → résultat), épreuves et blocs, contraintes FIXES, priorités. |
| Vérifier | Onglet **Conducteur** | Conducteur calculé à rebours, alertes d'enchaînements serrés, vue par poste, impression PDF, export Excel. |
| Exploiter | **▶ Passer en LIVE** → régie | TOP (barre d'espace) ou décompte 30" / 15" / 5" / 3" puis TOP automatique, retard en direct, rattrapage proposé, messages aux postes, QR codes des postes. |
| Suivre | Téléphones des postes (QR code) | Action en cours, compte à rebours jusqu'à **sa** prochaine action, consignes, messages. |
| Débriefer | Régie → **Journal / RETEX** | Écarts de chaque top, coupures, messages, notes ; export Excel, impression, archives. |

---

## 3. Ce qui est fait ✅

### Préparation (module Conducteur)
- ✅ Postes, zones de compétition, routines réutilisables, programme (courses, concours, blocs).
- ✅ Calcul à rebours depuis l'heure des épreuves, paliers de 15 secondes.
- ✅ Contraintes **FIXES** (TV) et priorités (essentiel / secondaire / sacrifiable).
- ✅ Détection des enchaînements serrés, vue par poste.
- ✅ **Longueur / triple : fins d'essai** (22/12/2026) : avec le nombre d'athlètes, le conducteur
  ajoute en italique « Fin 1er essai … Fin 6e essai » (75" par athlète et par essai, 8 athlètes
  max après le 3e), calcule la fin estimée et **signale l'écart** avec la fin de l'horaire
  officiel. En live, la régie voit ces repères, décalés en cas de retard ; les postes non.
- ✅ **Lignes de présentation** : « PRÉSENTATION [NOM DE L'ÉPREUVE] — [NAMING] » (16/12/2026).
- ✅ **Plan B papier** (16/12/2026) :
  - PDF A4 paysage avec en-têtes répétés, nom de l'événement en haut et « Page X / Y » en bas
    de chaque page, et une colonne **« Réel »** vide pour noter les heures à la main ;
  - bouton **« Fiches de tous les postes »** : un PDF avec une fiche par poste, ne contenant que
    ses lignes ;
  - **vrai fichier Excel (.xlsx)**, sans alerte à l'ouverture : onglet conducteur complet + un
    onglet par poste, couleurs, en-têtes figés et répétés, impression A4 paysage prête.
- ✅ Import d'un horaire par copier-coller depuis Excel.
- ✅ **Mes événements** : plusieurs événements, un par onglet, duplication, export / import `.json`.
- ✅ Démo de référence : Meeting de l'Eure Crédit Mutuel 2026.

### Exploitation (module Live)
- ✅ Régie : TOP, annulation, retard projeté, alerte « contrainte fixe menacée » avec
  propositions de rattrapage, réglage des durées, suppression de lignes, messages rapides.
- ✅ **Anticipation des tops** : petits boutons 30" / 15" / 5" / 3" à côté du gros TOP ; le décompte
  s'affiche en grand en régie et sur tous les postes, le TOP part tout seul à zéro (barre
  d'espace = tout de suite, Échap = annuler). Les tops anticipés sont notés dans le journal.
- ✅ Postes en lecture seule : compte à rebours personnel, consignes, messages, liens + QR codes.
- ✅ Journal / RETEX : tous les tops et écarts, page bilan, export Excel, impression, archives.

### En ligne et sécurité (16/12/2026)
- ✅ **Firebase branché** (projet `coordo-1bbf3`) : un top arrive sur les postes en ~0,15 s,
  horloges identiques à la seconde sur tous les appareils.
- ✅ **Écriture réservée à la régie** : clé régie secrète, connexion anonyme, règles Firebase.
  Un poste ou un intrus ne peut rien modifier ; une 2e régie peut prendre la main avec la clé.
  Vérifié sur la vraie base (17 contrôles).
- ✅ **Robustesse réseau** :
  - grand bandeau d'état : « PAS DE RÉSEAU », « AUCUNE NOUVELLE DE LA RÉGIE » sur les postes,
    « RÉGIE HORS LIGNE — N modifications en attente » en régie ;
  - signal de vie de la régie toutes les 10 s ;
  - reconnexion en 1 à 2 s au retour du réseau ;
  - la régie peut topper sans réseau : rien n'est perdu, même si la page est rechargée ;
  - les pages se rouvrent sans réseau, et un poste rouvert affiche le dernier état reçu ;
  - les coupures sont notées dans le journal.

  Vérifié sur le simulateur et sur la vraie base (20 contrôles).

### Préparation par Claude (16/12/2026)
- ✅ Tu envoies tes documents (horaire, ancien conducteur, mail TV…) → Claude pose les questions
  manquantes → il livre un fichier `.json` vérifié, prêt à importer.
  Mode d'emploi : `docs/envoyer-mes-documents.md`.

---

## 4. En cours 🔧

- 🔧 **Meeting de l'Eure 2027 (30/01/2027)** : conducteur initial préparé à partir de l'horaire du 13/12/2026
  (`evenements/2027-01-30_meeting-eure.json` + analyse `evenements/2027-01-30_meeting-eure_analyse.md`).
  16/12 : 1er naming (Agglomération Seine-Eure), records du meeting et plateau du 15/12 intégrés.
  30/12 : mise à jour avec le Drive et les mails de l'organisation (tous les namings, cérémonies, noir salle,
  animations, plateau du 22/12). Aucune heure d'épreuve modifiée.
  Triples sauts F et H calculés en alternance (60" par saut) : nouveau réglage « Temps entre 2 sauts ».
  En attente : horaires proposés à l'organisation, cérémonies
  validées, poursuites, jeux concours, temps de wave light.

---

## 5. Ce qui reste à faire 📋 (par priorité)

| # | Tâche | Qui | État |
|---|---|---|---|
| 1 | **Test sur vrais téléphones** : régie + 2-3 téléphones, un en 4G, un en wifi (`docs/protocole-test.md`) | Alexandre | ✅ fait le 16/12/2026 : les 9 étapes confirmées |
| 2 | **Répétition à blanc** de la démo en live avec de vrais tops ; noter tout ce qui gêne | Alexandre, puis Claude corrige | ⏳ à faire |
| 6 | **Premier vrai événement préparé par Claude** : Meeting de l'Eure 2027 | Alexandre envoie, Claude prépare | 🔧 conducteur initial livré le 16/12/2026, à compléter |

*Règle d'or : tes retours terrain passent avant toute nouvelle idée.*

---

## 6. Propositions d'évolutions 💡

Idées classées par intérêt pour le jour J. Rien n'est lancé sans ton accord.

### Pour le direct (régie et postes)
1. **Pré-alerte avant top** sur les postes : le téléphone vibre ou bipe 10 s avant **son** action,
   avec un compte à rebours plein écran les 5 dernières secondes.
2. **Accusé de lecture des messages** : la régie voit quels postes ont lu « STOP MUSIQUE ».
3. **Vue « écran géant / réal » plein écran** : gros compte à rebours lisible de loin, pour un
   écran de régie ou une tablette posée au bord de la piste.
4. **Mode « gros caractères »** pour les postes en extérieur (soleil, distance).
5. **Topeur adjoint** pour les concours : un 2e appareil autorisé à topper uniquement les
   lignes d'une zone (Concours 1, 2…), tout en gardant un seul éditeur du conducteur.
6. **Application sur l'écran d'accueil** du téléphone (icône, plein écran, écran toujours allumé).

### Pour la préparation
7. **Import direct de ton conducteur Excel / Google Sheets** (colonnes N° / Heure / Durée / Action /
   DJ / Speaker / Écran / Comp 1-2-3), sans recopier.
8. **Modèles d'événements** prêts à l'emploi : meeting en salle, championnat régional,
   meeting plein air, cross, course sur route.
9. **Bibliothèque de routines et de blocs** réutilisables d'un événement à l'autre (tunnels pub,
   protocoles, cérémonies types).
10. **Comparaison de versions** : voir ce qui a changé entre deux conducteurs (horaire modifié
    par l'organisateur la veille).
11. **Fiche « essentiel » d'une page** pour la poche : seulement les épreuves et les contraintes
    fixes, sans les étapes des routines.

### Pour le retour d'expérience
12. **RETEX multi-éditions** : comparer les retards et les durées réelles d'une année sur l'autre
    pour ajuster les routines (ex. un line-up dure en vrai 2'40 et non 2'15).
13. **Durées apprises** : proposer automatiquement les durées réelles mesurées lors des lives
    précédents.

### Technique et entretien
14. **Nettoyage automatique** des anciens lives dans Firebase (au-delà de 30 jours).
15. **Sauvegarde des événements en ligne** (pas seulement dans le navigateur), pour retrouver
    ses événements sur un autre ordinateur.
16. **Partage en lecture** d'un conducteur avec l'organisateur ou la TV, par un simple lien.

---

## 7. Documents du projet

| Document | Pour qui | Contenu |
|---|---|---|
| `README.md` | tous | Présentation courte |
| `FEUILLE-DE-ROUTE.md` | tous | Ce document |
| `docs/envoyer-mes-documents.md` | Alexandre | Faire préparer un événement par Claude |
| `docs/protocole-test.md` | Alexandre | Tester avant un vrai événement |
| `docs/firebase.md` | Alexandre / Claude | Réglages Firebase, clé régie, reprise en main |
| `docs/cahier-des-charges.md` | Claude | Spécifications |
| `docs/format-evenement.md` | Claude | Format des fichiers d'événement |
| `CLAUDE.md` | Claude | Instructions de travail et état technique |

---

## 8. Historique

| Date | Étape |
|---|---|
| 14/11/2026 | Conducteur V1, module Live (régie, postes, rattrapage, messages, QR codes) |
| 15/11/2026 | Mes événements, journal / RETEX, affichage « en avance » |
| 16/12/2026 | Préparation d'événements par Claude, Firebase branché, écriture réservée à la régie, robustesse réseau, anticipation des tops (30" / 15" / 5" / 3"), plan B papier (PDF, fiches postes, vrai Excel). Test sur vrais téléphones concluant (9 étapes OK) et plan B papier validé par Alexandre. Retour terrain : « PRÉSENTATION [NOM DE L'ÉPREUVE] » au lieu de « PRÉSENTATION ÉPREUVE » |
| 16/12/2026 | Meeting de l'Eure 2027 : conducteur initial (horaire du 13/12) + analyse des points à risque |
| 22/12/2026 | Longueur / triple : lignes « fin d'essai » (75" par athlète et par essai, 8 max après le 3e), fin estimée calculée, alerte si elle s'écarte de l'horaire officiel |
| 30/12/2026 | Check-up complet. Corrigé : ordre de la liste « À venir » en régie en cas de retard sur une contrainte fixe, barre d'espace maintenue (un seul top), affichage des durées de plus d'une heure. Meeting de l'Eure 2027 ramené dans la version principale, puis mis à jour avec le Drive et les mails |
