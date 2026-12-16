# Activer la synchronisation en ligne (Firebase) — 10 minutes, gratuit

> **État (16/12/2026) : FAIT.** Projet Firebase `coordo-1bbf3` créé par Alexandre, configuration
> inscrite dans `js/firebase-config.js`. Testé par Claude : régie et poste sur deux navigateurs
> séparés, chaque top arrive sur le poste en ~0,15 s, messages reçus, horloges identiques.
> Reste à tester sur de vrais téléphones (4G / wifi) — voir `docs/protocole-test.md`.
> Les étapes ci-dessous ne servent que pour recréer un projet.

Sans Firebase, le live marche en **mode local** : la régie et les postes ne se voient
qu'entre onglets du même navigateur, sur le même ordinateur (idéal pour tester).
Avec Firebase, le DJ, le speaker, l'écran… suivent sur **leur propre appareil**.

## 1. Créer le projet
1. Aller sur https://console.firebase.google.com avec ton compte Google.
2. **Créer un projet** → nom : `coordo` → désactiver Google Analytics (inutile) → Créer.

## 2. Créer la base temps réel
1. Menu de gauche : **Créer** (ou *Build*) → **Realtime Database** → **Créer une base de données**.
2. Emplacement : **Belgique (europe-west1)**.
3. Choisir **Démarrer en mode verrouillé** → Activer.
4. Onglet **Règles** : remplacer tout le texte par ceci, puis **Publier** :

```json
{
  "rules": {
    "events": {
      "$code": { ".read": true, ".write": true }
    }
  }
}
```

## 3. Récupérer la configuration
1. Roue dentée (en haut à gauche) → **Paramètres du projet**.
2. En bas, « Vos applications » → icône **Web `</>`** → surnom : `coordo-web`
   (ne pas cocher Firebase Hosting) → Enregistrer.
3. Firebase affiche un bloc `const firebaseConfig = { ... }`. **Copie-le en entier.**
   Il doit contenir une ligne `databaseURL`. Si elle manque, ajoute-la avec l'adresse
   affichée en haut de la page Realtime Database
   (ex. `https://coordo-xxxxx-default-rtdb.europe-west1.firebasedatabase.app`).

## 4. Brancher Coordo
- **Pour tester tout de suite** : régie → carte « Plan & synchronisation » →
  « Réglages Firebase » → coller le bloc → Enregistrer. Les liens et QR codes des postes
  transportent alors la configuration.
- **Définitivement** : envoyer le bloc à Claude, qui l'inscrit dans `js/firebase-config.js`
  (ces informations ne sont pas secrètes : elles identifient la base, elles ne donnent
  pas de droits d'administration).

## 5. Verrouiller l'écriture à la régie (à faire une fois)
Sans ce réglage, toute personne qui connaît le code à 6 caractères pourrait modifier le live.
**Faire les deux étapes dans cet ordre** (sinon la régie ne pourrait plus écrire) :

1. **Activer la connexion anonyme** : menu de gauche **Créer** (*Build*) → **Authentication**
   → **Commencer** → onglet **Sign-in method** (*Mode de connexion*) → **Anonyme** → activer →
   **Enregistrer**.
2. **Remplacer les règles** : **Realtime Database** → onglet **Règles** → tout effacer → coller
   le contenu du fichier `database.rules.json` du projet (ci-dessous) → **Publier**.

```json
{
  "rules": {
    "events": {
      "$code": {
        ".read": true,
        ".write": "auth != null && root.child('admins').child($code).child(auth.uid).exists()"
      }
    },
    "secrets": {
      "$code": {
        ".read": false,
        ".write": "auth != null && !data.exists() && newData.isString() && newData.val().length >= 16"
      }
    },
    "admins": {
      "$code": {
        "$uid": {
          ".read": "auth != null && auth.uid === $uid",
          ".write": "auth != null && auth.uid === $uid && newData.isString() && newData.val() === root.child('secrets').child($code).val()"
        }
      }
    }
  }
}
```

Vérification : en régie, carte « Plan & synchronisation », on doit lire
**🔒 Écriture verrouillée**. Si on lit « ⚠ Écriture NON verrouillée », une des deux étapes manque.

### Comment ça marche
- Au premier passage en LIVE, l'éditeur crée une **clé régie** secrète (gardée dans l'événement
  et dans le navigateur de la régie). Elle n'est jamais envoyée aux postes ni mise dans les liens.
- La régie s'enregistre auprès de Firebase avec cette clé ; seuls les appareils enregistrés
  avec la bonne clé peuvent écrire. Les postes lisent sans aucune connexion.
- **Changer d'ordinateur de régie** (panne, ordinateur de secours) : sur le nouvel ordinateur,
  ouvrir `live.html?regie=1&code=XXXXXX` → la régie s'affiche **en lecture seule** → carte
  « Plan & synchronisation » → « Clé régie » → coller la clé → **Prendre la main**.
  La clé se lit sur l'ordinateur d'origine au même endroit (bouton « Afficher »).
  Conseil : noter la clé de l'événement avant le jour J, ou garder l'export .json de l'événement.

## Bon à savoir
- Offre gratuite (Spark) : largement suffisante (environ 100 appareils connectés en même temps).
- Toute personne qui connaît le **code à 6 caractères** peut **lire** le live (c'est voulu :
  les postes n'ont rien à saisir). Une fois l'étape 5 faite, seule la régie peut **écrire**.
