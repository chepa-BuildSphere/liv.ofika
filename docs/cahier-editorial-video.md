# Cahier Éditorial & Plan de Production Vidéo (1 Mois) — Ofika Delivery

> **Décisions validées (`/grille`) :**
> - **Moteur de production :** 100% **HyperFrames** (HTML + GSAP + FFmpeg) → vidéos `.mp4` `1080×1920` (`30 fps`) prêtes à poster sur TikTok, Instagram Reels & Statut WhatsApp. *(DaVinci Resolve non requis.)*
> - **Logo :** Création/finalisation d'un **vrai logo SVG Ofika Delivery** en première tâche, puis construction du **Sting 3s style « Netflix »** autour.
> - **Palette vidéo :** **Rouge cinéma (`#DC2626` / `#E11D48`) + Noir (`#09090B`) + Blanc (`#FFFFFF`)**, avec **Vert (`#15803D`)** réservé au payoff *« Livré / Preuve validée »*.
> - **Voix off :** Enregistrement de **ta propre voix** (téléphone) pour un rendu 100% familier et authentique, nettoyé et mixé avec `ffmpeg` + `Voiceover Carve`.
> - **Tarif annoncé :** Aucun chiffre fixe en F CFA — message : **« Paiement uniquement par livraison validée · 0 F d'abonnement · 0 F sur les retours »**.
>
> **Zones de sécurité (`hyperframes/references/types/vertical.md`) :** contenu clé et textes entre **168 px et 1330 px** en hauteur (aucun texte sous les boutons TikTok/Reels à droite ni sous la légende en bas).
> **Ton :** Familier, chaleureux, direct, ancré dans le réel (Abidjan / Afrique francophone), sans jargon inutile — *"comme un pote pro qui t'explique un truc qui marche"*.

---

## 1. Le Hook Identitaire 3 Secondes — Style « Netflix » (`ofika-sting-3s`)

> **Règle verticale (`vertical.md`) :** sur TikTok/Reels, les 2 premières secondes doivent accrocher immédiatement par une phrase ou une image choc (jamais un écran noir avec juste un logo).
> **Stratégie :**
> - **En OUTRO (fin de chaque vidéo — 2,5 à 3 s)** : le **Sting « Netflix » complet** d'Ofika Delivery claque comme une signature mémorable que les gens reconnaissent avant même la fin.
> - **En INTRO (début des vidéos série/épisode ou en micro-flash 0,8 s)** : version ultra-rapide (bandes rouges verticales qui s'ouvrent sur le plan d'action) pour ne pas faire scroller l'utilisateur.

### Chorégraphie du Sting 3.0 s (`1080 × 1920` et déclinable `16:9`)
- **0.00s → 0.40s (Impact) :** Fond noir profond (`#09090B`), ligne rouge rubis (`#DC2626` / `#E11D48`) qui tranche l'écran verticalement comme un faisceau laser de scanner QR.
- **0.40s → 1.30s (Révélation du Logo) :** Le faisceau se déploie en **rubans cinématiques rouges et blancs** qui se replient exactement sur la silhouette du **Logo Ofika** en 3D (`perspective` + reflets spéculaires).
- **1.30s → 2.20s (Signature texte) :** Le mot **OFIKA** claque avec un léger *overshoot* élastique, suivi du mot **DELIVERY** en rouge incandescent qui s'allume comme un tampon certifié. Micro-sous-titre : *« Colis livré. Preuve blindée. »*
- **2.20s → 3.00s (Hold + Transition) :** Hold lisible + respiration lumineuse rouge sur le logo.
- **Signature sonore (« Le Ta-Dum Ofika ») :**
  1. `0.05s` : **Bip sec de scanner laser** (aigu, net, reconnaissable)
  2. `0.40s` : **Sub-bass impact grave + claquement métallique** (type tampon qui se verrouille)
  3. `1.30s` : **Note chaude afro-synthé grave-aiguë** (2 notes mémorables qui restent en tête)

---

## 2. Direction Artistique « Rouge Profond & Impactant »

- **Palette Vidéo :**
  - **Noir Cinéma (`#09090B`)** : fond contrasté sur les hooks et le sting.
  - **Rouge Ofika Impact (`#DC2626` → `#E11D48`)** : aplats pleins, surlignages de mots-clés, barres de progression, alertes « litige évité », tampons « PREUVE VALIDÉE ».
  - **Blanc Pur (`#FFFFFF`)** : typographie géante ultra-lisible au soleil, cartes UI réelles de l'app.
  - **Vert Certifié (`#15803D`)** : réservé *uniquement* au moment du payoff (« LIVRÉ & PROUVÉ ») pour créer un contraste fort avec le rouge d'alerte/énergie.
- **Règles anti-template IA :**
  - Zéro « 3 cartes alignées avec icônes », zéro fond à bulles flottantes génériques.
  - Des **match cuts** (un scan QR qui devient l'écran du dashboard, un colis qui se transforme en ligne d'audit).
  - Typographie géante cinétique (**max 4–6 mots par écran**, minimum `42–96 px` sur `1080×1920`).
  - Vrais écrans et vraies données d'Ofika Delivery (statuts `CREATED → ASSIGNED → PICKED_UP → ARRIVED → DELIVERED`, QR 3 min, code 4 chiffres, GPS, webhooks `X-Ofika-Signature`).

---

## 3. Le Cahier Éditorial — 1 Mois (4 Semaines · 16 Vidéos)

Rythme conseillé : **4 vidéos par semaine** (Lundi, Mercredi, Vendredi, Dimanche) — entre **20 et 35 secondes** chacune.

### SEMAINE 1 — « Le Déclic » : Faire connaître Ofika & toucher les vrais problèmes
*Objectif : Que chaque vendeur, gérant ou livreur se dise « Ah mais ça, c'est exactement mon problème tous les jours ! »*

| # | Titre & Angle | Durée | Hook (0–2 s) | Texte profond / Script Voix Off (familier) | Motion Design & Visuel clé |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **V1** | **« Le client qui jure qu'il n'a rien reçu »** | 25 s | Fond rouge plein écran : *« "Patron, j'ai pas vu le livreur hein..." »* (bulle audio WhatsApp qui vibre). | *« Tu connais cette scène ? Ton livreur dit j'ai livré. Le client dit j'ai rien vu. Et au milieu, c'est toi qui perds ton argent. Avec Ofika Delivery, fini les palabres : le client scanne, il dicte son code secret, c'est bouclé avec son GPS. »* | Split-screen qui se déchire en rouge → bascule net vers le téléphone client avec le code 4 chiffres qui claque + tampon vert `PREUVE VERROUILLÉE`. |
| **V2** | **« Ton livreur te doit combien aujourd'hui ? »** | 25 s | Calculatrice qui s'affole en rouge avec des billets qui tombent. | *« Le soir arrive, tu prends ton cahier, tu comptes, ça colle jamais. Qui a pris quel colis ? Qui a ramené quoi ? Sur Ofika, chaque colis pris égale soit livré, soit retourné, soit en route. Pas de calcul bizarre, tout est clair devant toi. »* | Chiffres `tabular-nums` qui défilent façon compteur pro, puis écran réel `/espace/livreurs` qui se pose net. |
| **V3** | **« C'est quoi Ofika Delivery en 20 secondes ? »** | 22 s | Un colis 3D qui traverse l'écran sur un slash rouge. | *« On te présente Ofika Delivery. Pas besoin d'être une multinationale pour gérer tes livraisons comme un pro. Tu crées le colis, ton livreur valide sur son téléphone, tu suis tout en direct. Simple, carré, fait pour chez nous. »* | Enchaînement dynamique 3 temps : Entreprise → Livreur → Client final reliés par une ligne rouge animée. |
| **V4** | **« Zéro palabre sur les retours »** | 28 s | *« "J'ai déjà déposé le colis au dépôt !" — Ah bon ? Chez qui ? »* | *« Un colis qui revient sans trace, c'est de l'argent qui disparaît. Avec Ofika, quand le livreur ramène le colis, le responsable scanne le bordereau et confirme. Et règle d'or : un livreur ne peut jamais valider son propre retour. »* | Simulation visuelle du scan `OFIKA-REF` + cadenas rouge qui bloque l'auto-validation, puis validation verte par le gestionnaire. |

---

### SEMAINE 2 — « Prise en main » : Montrer les fonctionnalités & comment l'utiliser simplement
*Objectif : Prouver que c'est facile à utiliser dès aujourd'hui, même sans site web ni formation compliquée.*

| # | Titre & Angle | Durée | Hook (0–2 s) | Texte profond / Script Voix Off (familier) | Motion Design & Visuel clé |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **V5** | **« Créer 20 livraisons en 30 secondes (sans site web) »** | 30 s | Curseur qui clique frénétiquement sur des messages WhatsApp copiés-collés. | *« Tu vends sur WhatsApp, TikTok ou Insta ? T'as pas besoin de site internet pour utiliser Ofika. Tu crées ta livraison en 3 clics, ou tu importes directement ton fichier Excel. Ton bordereau PDF sort tout seul avec son QR code. »* | Drag & drop d'un fichier CSV/Excel qui éclate en cartes de livraisons propres + zoom sur un bordereau PDF réel. |
| **V6** | **« Le livreur n'a rien à télécharger sur Play Store »** | 28 s | Téléphone bloqué : *« Espace de stockage insuffisant »* barré d'un gros trait rouge. | *« "Chef, mon téléphone n'a plus d'espace pour télécharger appli." On connaît ! L'espace livreur Ofika s'ouvre direct dans Chrome. Il met son numéro, son code PIN à 6 chiffres, et c'est parti. Même s'il travaille pour plusieurs boutiques. »* | Mockup téléphone qui ouvre Chrome, saisie animée des 6 points du PIN, regroupement des colis par boutique. |
| **V7** | **« Comment marche la preuve QR + Code à 4 chiffres ? »** | 35 s | Gros plan caméra qui scanne un QR code rouge/blanc qui pulse. | *« Regarde comment la magie opère devant le client. Le livreur clique "Arrivé", un QR valable 3 minutes apparaît. Le client scanne avec son propre téléphone — pas de compte à créer ! Un code à 4 chiffres s'affiche chez lui, il le dicte au livreur. GPS + heure + appareil enregistrés. Imparable. »* | Animation pas-à-pas haut/bas (écran livreur / écran client `/c/<jeton>`), compte à rebours `3:00` + 4 chiffres qui tombent un par un. |
| **V8** | **« Ton tableau de bord le soir en 1 coup d'œil »** | 25 s | Horloge `19:30` en rouge vif qui passe au vert apaisant. | *« Plus besoin d'appeler 5 livreurs pour savoir où en est ta journée. Tu ouvres ton espace, tu vois : combien sont partis, combien sont livrés, combien ont échoué, et tes alertes sécurité. Et tu peux tout exporter sur Excel. »* | Tour cinématique en zoom/pan sur les vrais blocs de `/espace` et `/espace/reports`. |

---

### SEMAINE 3 — « Zéro friction » : L'intégrer dans les outils & habitudes existants
*Objectif : Rassurer les commerçants qui ont déjà Excel, WhatsApp, une boutique en ligne ou un logiciel maison.*

| # | Titre & Angle | Durée | Hook (0–2 s) | Texte profond / Script Voix Off (familier) | Motion Design & Visuel clé |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **V9** | **« Garde ton WhatsApp et ton Excel, branche juste Ofika »** | 30 s | Icônes Excel + WhatsApp + Boutique qui se connectent par un câble rouge lumineux vers Ofika. | *« On ne te demande pas de tout jeter pour recommencer. Tu gères tes commandes sur WhatsApp ou Excel ? Garde tes habitudes. Ofika vient juste sécuriser la dernière étape : du moment où le colis sort jusqu'au moment où il arrive. »* | Schéma animé ultra-simple en 3 étapes (Commande chez toi → Transport Ofika → Preuve renvoyée). |
| **V10** | **« Ton site e-commerce connecté en pilote automatique »** | 32 s | Notification rouge-vert qui claque : *« Commande #842 passée → Livraison créée toute seule ! »* | *« Quand un client commande sur ton site, tu devrais pas recopier son numéro à la main. Avec les webhooks Ofika, dès qu'il clique "Commander", le colis arrive dans ton espace. Et dès que le livreur livre, ton site passe automatiquement à "Livré". »* | Split vertical haut/bas : Boutique client en haut ↔ Espace Ofika en bas avec flux de paquets lumineux entre les deux. |
| **V11** | **« Le Mode Test gratuit : essaie tout sans risquer 1 franc »** | 25 s | Badge rouge `SANDBOX · 0 F` qui s'aimante au centre de l'écran. | *« Tu veux tester avant de lâcher tes vrais livreurs ? Active le Mode Test. Tu crées de fausses livraisons, tu simules les étapes, tu vérifies tes webhooks. Ça ne coûte zéro franc, et ça ne mélange jamais tes vraies commandes. »* | Bascule animée de l'interrupteur `Mode Test` dans l'interface, badges `TEST` gris vs `LIVE` rouge/vert. |
| **V12** | **« Sécurité : quand quelqu'un essaie de tricher... »** | 30 s | Alerte rouge cinématique : `ALERTE GPS : écart détecté` + `APPAREIL SUSPECT`. | *« Et si un livreur scanne lui-même le QR avec son deuxième téléphone ? Ofika bloque le second scan, compare la position GPS du livreur et du client, et te lève une alerte directe sur ton tableau de bord. Rien n'est jamais effacé dans l'audit. »* | Carte radar stylisée avec deux points GPS trop éloignés + fil d'audit SHA-256 immuable qui défile. |

---

### SEMAINE 4 — « Spécial Codeurs & Builders » : API, Webhooks & IA (MCP)
*Objectif : Parler d'égal à égal aux développeurs, agences et freelances qui veulent intégrer Ofika dans les logiciels de leurs clients.*

| # | Titre & Angle | Durée | Hook (0–2 s) | Texte profond / Script Voix Off (familier dev) | Motion Design & Visuel clé |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **V13** | **« Devs : arrêtez de recoder la gestion de livraison pour vos clients »** | 30 s | Terminal sombre, texte rouge géant : `STOP AUX TABLES "deliveries" MAISON`. | *« Franchement les gars, chaque fois qu'un client vous demande un e-commerce, vous recodez les statuts, les livreurs, les preuves... Branchez juste l'API REST `/v1/deliveries` d'Ofika. Une clé `ofk_test_` pour coder tranquille, une clé `ofk_live_` pour prod. »* | Kinetic code typography : blocs de schéma SQL qui disparaissent remplacés par 1 appel `POST /v1/deliveries` propre. |
| **V14** | **« Webhooks blindés en 5 minutes (HMAC + Idempotency) »** | 35 s | Ligne de code qui flashe : `X-Ofika-Signature: sha256=...` + `200 OK · 42ms`. | *« Sur les réseaux mobiles, les requêtes doublent parfois. Ofika gère l'`Idempotency-Key` sur tous tes `POST`, signe chaque webhook en HMAC-SHA256, et te donne un bouton "Envoyer un webhook de test" dans `/espace/webhooks` pour débugger sans souffrir. »* | Code diff animé + console `/espace/webhooks` avec latence en ms et payload JSON qui s'affiche en rythme. |
| **V15** | **« Teste toute ton intégration sans bouger de ton bureau »** | 28 s | *« Pas de livreur sous la main à 2h du matin ? »* (heure `02:14` en rouge néon). | *« Quand tu intègres une API de livraison la nuit, t'as pas un coursier dans ta chambre pour scanner un QR. Appelle `POST /v1/test/deliveries/{id}/simulate` : tu passes ton colis de `ASSIGNED` à `DELIVERED` en 1 requête, et ton webhook part direct. »* | Machine à états `CREATED → ASSIGNED → PICKED_UP → ARRIVED → DELIVERED` animée au rythme du code qui s'exécute. |
| **V16** | **« Ton agent IA pilote les livraisons (Serveur MCP natif) »** | 35 s | Prompt dans Claude/Cursor : *« Crée 3 livraisons à Cocody et affecte Kwamé. »* | *« Le futur c'est maintenant : Ofika embarque son propre serveur MCP (`POST /api/mcp` ou `npm run mcp`). Connecte Claude Desktop, Cursor ou ton agent IA avec ta clé API : il crée, affecte, audite les preuves et consulte les livreurs tout seul, en toute sécurité. »* | Animation style IDE + chat IA qui appelle les outils `ofika_create_delivery`, `ofika_assign_courier`, `ofika_get_audit_trail`. |

---

## 4. Découpage en Petites Tâches (Workflow étape par étape)

### Étape A — Préparation & Compétences
- [x] **Tâche A.1 :** Valider la palette vidéo (Rouge `#DC2626` / `#E11D48` + Noir `#09090B` + Blanc `#FFFFFF` + Vert `#15803D`).
- [x] **Tâche A.2 :** Créer le **Logo SVG Ofika Delivery** haute résolution (**Piste 01 — « Le Sceau QR »** validée : icône + versions horizontales claire/sombre dans `video-promo/assets/brand/`).
- [x] **Tâche A.3 :** Mode Voix Off validé (ta propre voix enregistrée + nettoyage `ffmpeg` + `Voiceover Carve`), et session HyperFrames connectée (`krsidoine7@gmail.com`).
- [x] **Tâche A.4 :** Workflow validé (100% HyperFrames `.mp4`).
- [x] **Tâche A.5 :** Compétences externes installées (`svg-logo-designer`, `logo-animation`, `real-sound`, `brandkit`).

### Étape B — Fondation & Hook "Netflix" 3s (`ofika-sting-3s`)
- [x] **Tâche B.1 :** Créer la composition réutilisable `ofika-sting-3s` (`1080×1920` vertical dans `video-promo/ofika-sting-3s/`).
- [x] **Tâche B.2 :** Coder l'animation GSAP + SVG du logo retenu (faisceau rouge → rubans → Sceau QR → lockup + *« Colis livré. Preuve blindée. »*).
- [x] **Tâche B.3 :** Assembler la signature sonore 3s (`sfx_003`, `sfx_001`, `sfx_004` + limiteur `-1.2 dBTP`).
- [x] **Tâche B.4 :** Valider visuellement par `hyperframes check`, `hyperframes snapshot` + rendu MP4 `ofika-sting-3s-vertical.mp4`.

### Étape C — Chaîne de fabrication unitaire par vidéo (`V1` → `V16`)
Pour chaque vidéo :
1. **`[Vx.1] Script & Timing` :** Verrouiller le texte exact voix off (~2,5 mots/s) et les mots géants à l'écran.
2. **`[Vx.2] Voix Off & Pistes Audio` :** Nettoyer ton enregistrement `.wav`/`.mp3`, caler musique + SFX, appliquer **Voiceover Carve** (`hyperframes-audio`).
3. **`[Vx.3] Captures & Visuels réels` :** Capturer les vrais écrans Ofika ou générer les visuels manquants.
4. **`[Vx.4] Motion Design HyperFrames` :** Construire les scènes HTML/CSS/GSAP en `1080×1920` dans les safe zones (`168px → 1330px`) + sous-titres synchronisés + sting 3s en fin.
5. **`[Vx.5] Contrôle Qualité` :** Passer `hyperframes check --json`, `hyperframes keyframes`, lire les PNG de `snapshot` et vérifier `hyperframes audio`.
6. **`[Vx.6] Rendu & Livraison` :** Preview Studio, puis rendu final `.mp4` prêt à poster.
