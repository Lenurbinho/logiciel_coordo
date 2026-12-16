# Faire préparer un événement par Claude — mode d'emploi pour Alexandre

## 1. Ouvrir une nouvelle conversation Claude Code sur ce projet
Dépôt `logiciel_coordo`. Claude lit automatiquement les instructions du projet et sait
comment préparer un événement.

## 2. Écrire un message simple et joindre tes documents
Exemple :

> Prépare-moi le Meeting de XXX du 7 février 2027 dans Coordo. Je t'envoie l'horaire,
> le conducteur de l'an dernier et le mail de la TV.

Tout ce qui peut aider (même en vrac) :
- **l'horaire des épreuves** (PDF, photo, Excel, copier-coller) — indispensable ;
- le **conducteur de l'an passé** ou d'un événement proche (Excel / Google Sheets) ;
- les **contraintes TV / direct** (horaires d'antenne, épreuves à mettre dans le direct) ;
- le **plan partenaires** : namings, tunnels pub écran, messages, jeux concours ;
- les **animations / cérémonies / protocoles** prévus ;
- les consignes des postes : DJ, speaker, écran géant, lumière, TV…
- les **wave lights** (temps de passage) si tu les as.

Pas besoin que ce soit propre : Claude trie.

## 3. Répondre aux questions
S'il manque des informations importantes (heures TV, épreuves internationales ou régionales,
durées des concours, animations sacrifiables…), Claude pose quelques questions groupées,
avec à chaque fois une proposition par défaut. Tu peux répondre « OK pour tes propositions ».

## 4. Récupérer le fichier et l'ouvrir
Claude t'envoie un fichier `.json` et une image du conducteur, avec un résumé :
nombre d'épreuves, horaires, contraintes fixes, points à vérifier.

Dans Coordo : **Mes événements** → **📂 Importer un fichier .json…** → choisir le fichier.
L'événement s'ouvre directement sur le conducteur.

## 5. Corriger
Dis simplement ce qui ne va pas (« le 400 m H commence à 18 h 10 », « ajoute un tunnel pub
de 3 minutes avant la perche », « la lumière doit faire un noir salle avant chaque finale »).
Claude corrige et renvoie le fichier. En le réimportant, tu obtiens une nouvelle copie :
supprime l'ancienne dans Mes événements.

Si tu as déjà modifié l'événement toi-même dans Coordo, exporte-le d'abord
(Mes événements → bouton « Exporter .json » de l'événement) et envoie ce fichier à Claude pour qu'il reparte de ta version.
