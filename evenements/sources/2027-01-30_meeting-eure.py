# Fabrique evenements/2027-01-30_meeting-eure.json (relancer après chaque modification) :
#   python3 evenements/sources/2027-01-30_meeting-eure.py evenements/2027-01-30_meeting-eure.json
# Sources : dossier Google Drive « Animations/2027/Meeting de l'Eure » d'Alexandre.
import json, sys

def T(s):
    p = [int(x) for x in s.split(':')]
    v = p[0]*3600 + p[1]*60 + (p[2] if len(p) > 2 else 0)
    assert v % 15 == 0, s
    return v

PRES = {"dj": "JINGLE", "speaker": "INTRO ÉPREUVE", "ecran": "JINGLE ÉPREUVE"}
SL = {"dj": "TAPIS MUSICAL", "speaker": "START LIST", "ecran": "START LIST"}
RUN = {"dj": "MUSIQUE COURSE", "speaker": "COMMENTAIRE", "ecran": "SPORT"}
RES = {"speaker": "COMMENTAIRE / CLÔTURE", "ecran": "REPLAY / RÉSULTAT"}

def st(label, dur, kind, cues):
    return {"label": label, "dur": dur, "kind": kind, "cues": dict(cues)}

LU_DEPART = {"dj": "TAPIS MUSICAL", "speaker": "PRÉSENTATION AU DÉPART — COULOIR 1 → 8 (INT → EXT)", "ecran": "CAM SUR ATHLÈTE AU DÉPART"}
LU_RIDEAU = {"dj": "TAPIS MUSICAL / SON ENTRÉE", "speaker": "PRÉSENTATION RIDEAU — INT → EXT (start réglés)", "ecran": "CAM RIDEAU → ATHLÈTE"}
LU_HAIES = {"dj": "MUSIQUE SCÉNARISÉE", "speaker": "PRÉSENTATION SCÉNARISÉE 1 / 8 / 2 / 7 / 3 / 6 / 4 / 5", "ecran": "CAM DERRIÈRE LE DÉPART → ATHLÈTE"}
LU_CONC = {"dj": "TAPIS MUSICAL", "speaker": "PRÉSENTATION SUR LE SITE DU CONCOURS", "ecran": "CAM SUR LE CONCOURS → ATHLÈTE"}
RES_ITW = {"speaker": "ITW", "ecran": "CAM SUR SPEAKER"}

routines = [
    {"id": "ap", "name": "Avant-programme — présentation au départ (int → ext)",
     "before": [st("PRÉSENTATION ÉPREUVE", 30, "presentation", PRES), st("START-LIST", 15, "startlist", SL), st("LINE-UP — AU DÉPART INT → EXT", 75, "lineup", LU_DEPART)],
     "main": RUN, "after": [st("ANNONCE RÉSULTAT", 30, "resultat", RES)]},
    {"id": "comp", "name": "Épreuve complémentaire — présentation au départ (int → ext)",
     "before": [st("PRÉSENTATION ÉPREUVE", 30, "presentation", PRES), st("START-LIST", 15, "startlist", SL), st("LINE-UP — AU DÉPART INT → EXT", 75, "lineup", LU_DEPART)],
     "main": RUN, "after": [st("ANNONCE RÉSULTAT", 30, "resultat", RES)]},
    {"id": "relais10", "name": "Relais 10×1 tour — présentation des équipes au départ",
     "before": [st("PRÉSENTATION ÉPREUVE", 15, "presentation", PRES), st("LINE-UP — ÉQUIPES AU DÉPART", 45, "lineup", {"dj": "TAPIS MUSICAL", "speaker": "PRÉSENTATION DES ÉQUIPES", "ecran": "CAM SUR LES ÉQUIPES"})],
     "main": RUN, "after": [st("ANNONCE RÉSULTAT", 30, "resultat", RES)]},
    {"id": "serie", "name": "Série — présentation au départ (int → ext)",
     "before": [st("PRÉSENTATION ÉPREUVE", 30, "presentation", PRES), st("START-LIST", 15, "startlist", SL), st("LINE-UP — AU DÉPART INT → EXT", 75, "lineup", LU_DEPART)],
     "main": RUN, "after": [st("ANNONCE RÉSULTAT", 30, "resultat", RES)]},
    {"id": "finale-rideau", "name": "Finale directe — présentation rideau (int → ext)",
     "before": [st("PRÉSENTATION ÉPREUVE", 30, "presentation", PRES), st("START-LIST", 15, "startlist", SL), st("LINE-UP — RIDEAU INT → EXT", 120, "lineup", LU_RIDEAU)],
     "main": RUN, "after": [st("ANNONCE RÉSULTAT", 30, "resultat", RES)]},
    {"id": "finale-haies", "name": "Finale haies — présentation scénarisée derrière le départ",
     "before": [st("PRÉSENTATION ÉPREUVE", 30, "presentation", PRES), st("START-LIST", 15, "startlist", SL), st("LINE-UP — SCÉNARISÉ 1/8/2/7/3/6/4/5", 120, "lineup", LU_HAIES)],
     "main": RUN, "after": [st("ANNONCE RÉSULTAT", 30, "resultat", RES), st("ITW VAINQUEUR", 60, "resultat", RES_ITW)]},
    {"id": "concours", "name": "Concours — présentation sur le site du concours",
     "before": [st("PRÉSENTATION ÉPREUVE", 30, "presentation", PRES), st("START-LIST", 15, "startlist", SL), st("LINE-UP — SUR LE SITE DU CONCOURS", 75, "lineup", LU_CONC)],
     "main": {"speaker": "COMMENTAIRE", "ecran": "SPORT"}, "after": []},
    {"id": "concours-duo", "name": "Deux concours ensemble — présentation commune sur site",
     "before": [st("PRÉSENTATION ÉPREUVES", 30, "presentation", PRES), st("START-LISTS", 15, "startlist", SL), st("LINE-UP — SUR LES SITES (F puis H)", 135, "lineup", LU_CONC)],
     "main": {"speaker": "COMMENTAIRE", "ecran": "SPORT"}, "after": []},
    {"id": "aucune", "name": "(aucune routine)", "before": [], "main": {}, "after": []},
]

zones = [
    {"id": "piste", "label": "Piste"},
    {"id": "c1", "label": "Aire de poids"},
    {"id": "c2", "label": "Triple saut Femmes"},
    {"id": "c3", "label": "Triple saut Hommes"},
]

items = []
def course(name, t, routine, dur=None, notes="", **kw):
    it = {"type": "course", "name": name, "time": T(t), "routine": routine, "zone": "piste", "naming": ""}
    if dur is not None: it["dur"] = dur
    if notes: it["notes"] = notes
    it.update(kw); items.append(it)
def concours(name, t, dur, routine, zone, notes=""):
    items.append({"type": "concours", "name": name, "time": T(t), "dur": dur, "routine": routine, "zone": zone, "naming": "", "notes": notes})
def bloc(cat, name, t, dur, cues=None, notes="", priority=None, chain=False):
    it = {"type": "bloc", "category": cat, "name": name, "time": None if chain else T(t), "dur": dur}
    if chain: it["chain"] = True
    if cues: it["cues"] = cues
    if notes: it["notes"] = notes
    if priority: it["priority"] = priority
    items.append(it)

def multi(n, cycle, race):
    """durée totale d'une épreuve à n séries : (n-1) cycles + la dernière course"""
    return (n - 1) * cycle + race

# ---------------- AVANT-PROGRAMME ----------------
bloc("technique", "DÉBUT DE L'AVANT-PROGRAMME", "10:00", 0, cues={"ecran": "VIDÉOS PARTENAIRES EN BOUCLE"}, notes="Vidéos partenaires en boucle dès l'ouverture des portes et pendant l'avant-programme · heure d'ouverture des portes à préciser")
H = "Présentation de chaque série au départ (int → ext)"
course("Séries 60m haies CAF", "10:00", "ap", multi(2, 210, 15), f"2 séries · 16 athlètes · {H}")
course("Séries 60m haies CAH", "10:20", "ap", multi(2, 210, 15), f"2 séries · 16 athlètes · changement hauteur / intervalles CAF → CAH avant · {H}")
course("Séries 60m haies JH", "10:40", "ap", multi(2, 210, 15), f"2 séries · 16 athlètes · changement hauteur CAH → JH avant · {H}")
course("50m BEG", "11:00", "ap", multi(3, 180, 15), f"3 séries · 24 athlètes · {H}")
course("50m BEF", "11:15", "ap", multi(3, 180, 15), f"3 séries · 24 athlètes · {H}")
course("50m MIG", "11:30", "ap", multi(3, 180, 15), f"3 séries · 24 athlètes · {H}")
course("50m MIF", "11:45", "ap", multi(3, 180, 15), f"3 séries · 24 athlètes · {H}")
course("Séries 60m TCM", "12:00", "ap", multi(5, 180, 15), f"5 séries · 40 athlètes · {H}")
course("Séries 60m TCF", "12:25", "ap", multi(5, 180, 15), f"5 séries · 40 athlètes · {H}")
course("Finale 60m haies CAF", "12:50", "ap", 15, "8 athlètes · ⚠ haies à poser après la dernière série 60m TCF")
course("Finale 60m haies CAH", "12:55", "ap", 15, "8 athlètes · ⚠ changement hauteur + intervalles CAF → CAH en ~2 min")
course("Finale 60m haies JH", "13:00", "ap", 15, "8 athlètes · ⚠ changement hauteur CAH → JH")
course("Finale 60m TCM", "13:05", "ap", 15, "8 athlètes · ⚠ haies à retirer après la finale JH")
course("Finale 60m TCF", "13:10", "ap", 15, "8 athlètes")
course("400m TCH", "13:20", "ap", multi(6, 240, 60), f"6 séries · 30 athlètes · {H}")
course("400m TCF", "13:50", "ap", multi(6, 240, 60), f"6 séries · 30 athlètes · {H}")
concours("Triple saut Femmes B", "14:00", 5400, "concours", "c2",
         "Jury 12:53 · 1er appel 13:03 · sortie CA 13:13 · présentation sur site 13:58 (F + H ensemble) · 10 athlètes · fin non indiquée dans l'horaire")
concours("Triple saut Hommes B", "14:00", 5400, "aucune", "c3",
         "Présenté en même temps que le triple saut Femmes B · 10 athlètes · fin non indiquée dans l'horaire")
course("800m TCF C/D/E", "14:20", "ap", multi(3, 270, 150), "3 courses · 24 athlètes")
course("800m TCH C/D/E", "14:35", "ap", multi(3, 270, 135), "3 courses · 24 athlètes")
course("4x1 tour CJ Hommes", "14:50", "ap", multi(2, 240, 135), "2 séries · 12 équipes")
course("4x1 tour CJ Femmes", "15:00", "ap", multi(2, 240, 150), "2 séries · 12 équipes")
bloc("technique", "MISE EN PLACE AIRE DE POIDS (côté droit)", "15:00", 0)
course("4x1 tour BE/MI", "15:10", "ap", 150, "1 course · 10 équipes ⚠ à vérifier (10 équipes en une seule course ?)")
course("1000m BEG", "15:15", "ap", 195, "1 course · 12 athlètes")
course("1000m BEF", "15:25", "ap", 210, "1 course · 12 athlètes")
course("1000m MIG", "15:35", "ap", 180, "1 course · 12 athlètes")
course("1000m MIF", "15:45", "ap", 195, "1 course · 12 athlètes")
course("1500m TCF", "15:55", "ap", multi(2, 420, 330), "2 séries · 32 athlètes (16 par course)")
course("1500m TCH", "16:10", "ap", multi(2, 390, 270), "2 séries · 32 athlètes (16 par course)")
bloc("technique", "FIN DE L'AVANT-PROGRAMME", None, 0, chain=True,
     cues={"dj": "Tapis musical", "ecran": "VIDÉOS PARTENAIRES EN BOUCLE"})

# ---------------- PROGRAMME INTERNATIONAL ----------------
# Déroulé PROVISOIRE (note protocoles du 26/12, en cours de validation) ; durées de chaque passage = estimations.
bloc("ceremonie", "RASSEMBLEMENT ÉLUS + ATHLÈTES (devant la salle de réception des invités)", "17:50", 0,
     notes="Lieu différent de l'an dernier")
ENTREES = [
    ("PRÉFECTURE", "(à confirmer)", "Grant Holloway (USA, 60m haies)"),
    ("DÉPARTEMENT DE L'EURE", "Pascal Lehongre, vice-président", "Just Kwaou-Mathey (FRA, 60m haies)"),
    ("CRÉDIT MUTUEL", "Stéphane Ranger, président du CA Évreux", "Agathe Guillemot (FRA, 3000m)"),
    ("VILLE DE VAL-DE-REUIL", "Marc-Antoine Jamet, maire", "Saly Sarr (SEN, triple saut)"),
    ("AGGLO SEINE-EURE", "Bernard Leroy, président", "Megan Simmonds (JAM, 60m haies)"),
    ("RÉGION NORMANDIE", "Anne Louisy-Louis, vice-présidente", "Salomé Afonso (POR, 1500m)"),
    ("COMITÉ D'ORGANISATION", "Bernard Amsalem, président", "Adèle Gay (FRA, 800m)"),
    ("FFA", "Kevin Legrand, vice-président", "Mohamed Attaoui (ESP, 800m)"),
]
for k, (qui, elu, athlete) in enumerate(ENTREES):
    bloc("ceremonie", f"CÉRÉMONIE D'OUVERTURE — ENTRÉE {k+1}/8 {qui}", "18:00", 60, chain=k > 0,
         cues={"dj": "« PARADISE » (JOP24)", "speaker": f"{elu} avec {athlete}", "ecran": "SUIVI ENTRÉE"},
         notes=("Déroulé provisoire, en validation. 10 min maximum au total. Direct Athlé TV, sans contrainte horaire. Mascotte en bout de tapis rouge. "
                "Placement face public, de gauche à droite : FFA – Région – Ville – Département – Préfecture – Crédit Mutuel – Agglo – Comité d'organisation" if k == 0 else ""))
bloc("ceremonie", "HOMMAGE À DIDIER FEUILLOLEY — 1 MINUTE D'APPLAUDISSEMENTS", None, 90, chain=True,
     cues={"dj": "SILENCE", "speaker": "TEXTE D'HOMMAGE puis 1 min d'applaudissements, public debout", "ecran": "VISUEL À CONFIRMER"})
bloc("ceremonie", "FIN DE LA CÉRÉMONIE — DÉBUT DU MEETING", None, 30, chain=True,
     cues={"dj": "MUSIQUE FIN DE PROTOCOLE", "speaker": "LANCEMENT DU MEETING", "ecran": "VISUEL MEETING"})
concours("Poids Femmes / Shot put women", "18:12", 3180, "concours", "c1",
         "Jury 17:15 · 1er appel 17:20 · sortie CA 17:30 · présentation sur site 18:10 · fin estimée 19:05")
course("10x1 tour partenaires", "18:13", "relais10", 330,
       "1er appel 18:02 · sortie CA 18:07 · présentation au départ 18:12 · durée supposée 5'30 (10 tours à ~33\")")
course("10x1 tour relais fête des clubs", "18:20", "relais10", 300,
       "1er appel 18:09 · sortie CA 18:14 · présentation au départ 18:19 · durée supposée 5' (10 tours à ~30\")")
bloc("animation", "ANIMATION CRÉDIT MUTUEL", "18:28", 120, cues={"dj": "MUSIQUE ANIMATION", "speaker": "ANIMATION CRÉDIT MUTUEL", "marketing": "LANCER DE T-SHIRTS — hôtesses + mascotte Speed'Eure"}, priority="secondaire",
     notes="Durée non indiquée (2' supposées). Doit être finie à 18:30:15 (présentation du 400m H finale A).")
course("400m Hommes finale A", "18:33", "finale-rideau", 60,
       "4 athlètes · banettes départ 18:23 · 1er appel 18:19 · sortie CA → départ 18:24 · sortie pour présentation 18:29 · rideau 18:31")
course("400m Hommes finale B", "18:40", "finale-rideau", 60,
       "4 athlètes · banettes départ 18:30 · 1er appel 18:26 · sortie CA → départ 18:31 · sortie pour présentation 18:36 · rideau 18:38")
course("800m sport adapté Hommes", "18:47", "comp", 165,
       "9 athlètes · banettes départ 18:39 · 1er appel 18:35 · sortie CA 18:40 · présentation au départ 18:45")
course("3000m marche mixte", "18:54", "comp", 900,
       "12 athlètes · banettes départ 18:46 · 1er appel 18:42 · sortie CA 18:47 · présentation au départ 18:52 · durée supposée 15' (dernier marcheur)")
bloc("technique", "DÉMONTAGE AIRE DE POIDS (rigole, cercle, tapis, bâche) jusqu'à 19:30", "19:10", 0)
concours("Triple saut Femmes", "19:15", 5700, "concours-duo", "c2",
         "Jury 18:20 · 1er appel 18:25 · sortie CA 18:30 · présentation sur site 19:12 (F + H ensemble) · fin estimée 20:50")
concours("Triple saut Hommes", "19:15", 5700, "aucune", "c3",
         "Présenté en même temps que le triple saut Femmes (19:12) · fin estimée 20:50")
course("800m Hommes course B", "19:16", "comp", 120,
       "8 athlètes · banettes départ 19:08 · 1er appel 19:05 · sortie CA 19:09 · présentation au départ 19:14")
course("800m Femmes course B", "19:23", "comp", 135,
       "8 athlètes · banettes départ 19:15 · 1er appel 19:11 · sortie CA 19:16 · présentation au départ 19:21")
course("600m Hommes", "19:30", "finale-rideau", 90,
       "6 athlètes · banettes rideau 19:24 · 1er appel 19:20 · sortie CA → rideau 19:25 · rideau 19:28")
course("60m handisport Femmes", "19:37", "comp", 15,
       "8 athlètes · banettes départ 19:31 · 1er appel 19:27 · sortie CA 19:32 · présentation au départ 19:35")
course("60m handisport Hommes", "19:44", "comp", 15,
       "8 athlètes · banettes départ 19:36 · 1er appel 19:32 · sortie CA 19:37 · présentation au départ 19:42")
bloc("technique", "MISE EN PLACE HAIES — 60m haies Femmes (séries)", "19:45", 0)
course("200m Foulées Louviers TC X", "19:51", "comp", 30,
       "6 athlètes · banettes départ 19:43 · 1er appel 19:39 · sortie CA 19:44 · présentation au départ 19:49")
bloc("animation", "ANIMATION FOULÉES LOUVIERS", "19:53", 120, cues={"dj": "MUSIQUE ANIMATION", "speaker": "ANIMATION FOULÉES LOUVIERS", "marketing": "LANCER DE T-SHIRTS — hôtesses + mascotte Speed'Eure"}, priority="secondaire",
     notes="Durée non indiquée (2' supposées). Doit être finie à 19:57 (présentation 60m haies F série A).")
course("60m haies Femmes série A", "19:59", "serie", 15,
       "8 athlètes · banettes départ 19:51 · 1er appel 19:47 · sortie CA 19:52 · présentation au départ 19:57")
course("60m haies Femmes série B", "20:06", "serie", 15,
       "8 athlètes · banettes départ 19:58 · 1er appel 19:54 · sortie CA 19:59 · présentation au départ 20:04")
bloc("technique", "HAIES → HAUTEUR HOMMES (60m haies H séries)", "20:10", 0)
course("1500m Femmes", "20:13", "finale-rideau", 270,
       "10 athlètes · banettes rideau 20:07 · 1er appel 20:03 · sortie CA → rideau 20:08 · rideau 20:11")
course("1500m Hommes", "20:21", "finale-rideau", 225,
       "10 athlètes · banettes rideau 20:15 · 1er appel 20:11 · sortie CA → rideau 20:16 · rideau 20:19")
course("60m haies Hommes série A", "20:29", "serie", 15,
       "8 athlètes · banettes départ 20:21 · 1er appel 20:17 · sortie CA 20:22 · présentation au départ 20:27")
course("60m haies Hommes série B", "20:36", "serie", 15,
       "8 athlètes · banettes départ 20:28 · 1er appel 20:24 · sortie CA 20:29 · présentation au départ 20:34")
bloc("technique", "HAIES → HAUTEUR FEMMES (finale 60m haies F)", "20:40", 0)
course("800m Femmes", "20:43", "finale-rideau", 135,
       "8 athlètes · banettes rideau 20:37 · 1er appel 20:33 · sortie CA → rideau 20:38 · rideau 20:41")
course("800m Hommes", "20:51", "finale-rideau", 120,
       "8 athlètes · banettes rideau 20:45 · 1er appel 20:41 · sortie CA → rideau 20:46 · rideau 20:49")
bloc("animation", "ANIMATION DÉPARTEMENT DE L'EURE", "20:55", 120, cues={"dj": "MUSIQUE ANIMATION", "speaker": "ANIMATION DÉPARTEMENT DE L'EURE", "marketing": "LANCER DE T-SHIRTS — hôtesses + mascotte Speed'Eure"}, priority="secondaire",
     notes="Durée non indiquée (2' supposées). ⚠ Doit être finie à 20:56:15 (présentation finale 60m haies F) : 1'15 seulement.")
course("Finale 60m haies Femmes", "20:59", "finale-haies", 15,
       "8 athlètes · banettes départ 20:48 · 1er appel 20:44 · sortie CA → départ 20:49 · sortie pour présentation 20:54 · présentation scénarisée 20:57")
course("3000m Femmes", "21:08", "finale-rideau", 570,
       "10 athlètes · banettes rideau 21:00 · 1er appel 20:56 · sortie CA → rideau 21:01 · rideau 21:06 · durée supposée 9'30 (dernière arrivée)")
bloc("technique", "HAIES → HAUTEUR HOMMES (finale 60m haies H)", "21:05", 0, notes="Pendant la présentation et la course du 3000m F")
course("Finale 60m haies Hommes", "21:21", "finale-haies", 15,
       "8 athlètes · banettes départ 21:10 · 1er appel 21:06 · sortie CA → départ 21:11 · sortie pour présentation 21:16 · présentation scénarisée 21:19")
bloc("ceremonie", "PRÉPARATION DES PLAQUES (5 meilleures performances)", "21:15", 0, notes="Pendant le 3000m F")
bloc("ceremonie", "CÉRÉMONIE DE CLÔTURE — REMISE DES PLAQUES", "21:25", 300,
     cues={"dj": "« RAGS TO WINGS »", "speaker": "5 meilleures performances · remise par Pascal Lehongre, Bernard Amsalem et Stéphane Ranger", "ecran": "SUIVI PODIUM"},
     notes="Après l'ITW du vainqueur du 60m haies H (vers 21:25). Déroulé provisoire, en validation. Durée non indiquée (5' supposées).")
bloc("technique", "FIN DU MEETING", None, 0, chain=True,
     cues={"dj": "Tapis musical", "speaker": "Clôture", "ecran": "PANNEAU MEETING"},
     notes="Presse, partenaires et comité : rendez-vous à l'espace restauration invités")

# ---- Mise à jour du 30/12/2026 (Drive + mails) : namings, records du meeting, plateau du 22/12 ----
AGGLO, DEPT, REGION = "AGGLO SEINE-EURE", "DÉPARTEMENT DE L'EURE", "RÉGION NORMANDIE"
CM, VDR, FOULEES, LEADER = "CRÉDIT MUTUEL", "VILLE DE VAL-DE-REUIL", "FOULÉES LOUVIERS", "LEADER PATRIMOINE"
NAMING = {  # colonne « Partenaire » de l'horaire du 27/12 (remplace « Naming épreuves (2).xlsx »)
 "Poids Femmes / Shot put women": CM, "10x1 tour relais fête des clubs": "COMITÉ DE L'EURE D'ATHLÉTISME",
 "400m Hommes finale A": LEADER, "400m Hommes finale B": LEADER, "800m sport adapté Hommes": CM,
 "3000m marche mixte": CM, "Triple saut Femmes": VDR, "Triple saut Hommes": VDR,
 "800m Hommes course B": AGGLO, "800m Femmes course B": FOULEES, "600m Hommes": "GROUPE GHV",
 "60m handisport Femmes": CM, "60m handisport Hommes": CM, "200m Foulées Louviers TC X": FOULEES,
 "60m haies Femmes série A": AGGLO, "60m haies Femmes série B": AGGLO, "Finale 60m haies Femmes": AGGLO,
 "1500m Femmes": REGION, "1500m Hommes": REGION,
 "60m haies Hommes série A": DEPT, "60m haies Hommes série B": DEPT, "Finale 60m haies Hommes": DEPT,
 "800m Femmes": FOULEES, "800m Hommes": AGGLO, "3000m Femmes": DEPT}
RM = {  # fichier « Records du Meeting de l'Eure + autres.xlsx »
 "Poids Femmes / Shot put women": "RM 19m85 Schilder 2025", "400m Hommes finale A": "RM 46\"09 Bengstrom 2026",
 "400m Hommes finale B": "RM 46\"09 Bengstrom 2026", "3000m marche mixte": "RM H 10'59\"49 Quinion 2026 · F 12'26\"45 Stey 2023",
 "Triple saut Femmes": "RM 14m65 Perez Hernandez 2026", "Triple saut Hommes": "RM 17m51 Zango 2021",
 "60m haies Femmes série A": "RM 7\"82 Johnson 2023", "60m haies Femmes série B": "RM 7\"82 Johnson 2023",
 "Finale 60m haies Femmes": "RM 7\"82 Johnson 2023", "1500m Femmes": "RM 4'08\"86 Bogale 2012",
 "1500m Hommes": "RM 3'35\"48 Katir 2023", "60m haies Hommes série A": "RM 7\"41 Holloway 2021",
 "60m haies Hommes série B": "RM 7\"41 Holloway 2021", "Finale 60m haies Hommes": "RM 7\"41 Holloway 2021",
 "800m Femmes": "RM 1'57\"49 Werro 2026", "800m Hommes": "RM 1'45\"10 Gouaned 2026",
 "3000m Femmes": "RM 8'33\"44 Welteji 2023"}
PLATEAU = {  # fichier « PLATEAU EURE meeting 2027 22 decembre.xlsx »
 "Poids Femmes / Shot put women": "plateau 22/12 : 4 athlètes (+ 2 hors liste)",
 "400m Hommes finale A": "plateau 22/12 : 6 athlètes pour 8 places (A + B)",
 "600m Hommes": "plateau 22/12 : 1 athlète confirmé sur 6", "800m Hommes": "plateau 22/12 : 8 athlètes + 1 lièvre",
 "1500m Hommes": "plateau 22/12 : 9 athlètes + 1 lièvre", "Triple saut Hommes": "plateau 22/12 : 8 athlètes",
 "Triple saut Femmes": "plateau 22/12 : 8 athlètes", "800m Femmes": "plateau 22/12 : 7 athlètes + 1 lièvre",
 "1500m Femmes": "plateau 22/12 : 10 athlètes + 1 lièvre", "3000m Femmes": "plateau 22/12 : 11 athlètes + 1 lièvre (10 prévues), tout le monde est présenté",
 "60m haies Hommes série A": "plateau 22/12 : 12 athlètes (+ 1 hors liste) pour 16 places",
 "60m haies Femmes série A": "plateau 22/12 : 12 athlètes (+ 1 hors liste) pour 16 places"}
WAVELIGHT = {"400m Hommes finale A", "400m Hommes finale B", "800m Hommes course B", "800m Femmes course B", "600m Hommes",
             "1500m Femmes", "1500m Hommes", "800m Femmes", "800m Hommes", "3000m Femmes"}  # 400m et plus
for it in items:
    n = it["name"]
    if n in NAMING: it["naming"] = NAMING[n]
    if n in WAVELIGHT: it["wavelight"] = "temps à définir"
    extra = [x for x in (RM.get(n), PLATEAU.get(n)) if x]
    if extra: it["notes"] = " · ".join(extra) + (" · " + it["notes"] if it.get("notes") else "")

# Colonne Marketing affichée (hôtesses : lancers de t-shirts, fleurs).
postes = [{"id": i, "label": l, "group": g, "visible": v} for i, l, g, v in (
    ("dj", "DJ", "AUDIO", True), ("speaker", "Speaker", "AUDIO", True), ("ecran", "Écran géant", "VIDÉO", True),
    ("lumiere", "Lumière", "TECHNIQUE", True), ("tv", "TV / Réal", "VIDÉO", False), ("marketing", "Marketing", "PARTENAIRES", True))]
data = {"version": 1,
        "event": {"name": "Meeting en salle de l'Eure 2027", "date": "2027-01-30", "lieu": "Stade couvert Jesse Owens — Val-de-Reuil"},
        "postes": postes, "zones": zones, "routines": routines, "items": items}
# Triples sauts présentés F + H ensemble : le nom des deux épreuves apparaît sur la ligne de présentation.
rt = {r["id"]: r for r in data["routines"]}
rt["concours-duo"]["before"][0]["label"] = "PRÉSENTATION TRIPLE SAUT FEMMES + HOMMES"
duo_b = json.loads(json.dumps(rt["concours"]))
duo_b.update(id="concours-duo-b", name="Triples sauts B (F + H ensemble)")
duo_b["before"][0]["label"] = "PRÉSENTATION TRIPLE SAUT B FEMMES + HOMMES"
data["routines"].append(duo_b)
for it in data["items"]:
    if it["name"] == "Triple saut Femmes B": it["routine"] = "concours-duo-b"

# Triples sauts : deux sautoirs, F et H EN ALTERNANCE, le bac ratissé pendant le saut de l'autre concours
# (Alexandre, 30/12/2026). 60" par saut supposées (= rythme de la fin officielle 20:50), soit 120" entre 2 sauts
# d'un même concours.
# 8 max par sexe (mail de l'organisation du 24/12) ; triples B : 10 (horaire), pas de fin dans l'horaire.
ATHLETES = {"Triple saut Femmes": 8, "Triple saut Hommes": 8, "Triple saut Femmes B": 10, "Triple saut Hommes B": 10}
SANS_FIN = {"Triple saut Femmes B", "Triple saut Hommes B"}
for it in data["items"]:
    if it["name"] in ATHLETES: it["athletes"], it["essaiSec"] = ATHLETES[it["name"]], 120
    if it["name"] in SANS_FIN: it["noEnd"] = True

# Noir salle : uniquement les 3 dernières épreuves (mail du 24/12). Poursuites et retour de la lumière avant le départ : confirmés par Alexandre.
noir = json.loads(json.dumps(rt["finale-rideau"]))
noir.update(id="finale-rideau-noir", name="Finale directe — rideau, NOIR SALLE")
data["routines"].append(noir)
for x in data["items"]:
    if x["name"] == "3000m Femmes": x["routine"] = "finale-rideau-noir"
for x in (noir, rt["finale-haies"]):
    x["before"][0]["cues"]["lumiere"] = "NOIR SALLE"
    x["before"][-1]["cues"]["lumiere"] = "NOIR SALLE + POURSUITE"
    x["main"] = dict(x["main"], lumiere="RETOUR LUMIÈRE AVANT LE DÉPART")
# Fleurs aux vainqueurs des finales (note animations du 26/12)
for x in (rt["finale-rideau"], rt["finale-haies"], noir):
    x["after"][0]["cues"]["marketing"] = "FLEURS AU VAINQUEUR (hôtesses) + panneau si record"
for x in data["items"]:
    if x["name"] in ("Poids Femmes / Shot put women", "Triple saut Femmes", "Triple saut Hommes"):
        x["notes"] += " · fin du concours : fleurs au vainqueur (hôtesses) + panneau si record"
    if x["name"] in ("Triple saut Femmes", "Triple saut Hommes"):
        x["notes"] += " · F et H en alternance (bac ligne d'arrivée / bac départ 60m), 60\" par saut supposées"

json.dump(data, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
print(len(items), "éléments")
