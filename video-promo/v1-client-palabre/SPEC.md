# SPEC — V1 « Le client qui jure qu'il n'a rien reçu » (Option A : Le Split qui se Déchire)

GOAL:    Un commerçant reconnaît immédiatement son litige quotidien dès Frame 0 et comprend en 22 s que le QR 3 min + code secret à 4 chiffres + GPS d'Ofika Delivery clôt définitivement le débat.
OUTPUT:  HyperFrames, 1080 x 1920, 30 fps (TikTok / Instagram Reels / Statut WhatsApp)
TIME:    ~25 s (750 frames) — ajusté à la durée exacte de la voix off enregistrée par le créateur + 3.00 s du Sting Ofika en outro.
LOOK:    - Acte 1 (Tension) : fond rouge cinéma #DC2626 / noir #09090B (2 % de grain subtil), bulles WhatsApp réalistes (blanc #FFFFFF et vert foncé #054640), typo géante Archivo Black 78 px (-0.03em tracking).
         - Acte 2-3 (Preuve UI réelle) : bascule sur le blanc pur #FFFFFF (#FAFAFA surface, bordure #E4E4E7) de la vraie charte Ofika Delivery, texte noir #0A0A0A, orange marque #EA580C / #C2410C sur la carte « Donnez ce code au livreur », et vert certifié #15803D (#F0FDF4 fond doux) exclusivement sur le verrouillage final « Livré ».
         - Acte 4 (Outro) : reprise directe de `sting-scene.html` (fond #09090B + rouge #DC2626 + Sceau QR).
         - Safe zone verticale stricte : contenu et textes entre Y = 168 px et Y = 1330 px ; captions dans le tiers bas de la bande sûre (Y ~ 1120–1280 px).
OBJECTS: - Bulles de conversation WhatsApp (audio vocal + message texte « J'ai livré » / « J'ai rien reçu »).
         - Mockup téléphone Livreur (PWA Chrome, statut « Arrivé », QR code temporaire valable `03:00`).
         - Mockup téléphone Client réel (`/c/<jeton>` sans compte : « Donnez ce code au livreur », 4 chiffres géants non copiables, compte à rebours `Valable encore 02:58`, badge GPS + appareil).
         - Tampon / écran final « Livré » vert certifié + récapitulatif « 0 F abonnement · 0 F retours ».
MOTION:  - Enter : `power4.out` (0.22–0.32 s / 7–10 frames), overshoot léger (`back.out(1.6)`) sur les tampons uniquement.
         - Match cut / Déchirure : `power3.inOut` (0.28 s / 8 frames) sur masque `clip-path` vertical.
         - Titles : atterrissage net, zéro flottement après pose, ≥ 0.5s + 0.3s/mot de lecture.
SHOTS:   - Shot 1 (`0.0s → 3.8s`) : Frame 0 déjà pleine — split rouge/noir avec les deux bulles WhatsApp « J'ai livré ! » vs « J'ai rien reçu ! » et titre géant « STOP AUX PALABRES ».
         - Shot 2 (`3.8s → 7.5s`) : Tension — les deux moitiés se rapprochent et écrasent le ticket boutique au milieu (« QUI PERD L'ARGENT ? »).
         - Shot 3 (`7.5s → 11.5s`) : Déchirure rouge → bascule calme sur l'écran PWA Livreur montrant le QR temporaire `03:00` (« ZÉRO APPLI À TÉLÉCHARGER »).
         - Shot 4 (`11.5s → 17.5s`) : Match cut zoom sur l'écran Client (`/c/<jeton>`) : code à 4 chiffres (`4 8 2 9`), capture GPS + empreinte, puis bascule automatique « Livré » en vert `#15803D`.
         - Shot 5 (`17.5s → 22.0s`) : Payoff offre claire (« 0 F ABONNEMENT · 0 F RETOURS · TU PAIES QUAND C'EST LIVRÉ ») + lien `ofika.ci`.
         - Shot 6 (`22.0s → 25.0s`) : Sting identitaire `ofika-sting-3s` (3.00 s).
         *(Toutes les bornes exactes seront calées sur les timestamps réels de la voix off via `hyperframes transcribe`.)*
BANNED:  - Fond noir vide avec petits éléments flottants ;
         - 3 cartes alignées avec icônes ;
         - Dégradés violet/bleu IA ou cartes glassmorphism ;
         - Boucles flottantes sur les titres après atterrissage ;
         - Chiffre de prix en F CFA fixe (remplacé par « 0 F d'abonnement, 0 F sur les retours »).
QA:      Vérifier `hyperframes check`, `hyperframes keyframes`, `snapshot` sur chaque changement de plan (0s, 2.5s, 5.5s, 9.5s, 14s, 19.5s, 24s) et `hyperframes audio` après *Voiceover Carve*.
