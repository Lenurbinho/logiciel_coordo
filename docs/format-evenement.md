# Format d'un fichier événement Coordo (.json)

C'est le fichier que le logiciel ouvre avec **Mes événements** (bouton « 📂 Importer un fichier .json… », aussi dans l'onglet Fichiers).
Référence complète et valide : la démo `js/demo.js` (objet `window.COORDO_DEMO`).
Le code qui lit ce format : `normalize()` et `normItem()` dans `js/app.js`.

## Structure générale

```json
{
  "version": 1,
  "event":    { "name": "Meeting X 2027", "date": "2027-02-07", "lieu": "Stade couvert …" },
  "postes":   [ … ],   // facultatif : sinon postes par défaut
  "zones":    [ … ],   // facultatif : sinon Piste / Concours 1 / Concours 2
  "routines": [ … ],   // facultatif : sinon les 5 routines par défaut
  "items":    [ … ]    // le programme, dans l'ordre chronologique
}
```

⚠ Si tu fournis `postes`, `zones` ou `routines`, la liste **remplace** celle par défaut :
il faut alors la donner en entier (recopier les valeurs par défaut ci-dessous et ajouter / modifier).

## Unités
- **Heures** (`time`) : nombre de **secondes depuis minuit**. 13:26 → `48360`. 17:04:30 → `61470`.
- **Durées** (`dur`) : en **secondes**.
- Tout doit être un **multiple de 15** (règle métier : paliers de 15").

## Postes (colonnes « qui fait quoi »)
Valeurs par défaut (`id` utilisés comme clés dans `cues`) :

| id | label | group | visible |
|---|---|---|---|
| `dj` | DJ | AUDIO | oui |
| `speaker` | Speaker | AUDIO | oui |
| `ecran` | Écran géant | VIDÉO | oui |
| `lumiere` | Lumière | TECHNIQUE | oui |
| `tv` | TV / Réal | VIDÉO | non |
| `marketing` | Marketing | PARTENAIRES | non |

Format : `{ "id": "tv", "label": "TV / Réal", "group": "VIDÉO", "visible": true }`.
Mettre `visible: true` pour tout poste qui a des consignes dans l'événement.
Un poste nouveau (ex. `pyro`, `animateur`) : id court, sans accent ni espace.

## Zones de compétition
Défaut : `piste` (Piste), `c1` (Concours 1), `c2` (Concours 2).
On peut les renommer (`{ "id": "c1", "label": "Sautoir hauteur" }`) ou en ajouter (`c3`…).

## Routines (enchaînements types autour d'une épreuve)
Routines par défaut (ids à utiliser dans `items[].routine`) :

| id | nom | avant l'épreuve | après |
|---|---|---|---|
| `reg` | Course régionale / avant-programme | Présentation 30" · Start-list 15" · Line-up ligne de départ 1'15" | Résultat 30" |
| `int-serie` | Course internationale — série | Présentation 30" · Start-list 15" · Line-up sortie rideau 2'15" | Résultat 30" |
| `int-finale` | Course internationale — finale | Présentation 30" · Start-list 15" · Line-up rideau / drama order 2'15" | Résultat 30" · ITW vainqueur 1' |
| `concours` | Concours | Présentation 30" · Start-list 15" · Line-up sortie rideau 2'15" | — |
| `aucune` | (aucune routine) | — | — |

Les étapes « avant » sont calculées **à rebours** depuis l'heure de l'épreuve.

Format d'une routine personnalisée :
```json
{ "id": "relais", "name": "Relais",
  "before": [ { "label": "PRÉSENTATION ÉQUIPES", "dur": 60, "kind": "presentation",
                "cues": { "dj": "JINGLE", "speaker": "INTRO RELAIS", "ecran": "JINGLE ÉPREUVE" } } ],
  "main":   { "dj": "MUSIQUE COURSE", "speaker": "COMMENTAIRE", "ecran": "SPORT" },
  "after":  [ { "label": "ANNONCE RÉSULTAT", "dur": 30, "kind": "resultat", "cues": { "speaker": "RÉSULTAT" } } ] }
```
`kind` : `presentation`, `startlist`, `lineup`, `resultat`, `autre`.

Dans un `label` d'étape, le mot `ÉPREUVE` est remplacé automatiquement par le nom de l'épreuve
(« PRÉSENTATION ÉPREUVE » → « PRÉSENTATION FINALE 60m HAIES JH »), dans le conducteur, le live,
l'impression et l'Excel. Une étape `kind: "presentation"` affiche en plus le naming
(« PRÉSENTATION 1000m BE MI FEMMES — FOULEES LOUVIER »). Garder « PRÉSENTATION ÉPREUVE » dans les routines.
Le plus simple pour personnaliser : copier les routines par défaut depuis `DEFAULT_ROUTINES`
dans `js/app.js` et les adapter.

## Éléments du programme (`items`)

### Course
```json
{ "type": "course", "name": "60m Femmes", "time": 61860, "routine": "int-finale", "zone": "piste",
  "naming": "CREDIT MUTUEL", "wavelight": "7\"10", "fixed": true, "dur": 30 }
```
- `dur` facultatif : sinon estimé d'après le nom (60m → 15", 800m → 2'15, 1500m → 4'30…).
- `wavelight` : texte libre (temps de passage).

### Concours
```json
{ "type": "concours", "name": "Perche Femmes", "time": 60600, "dur": 6300, "routine": "concours", "zone": "c1" }
```
- `time` = heure de début, `dur` = durée jusqu'à la **fin prévue par l'horaire officiel**
  (fin = début + durée ; défaut 1 h). Si l'horaire ne donne pas de fin : `"noEnd": true`.
- `athletes` (facultatif) : nombre d'athlètes au départ. Pour la **longueur et le triple**
  (nom contenant « longueur », « triple », « long jump » ou « triple jump ») : 1 essai = 75"
  par athlète ; 6 essais, 8 athlètes max à partir du 4e. Le conducteur ajoute les lignes
  « Fin 1er essai … Fin 6e essai (fin estimée) » (en italique, sans top, visibles en régie
  seulement) et la fin estimée = fin du 6e essai. Si elle s'écarte de la fin officielle
  (`dur`, sauf `noEnd`) d'au moins 15", le conducteur et `verifier-evenement.js` le signalent.
  Ex. : 10 athlètes, début 17:00 → fin 1er essai 17:12:30, fin 3e 17:37:30, fin 6e 18:07:30.
- `essaiSec` (facultatif) : temps en secondes entre 2 sauts d'un même concours, si différent de 75
  (multiple de 15). Deux concours en alternance : 120 = 60" par saut, un saut de chaque concours.
- Un concours tourne « en fond » dans sa colonne de zone : il ne bloque pas la suite.

### Bloc (tout ce qui n'est pas une épreuve)
```json
{ "type": "bloc", "category": "tunnel", "name": "TUNNEL PUB 4'30", "time": 49665, "dur": 270,
  "priority": "secondaire", "cues": { "ecran": "LANCEMENT TUNNEL", "dj": "COUPER MUSIQUE" }, "notes": "…" }
```
`category` : `autre` (séquence speaker / écran), `partenaires`, `tunnel` (pub écran),
`animation`, `ceremonie`, `protocole` (podium), `alerte` (vérification), `technique` (info).

### Champs communs
| champ | sens |
|---|---|
| `time` | heure fixe (secondes). **ou** |
| `chain: true` | enchaîné juste après la fin de l'élément précédent (`time` = `null`). Le **premier** élément doit avoir une heure. |
| `fixed: true` | **contrainte FIXE** (horaire TV, direct…) : ne bouge jamais en live. Doit avoir une heure. |
| `priority` | `essentiel` (défaut), `secondaire` (raccourcissable en cas de retard), `sacrifiable` (supprimable). |
| `cues` | consignes par poste `{ "speaker": "…", "ecran": "…" }`. Pour une épreuve, elles complètent / remplacent la consigne « pendant l'épreuve » de la routine. |
| `naming` | partenaire qui « porte » l'épreuve. |
| `notes` | note libre (affichée dans le conducteur). |

Le logiciel ajoute lui-même `id` et les valeurs manquantes à l'ouverture.

## Vérifier un fichier
```bash
node outils/verifier-evenement.js evenements/mon-evenement.json
```
Contrôle le format, ouvre l'événement dans le vrai logiciel, calcule le conducteur, signale les
chevauchements et contraintes fixes, passe en LIVE (régie + poste Speaker), vérifie qu'il n'y a
aucune erreur console et fait des captures d'écran (`evenements/captures/`).
