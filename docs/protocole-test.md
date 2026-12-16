# Protocole de test — avant un vrai événement

## Matériel
- 1 ordinateur ou tablette pour la régie (le topeur).
- 2 ou 3 téléphones pour les postes (ex. DJ, Speaker, Écran), idéalement un en 4G et un en wifi.

## Étapes
1. Ouvrir l'accueil, ajouter la démo (ou ouvrir l'événement réel), vérifier le conducteur.
2. Cliquer sur **▶ LIVE**. Noter le code à 6 caractères.
3. Scanner le QR code de chaque poste avec les téléphones.
4. Lancer 10 à 15 tops (barre d'espace ou gros bouton). Sur chaque téléphone, vérifier :
   - l'action en cours est la bonne, sans plus d'1 seconde de décalage entre appareils ;
   - le compte à rebours du poste est identique sur tous les téléphones ;
   - le message envoyé depuis la régie apparaît.
   - Tester l'anticipation : cliquer 15", vérifier le décompte en grand sur chaque téléphone et
     le TOP automatique à zéro ; relancer un 30" puis Échap (annulé) ; un 5" puis barre d'espace
     avant la fin (top immédiat).
5. Simuler un retard (ne pas topper pendant plusieurs minutes) : vérifier l'alerte
   « contrainte fixe menacée » et les propositions de rattrapage.
6. Coupures réseau :
   - Mettre un téléphone en mode avion 30 s : grand bandeau rouge « PAS DE RÉSEAU depuis… ».
     Faire 2 tops pendant ce temps. Rétablir le réseau : le téléphone doit rattraper seul en
     quelques secondes et le bandeau disparaître.
   - Couper le wifi de la régie : bandeau « RÉGIE HORS LIGNE — N modifications en attente ».
     Continuer à topper. Après ~40 s, les téléphones affichent « AUCUNE NOUVELLE DE LA RÉGIE ».
     Rétablir : les tops faits hors ligne arrivent sur les téléphones.
   - Régie toujours coupée : recharger la page (F5). Elle doit se rouvrir là où elle en était.
     Faire un top, rétablir le réseau : rien n'est perdu.
   - Fermer la page d'un téléphone, le passer en mode avion, rouvrir le lien : la page s'ouvre
     avec le dernier état reçu (ne marche qu'après une première ouverture avec réseau).
7. Annuler un top, supprimer une ligne, changer une durée : vérifier que les postes suivent.
8. Verrouillage : vérifier « 🔒 Écriture verrouillée » en régie. Sur un 2e ordinateur, ouvrir
   `live.html?regie=1&code=XXXXXX` : il doit être en LECTURE SEULE (un TOP n'a aucun effet).
   Coller la clé régie (« Clé régie » → Prendre la main) : il doit pouvoir topper.
9. Ouvrir le journal / RETEX : vérifier que tout est enregistré, tester l'export Excel.

## Plan B papier (avant chaque événement)
- Onglet Conducteur → **🖨 Imprimer / PDF** : vérifier en-têtes sur chaque page, « Page X / Y »,
  colonne « Réel » vide.
- **🖨 Fiches de tous les postes** : une fiche par poste, à imprimer et distribuer.
- **📊 Export Excel** : s'ouvre sans alerte dans Excel ; un onglet par poste.
- Garder un exemplaire papier du conducteur complet en régie.

## À noter pendant le test
Pour chaque problème : ce que tu faisais, ce que tu attendais, ce qui s'est passé, sur quel
appareil. Une photo d'écran vaut mieux qu'une description.
