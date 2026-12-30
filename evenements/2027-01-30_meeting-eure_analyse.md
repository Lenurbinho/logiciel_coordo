# Meeting en salle de l'Eure 2027 — analyse des horaires (mise à jour du 30/12/2026)

Fichier à importer : `2027-01-30_meeting-eure.json` (Coordo → Mes événements → 📂 Importer un fichier .json…).
Samedi 30 janvier 2027 — Stade couvert Jesse Owens, Val-de-Reuil.

Sources : dossiers Google Drive du meeting et échanges avec l'organisation, relus le 30/12/2026 :

- horaire modifié le 27/12 (le nom du fichier porte encore « au 13122026 ») ;
- plateau du 22/12, têtes d'affiche et note « protocoles et animations » du 26/12 ;
- réponses de l'organisation du 24/12 et du 26/12 ; records du meeting.

Le fichier est fabriqué par `evenements/sources/2027-01-30_meeting-eure.py`.

## 0. Mise à jour du 30/12/2026

**Aucune heure d'épreuve n'a changé** depuis la version du 13/12. Ce qui est nouveau :

- **Namings complets**. Deux changements par rapport à la liste de novembre : 60m haies H → Département de l'Eure
  (au lieu de l'Agglo) et 1500m F → Région Normandie (au lieu de l'Agglo). Le 10×1 tour partenaires est au nom
  du meeting : pas de naming affiché.
- **Avant-programme** : séries de 60m haies CAF, CAH et JH à **2 séries / 16 athlètes** (au lieu de 4 / 32).
- **Cérémonie d'ouverture** détaillée (provisoire) : 8 entrées, hommage, lancement. 10 min maximum confirmées.
  Découpage estimé : 8 × 1'00 + 1'30 + 0'30 = 10'00 tout juste, sans marge.
- **Cérémonie de clôture** (provisoire) vers 21:25, remise de 5 plaques. Durée supposée : 5'.
- **Lumière** : noir salle uniquement sur les 3 dernières épreuves (finale 60m haies F, 3000m F, finale 60m haies H),
  avec poursuites ; la lumière revient avant chaque départ (confirmé par Alexandre).
- **Direct** : Athlé TV, aucune contrainte horaire, aucune pub officielle. L'écran géant diffuse tout le live.
  Vidéos partenaires en boucle à l'ouverture des portes et pendant l'avant-programme.
- **Animations** (Crédit Mutuel, Foulées Louviers, Département) : lancers de t-shirts, hôtesses + mascotte.
- **Fleurs** aux vainqueurs des finales et des concours. **Wave light** sur les 400m et plus (temps à fournir).
- **Plateau du 22/12** : 400m H 6 pour 8 places, 600m 1 sur 6, 800m H 8 + lièvre, 1500m H 9 + lièvre,
  60m haies 12 H et 12 F pour 16 places, triples 8 et 8, 800m F 7 + lièvre, 1500m F 10 + lièvre,
  **3000m F 11 + lièvre (10 prévues)** : tout le monde est présenté, soit 12 personnes en 2' (10" chacune), poids 4.

### Triples sauts : femmes et hommes en alternance

Deux sautoirs en parallèle (un bac côté ligne d'arrivée, un bac côté départ du 60m) : une femme saute, puis un homme,
et le bac est ratissé pendant le saut de l'autre concours. 8 athlètes maximum par sexe, donc 96 sauts au total.

| Temps par saut | Fin du 6e essai |
|---|---|
| **60" (retenu dans le conducteur)** | **20:51** (l'horaire officiel dit 20:50) |
| 75" | 21:15 : en plein sur les finales et le noir salle |

Les 60" sont une hypothèse, déduite de la fin officielle. **Marge très faible** : au-delà de ~63" par saut en moyenne,
les triples ne sont pas finis au noir salle de 20:56:15. Réglage : fiche du concours, « Temps entre 2 sauts »
(120 = 60" femme + 60" homme). Triples B (10 athlètes chacun) calculés de la même façon : fin vers 15:48.

### Nouveaux points d'attention

- **21:05 : haies montées à la hauteur hommes pendant la présentation du 3000m F, qui est en noir salle.**
- Le noir salle de 20:56:15 suppose que les triples sauts soient terminés (fin calculée 20:51).
- Têtes d'affiche annoncées mais absentes du plateau du 22/12 : Peleteiro (triple F), Jepkosgei (1500m F).
- Titres différents selon les documents pour Simmonds et Gay : à vérifier avant de les annoncer au micro.

### Horaires à proposer à l'organisation (elle attend des heures précises, si possible avant le 10 janvier)

Essai fait dans le logiciel : avec ces heures, plus aucun chevauchement dans le programme international.
Le conducteur livré garde l'horaire officiel. Les heures d'appel et de banettes sont à décaler d'autant.

| Épreuve | Officiel | Proposé | Pourquoi |
|---|---|---|---|
| 400m H finale A | 18:33 | 18:35 | relais + animation Crédit Mutuel |
| 400m H finale B | 18:40 | 18:42 | suit la finale A |
| 800m sport adapté | 18:47 | 18:49 | suit |
| 3000m marche | 18:54 | 18:55 | fini vers 19:10, avant les triples |
| 800m H course B | 19:16 | 19:17 | présentation des triples terminée |
| Finale 60m haies F | 20:59 | 21:00 | 2' pour l'animation Département |
| 3000m F | 21:08 | 21:09 | suit |
| Finale 60m haies H | 21:21 | 21:24 | permet l'ITW du 3000m + ~1' de marge |
| Clôture | 21:25 | 21:28 | suit |

## 1. Ce qui est dans le fichier

- **55 épreuves** : avant-programme (10:00 → ~16:21) + programme international (18:00 → ~21:30).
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
- Aucune contrainte FIXE (confirmé : direct Athlé TV sans contrainte horaire).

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
4. **Cérémonie d'ouverture 18:00** : la présentation du poids est à 18:10 → **10 min maximum**, 8 entrées et un hommage compris. Ensuite le speaker enchaîne poids (18:10) → 10×1 tour partenaires (18:12) sans respiration.
5. **10×1 tour partenaires (18:13) et fête des clubs (18:20)** : 7 min chacun, présentation comprise. Ça ne tient que si chaque relayeur fait son tour en ~30-33". Des partenaires « non coureurs » à 40" le tour = 7 min de course → débordement sur le relais des clubs. En plus, les 400m finale A partent vers le départ à 18:24, pendant le relais des clubs.
6. **3000m marche (18:54)** : le dernier marcheur peut arriver vers 19:09-19:12 ; les 800m H course B sortent vers le départ à 19:09 et le démontage du poids commence à 19:10. Prévoir un temps limite ou vérifier les engagés.
7. **400m finale B** : les athlètes vont au départ à 18:31, pendant la présentation et la course de la finale A ; ils n'ont que ~2' (18:34 → 18:36) pour régler leurs starts avant de repartir au rideau.
8. **Présentations rideau à 10 athlètes en 2'** (1500m F, 1500m H, 3000m F) : ~10" par athlète, marche jusqu'au départ comprise. Très serré (8 athlètes au 800m : jouable). Présentation scénarisée à 8 en 2' : serrée aussi.
9. **Avant-programme, finales 60m haies CAF 12:50 / CAH 12:55 / JH 13:00 puis 60m TCM 13:05** : entre deux finales il reste ~2' pour **changer la hauteur ET les intervalles** (CAF → CAH), puis retirer les haies avant la finale 60m. Irréaliste avec 5' d'écart : prévoir plutôt 8-10'.
10. **Avant-programme, divers** : 4×1 tour BE/MI = 10 équipes dans une seule course (6 couloirs ?) ; 1500m à 16 par course ; présentation du triple saut B (13:58) pendant les séries de 400m F.
11. **Haies posées pendant des courses** : 19:45 (pendant le 200m Foulées), 20:10 (pendant le 1500m F), 20:40 (pendant le 800m F) → vérifier que les bénévoles ne traversent pas la piste.
12. **Cohérence à confirmer** : le 400m finale B est présenté au rideau (finale directe) mais les 800m courses B au départ (traitées comme complémentaires). C'est ce que dit l'horaire : je l'ai gardé.

## 4. Ce qui manque pour finir le conducteur

- Triples sauts : confirmer les 60" par saut avec le jury ; alternance aussi pour les triples B ?
- Déroulé validé des cérémonies (représentant de la Préfecture à confirmer) et durée de la clôture.
- Jeux concours, durée exacte des 3 animations, heure d'ouverture des portes.
- Temps de wave light ; ITW en plus des finales de haies.
- Horaire définitif (finales jeunes de haies à espacer, annoncé par l'organisation).

Réunion technique en visio : vendredi 15 janvier à 12h30.

## 5. Durées supposées (à corriger si besoin)

10×1 tour partenaires 5'30 · clubs 5' · marche 15' · 3000m F 9'30 · 1500m F 4'30 / H 3'45 · 800m ~2' ·
600m 1'30 · animations 2' · cérémonie 10'. Avant-programme : 3' par série de sprint, 3'30 haies, 4' au 400m,
4'30 au 800m, 7' au 1500m.
