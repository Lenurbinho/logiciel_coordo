# Meeting en salle de l'Eure 2027 — analyse des horaires (version du 13/12/2026)

Fichier à importer : `2027-01-30_meeting-eure.json` (Coordo → Mes événements → 📂 Importer un fichier .json…).
Samedi 30 janvier 2027 — Stade couvert Jesse Owens, Val-de-Reuil.

Sources : dossier Google Drive « Animations/2027/Meeting de l'Eure » :

- `horaires meeting 2027 au 13122026.xlsx` (horaire) ;
- `Naming épreuves (2).xlsx` (namings, mis à jour le 16/12) ;
- `EURE meeting 2027 plateau 15 decembre.xlsx` (plateau provisoire) ;
- `Records du Meeting de l'Eure + autres.xlsx` (records).

Le fichier est fabriqué par `evenements/sources/2027-01-30_meeting-eure.py`.

## 0. Mise à jour du 16/12/2026 (documents du Drive)

- **Namings** : un seul est attribué pour l'instant, **Agglomération Seine-Eure → 60m haies hommes
  (séries A, B et finale) + 1500m femmes**. Les 13 autres partenaires de la liste (Comité de l'Eure,
  Ville de Val-de-Reuil, Département, Région, Crédit Mutuel, BFM TV, STADION, Selene Immobilier, Mazda,
  Envie de Sport, Ligue de Normandie, Foulées Louviers, Serkan) n'ont pas encore d'épreuve.
- **Records du meeting** ajoutés en tête de la note de chaque épreuve internationale (ex. « RM 7"41
  Holloway 2021 »).
- **Plateau du 15/12** recopié dans les notes. Écarts avec l'horaire :
  - **1500m F : 11 athlètes + 1 lièvre** (l'horaire en prévoit 10) ;
  - **3000m F : 10 athlètes + 2 lièvres** (12 en piste au lieu de 10).
    → Présentation au rideau encore plus serrée (2' pour 11-12 personnes) : faut-il présenter les lièvres ?
  - 800m H : 8 + 1 lièvre (9 en piste).
  - 400m H : 7 athlètes pour 8 places (finales A + B à 4).
  - 600m H : 1 seul athlète confirmé sur 6.
  - 60m haies : 14 H et 12 F pour 16 places.
  - Poids F : 6, triple saut H : 8, triple saut F : 9.
- Le temps supposé du 3000m F (9'30 pour la dernière) reste cohérent avec le plateau (records
  personnels de 8'32 à 9'11) : le point n° 1 ci-dessous reste donc entier.

## 0 bis. Mise à jour du 30/12/2026 : triples sauts

Deux sautoirs (confirmé par Alexandre), donc chaque concours est calculé séparément : 75" par athlète
et par essai, 6 essais, 8 athlètes max après le 3e. Début 19:15.

| Concours | Athlètes (plateau 15/12) | Fin calculée | Fin de l'horaire | Écart |
|---|---|---|---|---|
| Triple saut Femmes | 9 | 20:18:45 | 20:50 | −31'15" |
| Triple saut Hommes | 8 | 20:15:00 | 20:50 | −35'00" |

Triples sauts B (14:00) : nombre d'athlètes inconnu et fin absente de l'horaire (15:30 supposée).

## 1. Ce qui est dans le fichier

- **55 épreuves** : avant-programme (10:00 → ~16:21) + programme international (18:00 → ~21:23).
- Présentations réglées selon vos décisions (une « routine » par cas, modifiable dans l'onglet Routines) :

| Cas | Routine | Temps avant le départ |
|---|---|---|
| Épreuves complémentaires (10×1 tour, handisport, sport adapté, marche, 200m Foulées, 800m courses B) | présentation **au départ, int → ext** | 2'00 (10×1 tour : 1'00) |
| Concours | présentation **sur le site du concours** | 2'00 (les 2 triples sauts ensemble : 3'00) |
| Séries 60m haies (et toutes les séries de l'avant-programme) | présentation **au départ, int → ext** | 2'00 |
| Finales directes (400m A/B, 600m, 1500m, 800m, 3000m) | présentation **rideau, int → ext**, start réglés | 2'45 dont 2'00 au rideau |
| Finales 60m haies | présentation **scénarisée 1/8/2/7/3/6/4/5 derrière le départ** | 2'45 dont 2'00 de présentation + ITW vainqueur après |

- Les heures d'appel, sortie de chambre d'appel, banettes et rideau de l'horaire sont recopiées dans la note de chaque épreuve.
- Repères techniques ajoutés : mise en place aire de poids 15:00, démontage 19:10 → 19:30, mise en place / changements de hauteur des haies 19:45, 20:10, 20:40, 21:05.
- Les 3 animations (Crédit Mutuel, Foulées Louviers, Département) sont en **secondaire** (raccourcissables), avec 2' supposées.
- Aucune contrainte FIXE (pas d'information TV / direct pour l'instant).

## 2. Ce que j'ai vérifié et qui est cohérent ✅

- L'horaire applique bien vos décisions : colonne « présentation au départ / sur le site » pour complémentaires, séries et concours ; colonne « rideau » pour les finales directes ; colonne « 1/8/2/7/3/6/4/5 » pour les deux finales de haies.
- Délais réguliers partout : 1er appel → sortie chambre d'appel 5', sortie → rideau 3', sortie → présentation au départ 5'.
- Haies : hauteur femmes (19:45) → hommes (20:10) → femmes (20:40) → hommes (21:05), dans le bon ordre.
- Écart séries → finales haies correct (F : 53 min, H : 45 min).
- Poids fini à 19:05 avant le démontage de l'aire à 19:10 ; triples sauts finis à 20:50 avant les finales.

## 3. Points qui risquent de coincer ⚠ (du plus au moins grave)

1. **3000m F (21:08) → finale 60m haies H (21:21)** : avec ~9'30 de course, le 3000m finit vers 21:17:30 ; la présentation scénarisée des haies doit démarrer à 21:18:15. **Zéro marge, pas d'ITW possible sur le 3000m**, et les haies hommes sont posées (21:05) puis les hurdleurs vont au départ (21:11) **pendant le 3000m** : vérifier qu'ils ne traversent pas l'anneau.
2. **Animation Département 20:55** : la présentation de la finale 60m haies F commence à 20:56:15 (athlètes sortis à 20:54) → **1'15 maximum** pour l'animation. Le logiciel affiche un chevauchement si elle dure 2'.
3. **19:12 → 19:16 : deux présentations en même temps** : triples sauts F + H sur site (19:12 → 19:15) et 800m H course B au départ (19:14 → 19:16). Le speaker et l'écran ne peuvent pas faire les deux. Proposition : présenter les triples à 19:10 (marche finie ?) ou décaler la présentation du 800m B juste après.
4. **Cérémonie d'ouverture 18:00** : aucune durée indiquée, mais la présentation du poids est à 18:10 → **10 min maximum** (15 min en 2026). Ensuite le speaker enchaîne poids (18:10) → 10×1 tour partenaires (18:12) sans respiration.
5. **10×1 tour partenaires (18:13) et fête des clubs (18:20)** : 7 min chacun, présentation comprise. Ça ne tient que si chaque relayeur fait son tour en ~30-33". Des partenaires « non coureurs » à 40" le tour = 7 min de course → débordement sur le relais des clubs. En plus, les 400m finale A partent vers le départ à 18:24, pendant le relais des clubs.
6. **3000m marche (18:54)** : le dernier marcheur peut arriver vers 19:09-19:12 ; les 800m H course B sortent vers le départ à 19:09 et le démontage du poids commence à 19:10. Prévoir un temps limite ou vérifier les engagés.
7. **400m finale B** : les athlètes vont au départ à 18:31, pendant la présentation et la course de la finale A ; ils n'ont que ~2' (18:34 → 18:36) pour régler leurs starts avant de repartir au rideau.
8. **Présentations rideau à 10 athlètes en 2'** (1500m F, 1500m H, 3000m F) : ~10" par athlète, marche jusqu'au départ comprise. Très serré (8 athlètes au 800m : jouable). Présentation scénarisée à 8 en 2' : serrée aussi.
9. **Avant-programme, finales 60m haies CAF 12:50 / CAH 12:55 / JH 13:00 puis 60m TCM 13:05** : entre deux finales il reste ~2' pour **changer la hauteur ET les intervalles** (CAF → CAH), puis retirer les haies avant la finale 60m. Irréaliste avec 5' d'écart : prévoir plutôt 8-10'.
10. **Avant-programme, divers** : 4×1 tour BE/MI = 10 équipes dans une seule course (6 couloirs ?) ; 1500m à 16 par course ; présentation du triple saut B (13:58) pendant les séries de 400m F.
11. **Haies posées pendant des courses** : 19:45 (pendant le 200m Foulées), 20:10 (pendant le 1500m F), 20:40 (pendant le 800m F) → vérifier que les bénévoles ne traversent pas la piste.
12. **Cohérence à confirmer** : le 400m finale B est présenté au rideau (finale directe) mais les 800m courses B au départ (traitées comme complémentaires). C'est ce que dit l'horaire : je l'ai gardé.

## 4. Ce qui manque pour finir le conducteur

- **Namings** des épreuves autres que 60m haies H et 1500m F.
- **Moments lumière** (salle noire, poursuite…) : aujourd'hui la colonne Lumière est vide.
- Ouverture des portes, welcome, messages partenaires, jeux concours.
- **Tunnels pub écran** : heures et durées.
- **Durée et contenu des 3 animations**, déroulé de la cérémonie d'ouverture.
- **Protocoles / podiums** (lesquels, quand) et **ITW** (en plus des finales de haies ?).
- Remerciements, bénévoles, fin du meeting.
- **TV / streaming** : y a-t-il un direct ? Si oui, heures exactes (contraintes FIXES).
- Wave light des courses de demi-fond.
- Fin des triples sauts B (supposée 15:30) ; nombre d'athlètes aux triples sauts B.
- Voulez-vous garder l'avant-programme dans le conducteur (speaker / DJ présents dès 10:00) ?

## 5. Durées supposées (à corriger si besoin)

10×1 tour partenaires 5'30 · clubs 5' · marche 15' · 3000m F 9'30 · 1500m F 4'30 / H 3'45 · 800m ~2' ·
600m 1'30 · animations 2' · cérémonie 10'. Avant-programme : 3' par série de sprint, 3'30 haies, 4' au 400m,
4'30 au 800m, 7' au 1500m.
