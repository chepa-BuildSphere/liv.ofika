# Rapport Herald — ofika-delivery

_Analysé le 21/11/2026 · 309 fichiers · 5 langages · 3225 problèmes_

_Généré par Async Herald 0.2.0 : analyse faite sur la machine, sans IA._

## Note

D — 49/100

## Par catégorie

- Sécurité : 97/100 · 4 problèmes
- Qualité : 67/100 · 3162 problèmes
- Versioning : 100/100 · 2 problèmes
- DevOps : 100/100 · 0 problèmes · non comptée dans la note
- Pattern : 100/100 · 44 problèmes
- Dépendances : 100/100 · 7 problèmes
- Tests : 85/100 · 5 problèmes

## Problèmes

### Test isolé (.only) laissé en place — Critique ×5

Règle no-focused-tests : Avec .only, fdescribe ou fit, seuls ces tests tournent : tous les autres sont ignorés sans bruit, y compris en intégration continue.

Comment corriger : Retirez .only (ou le f) avant de commiter.

- skills/taste-skill/assets/charts.js:453
- skills/taste-skill/assets/charts.js:454
- skills/taste-skill/assets/charts.js:594
- skills/taste-skill/assets/charts.js:597
- skills/taste-skill/assets/charts.js:604

### Mot de passe écrit dans le code — Critique ×1

Règle hardcoded_password : Le mot de passe est visible par toute personne qui lit le code ou l'historique Git, et il est le même partout où le code tourne.

Comment corriger : Changez ce mot de passe, puis lisez-le depuis une variable d'environnement ou un gestionnaire de secrets.

- scripts/diagnose-and-fix-test-users.ts:14

### Ligne trop longue — Attention ×1700

Règle long-line : Une ligne très longue oblige à défiler horizontalement et se lit mal, surtout dans une revue de code.

Comment corriger : Coupez la ligne. Un formateur automatique (rustfmt, Prettier, Black) le fait pour vous.

- skills/design-system/scripts/generate-slide.py:455
- skills/design-system/scripts/generate-slide.py:456
- skills/design-system/scripts/generate-slide.py:460
- skills/design-system/scripts/generate-slide.py:461
- skills/design-system/scripts/generate-slide.py:465
- skills/design-system/scripts/generate-slide.py:466
- skills/design-system/scripts/generate-slide.py:510
- skills/design-system/scripts/generate-slide.py:594
- skills/design-system/scripts/generate-slide.py:610
- skills/design-system/scripts/generate-slide.py:611
- skills/design-system/scripts/generate-slide.py:613
- skills/design-system/scripts/generate-slide.py:731
- skills/design-system/scripts/generate-slide.py:760
- skills/design-system/scripts/slide_search_core.py:21
- skills/design-system/scripts/slide_search_core.py:26
- skills/design-system/scripts/slide_search_core.py:31
- skills/design-system/scripts/slide_search_core.py:36
- skills/llm-council/scripts/council_runner.mjs:28
- skills/taste-skill/assets/app.css:23
- skills/taste-skill/assets/app.css:69
- skills/taste-skill/assets/app.css:80
- skills/taste-skill/assets/app.css:82
- skills/taste-skill/assets/app.css:99
- skills/taste-skill/assets/app.css:108
- skills/taste-skill/assets/app.css:114
- skills/taste-skill/assets/app.css:115
- skills/taste-skill/assets/app.css:126
- skills/taste-skill/assets/app.css:138
- skills/taste-skill/assets/app.css:145
- skills/taste-skill/assets/app.css:147
- … et 1670 autres

### Affichage de débogage oublié — Attention ×249

Règle no_debug_print : Un print, console.log ou dbg! oublié pollue les journaux et peut afficher des données sensibles.

Comment corriger : Supprimez-le, ou remplacez-le par un vrai journal (logger) avec un niveau adapté.

- scripts/create-admin.ts:25
- scripts/create-admin.ts:26
- scripts/create-admin.ts:28
- scripts/create-admin.ts:29
- scripts/create-admin.ts:31
- scripts/diagnose-and-fix-test-users.ts:12
- scripts/diagnose-and-fix-test-users.ts:33
- scripts/diagnose-and-fix-test-users.ts:47
- scripts/diagnose-and-fix-test-users.ts:73
- scripts/diagnose-and-fix-test-users.ts:91
- scripts/diagnose-and-fix-test-users.ts:114
- scripts/diagnose-and-fix-test-users.ts:130
- scripts/diagnose-and-fix-test-users.ts:134
- scripts/diagnose-and-fix-test-users.ts:136
- scripts/diagnose-and-fix-test-users.ts:139
- scripts/diagnose-and-fix-test-users.ts:142
- scripts/smoke-neon.ts:17
- scripts/smoke-neon.ts:24
- scripts/smoke-neon.ts:41
- scripts/smoke-neon.ts:57
- scripts/smoke-neon.ts:60
- scripts/smoke-neon.ts:70
- scripts/smoke-neon.ts:78
- scripts/verify-audit.ts:13
- scripts/verify-audit.ts:15
- scripts/verify-db.ts:20
- scripts/verify-db.ts:30
- scripts/verify-db.ts:35
- scripts/verify-db.ts:40
- scripts/verify-db.ts:43
- … et 219 autres

### Fonction trop longue — Attention ×146

Règle function-too-long : Une fonction longue fait plusieurs choses à la fois : elle est difficile à comprendre, à tester et à modifier sans casser autre chose.

Comment corriger : Découpez-la en petites fonctions qui ont chacune un nom clair.

- scripts/diagnose-and-fix-test-users.ts:5
- scripts/smoke-neon.ts:20
- skills/design-system/scripts/fetch-background.py:61
- skills/design-system/scripts/generate-slide.py:658
- skills/design-system/scripts/html-token-validator.py:292
- skills/design-system/scripts/search-slides.py:118
- skills/design-system/scripts/slide_search_core.py:352
- skills/taste-skill/assets/charts.js:31
- skills/taste-skill/assets/charts.js:248
- skills/taste-skill/assets/scenes/stage.js:24
- skills/taste-skill/scripts/assets.mjs:592
- skills/taste-skill/scripts/assets.mjs:715
- skills/taste-skill/scripts/assets.mjs:773
- skills/taste-skill/scripts/draw.mjs:455
- skills/taste-skill/scripts/lib/app-draw.mjs:133
- skills/taste-skill/scripts/lib/cdp.mjs:59
- skills/taste-skill/scripts/lib/probe.mjs:5
- skills/taste-skill/scripts/lib/probe.mjs:469
- skills/taste-skill/scripts/lib/probe.mjs:560
- skills/taste-skill/scripts/lib/probe.mjs:682
- skills/taste-skill/scripts/lib/rules.mjs:24
- skills/tchor-rectte-pr/scripts/_docx_helpers.py:240
- skills/tchor-rectte-pr/scripts/_mdparse.py:55
- skills/tchor-rectte-pr/scripts/extract_brand.py:46
- skills/tchor-rectte-pr/scripts/find_test_accounts.py:29
- skills/tchor-rectte-pr/scripts/lint_cahier.py:72
- skills/tchor-rectte-pr/scripts/md_to_docx.py:154
- skills/ui-ux-pro-max/scripts/core.py:755
- skills/ui-ux-pro-max/scripts/design_system.py:474
- skills/ui-ux-pro-max/scripts/design_system.py:665
- … et 116 autres

### Fonction trop complexe — Attention ×142

Règle high-complexity : La fonction a beaucoup de chemins possibles (conditions, boucles) : il faut beaucoup de tests pour tous les couvrir et les bugs s'y cachent facilement.

Comment corriger : Extrayez des sous-fonctions et simplifiez les conditions.

- scripts/diagnose-and-fix-test-users.ts:5
- skills/design-system/scripts/fetch-background.py:61
- skills/design-system/scripts/html-token-validator.py:147
- skills/design-system/scripts/html-token-validator.py:292
- skills/design-system/scripts/search-slides.py:118
- skills/design-system/scripts/slide_search_core.py:352
- skills/taste-skill/assets/charts.js:65
- skills/taste-skill/assets/charts.js:148
- skills/taste-skill/assets/charts.js:177
- skills/taste-skill/assets/charts.js:194
- skills/taste-skill/assets/charts.js:251
- skills/taste-skill/assets/charts.js:490
- skills/taste-skill/assets/charts.js:509
- skills/taste-skill/assets/charts.js:576
- skills/taste-skill/assets/charts.js:590
- skills/taste-skill/scripts/assets.mjs:105
- skills/taste-skill/scripts/assets.mjs:184
- skills/taste-skill/scripts/assets.mjs:201
- skills/taste-skill/scripts/assets.mjs:225
- skills/taste-skill/scripts/assets.mjs:243
- skills/taste-skill/scripts/assets.mjs:342
- skills/taste-skill/scripts/assets.mjs:381
- skills/taste-skill/scripts/assets.mjs:399
- skills/taste-skill/scripts/assets.mjs:411
- skills/taste-skill/scripts/assets.mjs:436
- skills/taste-skill/scripts/assets.mjs:464
- skills/taste-skill/scripts/assets.mjs:523
- skills/taste-skill/scripts/assets.mjs:559
- skills/taste-skill/scripts/assets.mjs:592
- skills/taste-skill/scripts/assets.mjs:619
- … et 112 autres

### Fonction difficile à suivre — Attention ×105

Règle high-cognitive-complexity : L'enchaînement des conditions et des imbrications demande trop d'effort pour être compris d'une seule lecture.

Comment corriger : Aplatissez avec des retours anticipés et extrayez les parties imbriquées.

- scripts/diagnose-and-fix-test-users.ts:5
- skills/design-system/scripts/fetch-background.py:61
- skills/design-system/scripts/html-token-validator.py:147
- skills/design-system/scripts/html-token-validator.py:292
- skills/design-system/scripts/search-slides.py:118
- skills/taste-skill/assets/charts.js:65
- skills/taste-skill/assets/charts.js:113
- skills/taste-skill/assets/charts.js:139
- skills/taste-skill/assets/charts.js:177
- skills/taste-skill/assets/charts.js:194
- skills/taste-skill/assets/charts.js:413
- skills/taste-skill/assets/charts.js:509
- skills/taste-skill/assets/charts.js:576
- skills/taste-skill/assets/charts.js:590
- skills/taste-skill/assets/scenes/stage.js:97
- skills/taste-skill/scripts/assets.mjs:105
- skills/taste-skill/scripts/assets.mjs:184
- skills/taste-skill/scripts/assets.mjs:201
- skills/taste-skill/scripts/assets.mjs:225
- skills/taste-skill/scripts/assets.mjs:243
- skills/taste-skill/scripts/assets.mjs:342
- skills/taste-skill/scripts/assets.mjs:436
- skills/taste-skill/scripts/assets.mjs:592
- skills/taste-skill/scripts/assets.mjs:602
- skills/taste-skill/scripts/assets.mjs:715
- skills/taste-skill/scripts/assets.mjs:773
- skills/taste-skill/scripts/draw.mjs:381
- skills/taste-skill/scripts/draw.mjs:455
- skills/taste-skill/scripts/lib/app-draw.mjs:133
- skills/taste-skill/scripts/lib/probe.mjs:5
- … et 75 autres

### Import inutilisé — Attention ×63

Règle unused-import : L'import n'est utilisé nulle part dans le fichier. Il encombre et peut alourdir le programme.

Comment corriger : Supprimez-le.

- skills/design-system/scripts/fetch-background.py:10
- skills/design-system/scripts/fetch-background.py:11
- skills/design-system/scripts/html-token-validator.py:16
- skills/design-system/scripts/html-token-validator.py:20
- skills/design-system/scripts/html-token-validator.py:20
- skills/design-system/scripts/search-slides.py:12
- skills/design-system/scripts/search-slides.py:12
- skills/design-system/scripts/search-slides.py:13
- skills/design-system/scripts/search-slides.py:13
- skills/llm-council/scripts/council_runner.mjs:9
- skills/tchor-rectte-pr/scripts/_docx_helpers.py:12
- skills/tchor-rectte-pr/scripts/lint_cahier.py:16
- skills/tchor-rectte-pr/scripts/make_bugs_doc.py:14
- skills/ui-ux-pro-max/scripts/design_system.py:19
- skills/ui-ux-pro-max/scripts/validate_data.py:28
- src/app/activer/[token]/page.tsx:5
- src/app/admin/(backoffice)/companies/[id]/billing-section.tsx:7
- src/app/admin/(backoffice)/companies/[id]/page.tsx:13
- src/app/admin/(backoffice)/companies/[id]/page.tsx:18
- src/app/admin/(backoffice)/companies/[id]/page.tsx:20
- src/app/admin/(backoffice)/facturation/page.tsx:7
- src/app/admin/login/login-form.tsx:5
- src/app/connexion/user-login-form.tsx:5
- src/app/espace/encaissements/encaissements-client.tsx:4
- src/app/espace/espace-nav.tsx:16
- src/app/espace/facturation/page.tsx:17
- src/app/espace/facturation/page.tsx:18
- src/app/espace/facturation/page.tsx:19
- src/app/espace/livraisons/[id]/delivery-comments-section.tsx:3
- src/app/espace/livraisons/[id]/delivery-comments-section.tsx:4
- … et 33 autres

### Appel réseau ou base de données dans une boucle — Attention ×61

Règle io-in-loop : Chaque tour de boucle attend sa réponse : 100 éléments font 100 allers-retours (problème N+1).

Comment corriger : Regroupez les appels en une seule requête, ou lancez-les en parallèle (Promise.all).

- skills/taste-skill/scripts/assets.mjs:181
- skills/taste-skill/scripts/assets.mjs:187
- skills/taste-skill/scripts/assets.mjs:187
- skills/taste-skill/scripts/assets.mjs:190
- skills/taste-skill/scripts/assets.mjs:193
- skills/taste-skill/scripts/assets.mjs:197
- skills/taste-skill/scripts/assets.mjs:257
- skills/taste-skill/scripts/assets.mjs:791
- skills/taste-skill/scripts/assets.mjs:795
- skills/taste-skill/scripts/assets.mjs:828
- skills/taste-skill/scripts/inspect.mjs:120
- skills/taste-skill/scripts/inspect.mjs:121
- skills/taste-skill/scripts/inspect.mjs:122
- skills/taste-skill/scripts/inspect.mjs:123
- skills/taste-skill/scripts/inspect.mjs:124
- skills/taste-skill/scripts/inspect.mjs:125
- skills/taste-skill/scripts/inspect.mjs:126
- skills/taste-skill/scripts/inspect.mjs:128
- skills/taste-skill/scripts/inspect.mjs:129
- skills/taste-skill/scripts/inspect.mjs:133
- skills/taste-skill/scripts/inspect.mjs:136
- skills/taste-skill/scripts/inspect.mjs:137
- skills/taste-skill/scripts/inspect.mjs:138
- skills/taste-skill/scripts/inspect.mjs:139
- skills/taste-skill/scripts/inspect.mjs:140
- skills/taste-skill/scripts/inspect.mjs:141
- skills/taste-skill/scripts/inspect.mjs:143
- skills/taste-skill/scripts/inspect.mjs:145
- skills/taste-skill/scripts/inspect.mjs:146
- skills/taste-skill/scripts/inspect.mjs:147
- … et 31 autres

### Comparaison avec == au lieu de === — Attention ×58

Règle loose-equality : == convertit les types avant de comparer : 0 == '' est vrai, ce qui cause des bugs discrets.

Comment corriger : Utilisez === et !==.

- skills/taste-skill/assets/charts.js:35
- skills/taste-skill/assets/charts.js:52
- skills/taste-skill/assets/charts.js:83
- skills/taste-skill/assets/charts.js:136
- skills/taste-skill/assets/charts.js:143
- skills/taste-skill/assets/charts.js:148
- skills/taste-skill/assets/charts.js:149
- skills/taste-skill/assets/charts.js:150
- skills/taste-skill/assets/charts.js:166
- skills/taste-skill/assets/charts.js:167
- skills/taste-skill/assets/charts.js:180
- skills/taste-skill/assets/charts.js:183
- skills/taste-skill/assets/charts.js:189
- skills/taste-skill/assets/charts.js:253
- skills/taste-skill/assets/charts.js:258
- skills/taste-skill/assets/charts.js:263
- skills/taste-skill/assets/charts.js:265
- skills/taste-skill/assets/charts.js:268
- skills/taste-skill/assets/charts.js:279
- skills/taste-skill/assets/charts.js:283
- skills/taste-skill/assets/charts.js:294
- skills/taste-skill/assets/charts.js:302
- skills/taste-skill/assets/charts.js:304
- skills/taste-skill/assets/charts.js:305
- skills/taste-skill/assets/charts.js:313
- skills/taste-skill/assets/charts.js:325
- skills/taste-skill/assets/charts.js:358
- skills/taste-skill/assets/charts.js:465
- skills/taste-skill/assets/charts.js:503
- skills/taste-skill/assets/charts.js:531
- … et 28 autres

### Trop de paramètres — Attention ×37

Règle too-many-params : Avec beaucoup de paramètres, on confond facilement leur ordre et chaque appel devient difficile à lire.

Comment corriger : Regroupez les paramètres liés dans un objet ou une struct.

- skills/taste-skill/assets/charts.js:101
- skills/taste-skill/assets/charts.js:163
- skills/taste-skill/assets/charts.js:218
- skills/taste-skill/assets/charts.js:451
- skills/taste-skill/assets/charts.js:459
- skills/taste-skill/scripts/assets.mjs:709
- skills/taste-skill/scripts/draw.mjs:425
- skills/taste-skill/scripts/inspect.mjs:105
- skills/taste-skill/scripts/scenes.mjs:52
- skills/tchor-rectte-pr/scripts/md_to_docx.py:31
- skills/tchor-rectte-pr/scripts/scan_project.py:254
- skills/ui-ux-pro-max/scripts/core.py:414
- skills/ui-ux-pro-max/scripts/design_system.py:944
- skills/ui-ux-pro-max/scripts/validate_data.py:331
- src/lib/api-keys/idempotency.ts:30
- src/lib/api-keys/v1-handlers.ts:266
- src/lib/api-keys/v1-handlers.ts:309
- src/lib/api-keys/v1-handlers.ts:341
- src/lib/api-keys/v1-handlers.ts:454
- src/lib/auth/activation.ts:92
- src/lib/billing/billing.ts:162
- src/lib/billing/billing.ts:226
- src/lib/billing/billing.ts:531
- src/lib/billing/billing.ts:674
- src/lib/billing/billing.ts:722
- src/lib/deliveries/deliveries.ts:495
- src/lib/deliveries/deliveries.ts:600
- src/lib/deliveries/deliveries.ts:659
- src/lib/deliveries/deliveries.ts:1573
- src/lib/deliveries/deliveries.ts:1671
- … et 7 autres

### Recherche répétée dans une boucle — Attention ×36

Règle quadratic-loop : Chercher dans une liste à chaque tour de boucle fait un travail qui grandit au carré : lent dès qu'il y a beaucoup de données.

Comment corriger : Construisez une Map ou un Set avant la boucle pour chercher instantanément.

- skills/design-system/scripts/generate-tokens.cjs:149
- skills/design-system/scripts/validate-tokens.cjs:105
- skills/design-system/scripts/validate-tokens.cjs:110
- skills/design-system/scripts/validate-tokens.cjs:143
- skills/taste-skill/assets/charts.js:77
- skills/taste-skill/scripts/assets.mjs:87
- skills/taste-skill/scripts/assets.mjs:112
- skills/taste-skill/scripts/assets.mjs:114
- skills/taste-skill/scripts/assets.mjs:193
- skills/taste-skill/scripts/assets.mjs:608
- skills/taste-skill/scripts/draw.mjs:241
- skills/taste-skill/scripts/draw.mjs:282
- skills/taste-skill/scripts/inspect.mjs:39
- skills/taste-skill/scripts/inspect.mjs:158
- skills/taste-skill/scripts/inspect.mjs:160
- skills/taste-skill/scripts/inspect.mjs:161
- skills/taste-skill/scripts/inspect.mjs:163
- skills/taste-skill/scripts/inspect.mjs:199
- skills/taste-skill/scripts/inspect.mjs:206
- skills/taste-skill/scripts/inspect.mjs:214
- skills/taste-skill/scripts/inspect.mjs:216
- skills/taste-skill/scripts/inspect.mjs:218
- skills/taste-skill/scripts/inspect.mjs:224
- skills/taste-skill/scripts/inspect.mjs:226
- skills/taste-skill/scripts/inspect.mjs:231
- skills/taste-skill/scripts/lib/probe.mjs:79
- skills/taste-skill/scripts/lib/probe.mjs:85
- skills/taste-skill/scripts/lib/probe.mjs:293
- skills/taste-skill/scripts/lib/probe.mjs:321
- skills/taste-skill/scripts/lib/probe.mjs:322
- … et 6 autres

### Variable inutilisée — Attention ×34

Règle no_unused_vars : La variable est déclarée mais jamais lue : c'est un reste de code ou un oubli.

Comment corriger : Supprimez-la, ou préfixez son nom par _ si elle doit rester.

- scripts/diagnose-and-fix-test-users.ts:13
- skills/llm-council/scripts/council_runner.mjs:14
- skills/taste-skill/scripts/lib/probe.mjs:615
- src/app/admin/(backoffice)/companies/new/create-company-form.tsx:39
- src/app/admin/(backoffice)/layout.tsx:25
- src/app/espace/cles-api/api-keys-client.tsx:93
- src/app/espace/equipe/invite-form.tsx:45
- src/app/espace/layout.tsx:47
- src/app/espace/layout.tsx:48
- src/app/espace/layout.tsx:53
- src/app/espace/layout.tsx:54
- src/app/espace/layout.tsx:55
- src/app/espace/layout.tsx:56
- src/app/espace/layout.tsx:57
- src/app/espace/livraisons/[id]/force-delivered-form.tsx:42
- src/app/espace/livraisons/[id]/page.tsx:78
- src/app/espace/livraisons/delivery-row-actions.tsx:59
- src/app/espace/livreurs/access-code-box.tsx:13
- src/app/espace/page.tsx:63
- src/app/espace/page.tsx:64
- src/app/espace/webhooks/webhooks-client.tsx:236
- src/app/inscription/company-register-form.tsx:24
- src/app/inscription/company-register-form.tsx:27
- src/app/inscription/company-register-form.tsx:29
- src/app/livreur/connexion/courier-login-form.tsx:84
- src/app/livreur/courier-deliveries-client.tsx:167
- src/app/livreur/courier-deliveries-client.tsx:1102
- src/app/minimalist-home-client.tsx:375
- src/components/activation-link-box.tsx:21
- src/components/onboarding/espace-onboarding-provider.tsx:97
- … et 4 autres

### Bloc catch vide — Attention ×32

Règle empty-catch : L'erreur est attrapée puis ignorée : le programme continue comme si de rien n'était et le problème devient invisible.

Comment corriger : Journalisez l'erreur, traitez-la, ou laissez-la remonter.

- skills/taste-skill/assets/charts.js:100
- skills/taste-skill/assets/scenes/stage.js:125
- skills/taste-skill/scripts/assets.mjs:164
- skills/taste-skill/scripts/assets.mjs:359
- skills/taste-skill/scripts/assets.mjs:798
- skills/taste-skill/scripts/assets.mjs:799
- skills/taste-skill/scripts/draw.mjs:112
- skills/taste-skill/scripts/draw.mjs:113
- skills/taste-skill/scripts/inspect.mjs:39
- skills/taste-skill/scripts/lib/app-draw.mjs:48
- skills/taste-skill/scripts/lib/cdp.mjs:53
- skills/taste-skill/scripts/lib/cdp.mjs:55
- skills/taste-skill/scripts/lib/cdp.mjs:75
- skills/taste-skill/scripts/lib/cdp.mjs:76
- skills/taste-skill/scripts/lib/cdp.mjs:149
- skills/taste-skill/scripts/lib/cdp.mjs:150
- skills/taste-skill/scripts/lib/cdp.mjs:151
- skills/taste-skill/scripts/lib/cdp.mjs:153
- skills/taste-skill/scripts/lib/cdp.mjs:233
- skills/taste-skill/scripts/lint.mjs:16
- skills/tchor-rectte-pr/scripts/extract_brand.py:75
- skills/tchor-rectte-pr/scripts/extract_brand.py:80
- skills/tchor-rectte-pr/scripts/scan_project.py:97
- skills/tchor-rectte-pr/scripts/scan_project.py:142
- skills/ui-ux-pro-max/scripts/validate_data.py:413
- src/app/c/[token]/client-confirm-view.tsx:164
- src/app/espace/retours/returns-client.tsx:309
- src/app/minimalist-home-client.tsx:380
- src/components/onboarding/onboarding-storage.ts:75
- src/lib/billing/billing.ts:320
- … et 2 autres

### Code mis en commentaire — Attention ×21

Règle commented-out-code : Du code désactivé encombre le fichier et on ne sait plus s'il faut le garder. Git conserve déjà les anciennes versions.

Comment corriger : Supprimez-le.

- skills/taste-skill/assets/charts.js:9
- skills/taste-skill/assets/charts.js:11
- skills/taste-skill/assets/charts.js:485
- skills/taste-skill/assets/scenes/stage.js:18
- skills/taste-skill/assets/scenes/stage.js:23
- skills/taste-skill/scripts/assets.mjs:174
- skills/taste-skill/scripts/assets.mjs:508
- skills/taste-skill/scripts/lib/probe.mjs:468
- skills/taste-skill/scripts/lib/rules.mjs:2
- skills/taste-skill/scripts/lib/rules.mjs:3
- skills/ui-ux-pro-max/scripts/core.py:643
- src/app/admin/(backoffice)/companies-table-client.tsx:174
- src/app/admin/(backoffice)/companies/[id]/page.tsx:142
- src/db/schema/accounts.ts:32
- src/db/schema/accounts.ts:149
- src/db/schema/integration.ts:64
- src/lib/audit/chain.ts:4
- src/lib/couriers/first-access.ts:12
- src/lib/security/api-key.ts:8
- src/lib/tenant/scope.ts:26
- src/lib/tenant/scope.ts:27

### Booléen inutile — Attention ×21

Règle redundant-boolean : Comparer à true ou renvoyer true/false selon une condition alourdit le code sans rien apporter.

Comment corriger : Utilisez la condition directement : if (x), return condition.

- skills/taste-skill/scripts/assets.mjs:437
- skills/taste-skill/scripts/assets.mjs:437
- skills/taste-skill/scripts/draw.mjs:102
- skills/taste-skill/scripts/draw.mjs:102
- skills/taste-skill/scripts/draw.mjs:315
- skills/taste-skill/scripts/draw.mjs:535
- skills/taste-skill/scripts/lib/app-draw.mjs:42
- skills/taste-skill/scripts/lib/app-draw.mjs:42
- skills/taste-skill/scripts/lib/probe.mjs:187
- skills/taste-skill/scripts/lib/probe.mjs:190
- skills/taste-skill/scripts/lib/rules.mjs:175
- skills/taste-skill/scripts/lib/rules.mjs:175
- src/components/onboarding/onboarding-storage.ts:45
- src/components/onboarding/onboarding-storage.ts:46
- src/components/onboarding/onboarding-storage.ts:47
- src/components/onboarding/onboarding-storage.ts:48
- src/components/onboarding/page-tip-banner.tsx:27
- src/lib/deliveries/deliveries.ts:445
- src/lib/deliveries/deliveries.ts:981
- src/lib/deliveries/deliveries.ts:1047
- src/lib/deliveries/deliveries.ts:1121

### Fichier trop long — Attention ×19

Règle max_file_lines : Un fichier très long mélange souvent plusieurs sujets et devient difficile à parcourir.

Comment corriger : Répartissez son contenu dans plusieurs modules, un par sujet.

- skills/design-system/scripts/generate-slide.py:1
- skills/taste-skill/assets/charts.js:1
- skills/taste-skill/scripts/assets.mjs:1
- skills/taste-skill/scripts/draw.mjs:1
- skills/taste-skill/scripts/lib/probe.mjs:1
- skills/ui-ux-pro-max/scripts/core.py:1
- skills/ui-ux-pro-max/scripts/design_system.py:1
- skills/ui-ux-pro-max/scripts/validate_data.py:1
- src/app/espace/espace-nav.tsx:1
- src/app/espace/page.tsx:1
- src/app/espace/retours/returns-client.tsx:1
- src/app/livreur/courier-deliveries-client.tsx:1
- src/app/page.tsx:1
- src/lib/api-keys/openapi-spec.ts:1
- src/lib/billing/billing.ts:1
- src/lib/deliveries/deliveries.ts:1
- src/lib/deliveries/failure-return.ts:1
- src/lib/deliveries/qr-token.ts:1
- src/lib/webhooks/webhooks.ts:1

### Paramètre inutilisé — Attention ×14

Règle unused-parameter : Le paramètre est reçu mais jamais utilisé : les appelants passent une valeur pour rien.

Comment corriger : Supprimez-le, ou préfixez-le par _ s'il est imposé par une interface.

- skills/taste-skill/scripts/draw.mjs:267
- skills/taste-skill/scripts/draw.mjs:308
- skills/taste-skill/scripts/lib/app-draw.mjs:69
- skills/taste-skill/scripts/lib/app-draw.mjs:77
- skills/tchor-rectte-pr/scripts/scan_project.py:125
- skills/tchor-rectte-pr/scripts/scan_project.py:226
- src/lib/api-keys/api-keys.ts:15
- src/lib/billing/billing.ts:45
- src/lib/couriers/couriers.ts:23
- src/lib/couriers/first-access.ts:24
- src/lib/deliveries/errors.ts:29
- src/lib/deliveries/status.ts:10
- src/lib/team/team.ts:23
- src/lib/webhooks/webhooks.ts:46

### Code trop imbriqué — Attention ×9

Règle deep-nesting : Plusieurs niveaux de if et de boucles imbriqués rendent le chemin d'exécution difficile à suivre.

Comment corriger : Sortez tôt avec des clauses de garde (if … return) et extrayez les blocs internes en fonctions.

- skills/design-system/scripts/search-slides.py:118
- skills/taste-skill/scripts/lib/probe.mjs:5
- skills/taste-skill/scripts/lib/probe.mjs:469
- skills/taste-skill/scripts/lib/probe.mjs:560
- skills/taste-skill/scripts/lib/probe.mjs:682
- skills/tchor-rectte-pr/scripts/extract_brand.py:46
- skills/tchor-rectte-pr/scripts/lint_cahier.py:72
- skills/tchor-rectte-pr/scripts/scan_project.py:125
- src/lib/qr/qr-matrix.ts:98

### Lecture ou écriture bloquante — Attention ×8

Règle blocking-sync-io : Un appel de fichier synchrone bloque tout le serveur Node pendant sa durée : les autres requêtes attendent.

Comment corriger : Utilisez la version asynchrone (fs.promises avec await).

- skills/design-system/scripts/embed-tokens.cjs:90
- skills/design-system/scripts/embed-tokens.cjs:90
- skills/design-system/scripts/generate-tokens.cjs:184
- skills/design-system/scripts/generate-tokens.cjs:184
- skills/design-system/scripts/generate-tokens.cjs:198
- skills/design-system/scripts/generate-tokens.cjs:198
- skills/design-system/scripts/validate-tokens.cjs:130
- skills/design-system/scripts/validate-tokens.cjs:130

### Code jamais exécuté — Attention ×8

Règle unreachable-code : Ce code suit un return, un throw ou un break : il ne s'exécute jamais et trompe la personne qui lit.

Comment corriger : Supprimez-le.

- src/app/admin/(backoffice)/page.tsx:41
- src/app/admin/(backoffice)/platform-price-card.tsx:39
- src/app/espace/cles-api/api-keys-client.tsx:124
- src/app/espace/livreurs/access-code-box.tsx:23
- src/app/espace/livreurs/page.tsx:75
- src/app/espace/parametres/page.tsx:47
- src/app/espace/webhooks/webhooks-client.tsx:279
- src/app/livreur/connexion/courier-login-form.tsx:60

### Erreur ignorée — Attention ×5

Règle swallowed-error : Une erreur est attrapée sans être traitée ni journalisée (except: pass, if err != nil {} vide, unwrap_or_default). Quand ça casse, rien ne permet de comprendre pourquoi.

Comment corriger : Journalisez l'erreur ou faites-la remonter à l'appelant.

- skills/tchor-rectte-pr/scripts/extract_brand.py:75
- skills/tchor-rectte-pr/scripts/extract_brand.py:80
- skills/tchor-rectte-pr/scripts/scan_project.py:97
- skills/tchor-rectte-pr/scripts/scan_project.py:142
- skills/ui-ux-pro-max/scripts/validate_data.py:413

### Copie de l'accumulateur dans reduce — Attention ×3

Règle spread-in-reducer : {...acc} recopie tout l'accumulateur à chaque tour : le traitement devient très lent sur une grande liste.

Comment corriger : Modifiez l'accumulateur directement (acc[k] = v, push), ou utilisez une boucle.

- skills/taste-skill/assets/charts.js:31
- skills/taste-skill/assets/charts.js:277
- skills/taste-skill/scripts/lib/probe.mjs:608

### Promesse sans gestion d'erreur — Attention ×2

Règle unhandled-promise : Un .then() sans .catch() : si la promesse échoue, l'erreur n'est capturée nulle part et peut arrêter le processus Node.

Comment corriger : Ajoutez un .catch(), ou utilisez await dans un try/catch.

- skills/taste-skill/assets/charts.js:31
- skills/taste-skill/assets/charts.js:245

### alert(), confirm() ou prompt() — Attention ×2

Règle no_alert : Ces boîtes de dialogue bloquent la page et gênent l'utilisateur. Ce sont souvent des restes de débogage.

Comment corriger : Utilisez une fenêtre ou un message intégré à l'interface.

- src/app/espace/equipe/member-row.tsx:79
- src/app/livreur/courier-deliveries-client.tsx:254

### Message de commit hors convention — Attention ×1

Règle conventional-commit : Sans préfixe (feat:, fix:, docs:…), l'historique est difficile à parcourir et on ne peut pas générer de journal des modifications.

Comment corriger : Commencez vos messages par feat:, fix:, chore:, docs:, refactor: ou test:.

- Historique Git:1

### Nombre sans explication — Info ×137

Règle magic-number : Un nombre écrit tel quel dans une comparaison ne dit pas ce qu'il représente (un délai, une limite, un code).

Comment corriger : Mettez-le dans une constante au nom explicite.

- skills/taste-skill/assets/charts.js:153
- skills/taste-skill/assets/charts.js:494
- skills/taste-skill/assets/charts.js:544
- skills/taste-skill/assets/charts.js:577
- skills/taste-skill/scripts/assets.mjs:155
- skills/taste-skill/scripts/assets.mjs:194
- skills/taste-skill/scripts/assets.mjs:195
- skills/taste-skill/scripts/assets.mjs:196
- skills/taste-skill/scripts/assets.mjs:251
- skills/taste-skill/scripts/assets.mjs:259
- skills/taste-skill/scripts/assets.mjs:579
- skills/taste-skill/scripts/assets.mjs:602
- skills/taste-skill/scripts/assets.mjs:778
- skills/taste-skill/scripts/assets.mjs:794
- skills/taste-skill/scripts/inspect.mjs:64
- skills/taste-skill/scripts/inspect.mjs:120
- skills/taste-skill/scripts/inspect.mjs:154
- skills/taste-skill/scripts/inspect.mjs:169
- skills/taste-skill/scripts/inspect.mjs:188
- skills/taste-skill/scripts/inspect.mjs:189
- skills/taste-skill/scripts/inspect.mjs:191
- skills/taste-skill/scripts/inspect.mjs:199
- skills/taste-skill/scripts/inspect.mjs:224
- skills/taste-skill/scripts/inspect.mjs:226
- skills/taste-skill/scripts/inspect.mjs:231
- skills/taste-skill/scripts/inspect.mjs:239
- skills/taste-skill/scripts/lib/probe.mjs:97
- skills/taste-skill/scripts/lib/probe.mjs:106
- skills/taste-skill/scripts/lib/probe.mjs:145
- skills/taste-skill/scripts/lib/probe.mjs:148
- … et 107 autres

### Export jamais utilisé — Info ×104

Règle unused-export : Cet élément est exporté mais aucun autre fichier ne l'importe : c'est probablement du code mort.

Comment corriger : Supprimez l'export, ou l'élément entier s'il ne sert plus.

- skills/llm-council/scripts/council_runner.mjs:23
- skills/taste-skill/scripts/lib/cdp.mjs:11
- skills/taste-skill/scripts/lib/cdp.mjs:157
- skills/taste-skill/scripts/lib/probe.mjs:895
- skills/taste-skill/scripts/lib/rules.mjs:8
- skills/taste-skill/scripts/lib/rules.mjs:243
- src/app/activer/[token]/page.tsx:9
- src/app/activer/[token]/page.tsx:23
- src/app/admin/(backoffice)/companies/[id]/page.tsx:25
- src/app/admin/(backoffice)/companies/[id]/page.tsx:35
- src/app/admin/(backoffice)/companies/new/page.tsx:10
- src/app/admin/(backoffice)/companies/new/page.tsx:12
- src/app/admin/(backoffice)/facturation/page.tsx:22
- src/app/admin/(backoffice)/layout.tsx:9
- src/app/admin/(backoffice)/page.tsx:19
- src/app/admin/(backoffice)/page.tsx:21
- src/app/admin/login/page.tsx:10
- src/app/api/health/route.ts:34
- src/app/api/mcp/route.ts:10
- src/app/api/mcp/route.ts:30
- src/app/api/openapi.json/route.ts:4
- src/app/api/realtime/smoke/route.ts:8
- src/app/api/reference/route.ts:8
- src/app/c/[token]/page.tsx:9
- src/app/c/[token]/page.tsx:13
- src/app/c/[token]/status/route.ts:5
- src/app/connexion/page.tsx:10
- src/app/espace/actions.ts:37
- src/app/espace/cles-api/page.tsx:9
- src/app/espace/cles-api/page.tsx:11
- … et 74 autres

### Conditions ternaires imbriquées — Info ×70

Règle nested-ternary : Plusieurs ? : enchaînés sont très difficiles à lire.

Comment corriger : Remplacez-les par un if/else ou une petite fonction.

- skills/taste-skill/assets/charts.js:48
- skills/taste-skill/assets/charts.js:52
- skills/taste-skill/assets/charts.js:124
- skills/taste-skill/assets/charts.js:124
- skills/taste-skill/assets/charts.js:136
- skills/taste-skill/assets/charts.js:143
- skills/taste-skill/assets/charts.js:342
- skills/taste-skill/assets/charts.js:539
- skills/taste-skill/assets/charts.js:539
- skills/taste-skill/assets/charts.js:578
- skills/taste-skill/assets/scenes/stage.js:72
- skills/taste-skill/assets/scenes/stage.js:100
- skills/taste-skill/assets/scenes/stage.js:101
- skills/taste-skill/scripts/assets.mjs:156
- skills/taste-skill/scripts/assets.mjs:156
- skills/taste-skill/scripts/assets.mjs:346
- skills/taste-skill/scripts/assets.mjs:494
- skills/taste-skill/scripts/assets.mjs:602
- skills/taste-skill/scripts/assets.mjs:602
- skills/taste-skill/scripts/assets.mjs:602
- skills/taste-skill/scripts/assets.mjs:602
- skills/taste-skill/scripts/assets.mjs:602
- skills/taste-skill/scripts/assets.mjs:850
- skills/taste-skill/scripts/draw.mjs:276
- skills/taste-skill/scripts/draw.mjs:300
- skills/taste-skill/scripts/draw.mjs:531
- skills/taste-skill/scripts/inspect.mjs:39
- skills/taste-skill/scripts/inspect.mjs:64
- skills/taste-skill/scripts/inspect.mjs:188
- skills/taste-skill/scripts/inspect.mjs:189
- … et 40 autres

### Fichier jamais importé — Info ×69

Règle orphan-module : Aucun autre fichier n'importe ce module : il n'est probablement plus utilisé.

Comment corriger : Vérifiez qu'il ne sert plus, puis supprimez-le.

- skills/llm-council/scripts/council_runner.mjs:23
- src/app/activer/[token]/page.tsx:9
- src/app/admin/(backoffice)/companies/[id]/page.tsx:25
- src/app/admin/(backoffice)/companies/new/page.tsx:10
- src/app/admin/(backoffice)/facturation/page.tsx:22
- src/app/admin/(backoffice)/layout.tsx:9
- src/app/admin/(backoffice)/page.tsx:19
- src/app/admin/login/page.tsx:10
- src/app/api/health/route.ts:34
- src/app/api/mcp/route.ts:10
- src/app/api/openapi.json/route.ts:4
- src/app/api/realtime/smoke/route.ts:8
- src/app/api/reference/route.ts:8
- src/app/c/[token]/page.tsx:9
- src/app/c/[token]/status/route.ts:5
- src/app/connexion/page.tsx:10
- src/app/espace/cles-api/page.tsx:9
- src/app/espace/documentation/page.tsx:16
- src/app/espace/encaissements/page.tsx:14
- src/app/espace/equipe/page.tsx:12
- src/app/espace/facturation/page.tsx:22
- src/app/espace/layout.tsx:15
- src/app/espace/litiges/page.tsx:8
- src/app/espace/livraisons/[id]/bordereau.pdf/route.ts:5
- src/app/espace/livraisons/[id]/page.tsx:23
- src/app/espace/livraisons/[id]/preuve.pdf/route.ts:5
- src/app/espace/livraisons/page.tsx:26
- src/app/espace/livreurs/page.tsx:21
- src/app/espace/page.tsx:22
- src/app/espace/parametres/page.tsx:7
- … et 39 autres

### Couches mélangées — Info ×26

Règle mvc : Accès aux données ou affichage se trouvent dans la logique applicative : chaque changement touche plusieurs couches à la fois.

Comment corriger : Isolez l'accès aux données (modèle) et l'affichage (vue) hors du contrôleur.

- scripts/verify-db.ts:33
- scripts/verify-db.ts:38
- scripts/verify-db.ts:42
- scripts/verify-db.ts:51
- scripts/verify-db.ts:57
- scripts/verify-db.ts:58
- skills/taste-skill/assets/charts.js:103
- skills/taste-skill/assets/charts.js:302
- skills/taste-skill/assets/charts.js:377
- skills/taste-skill/assets/charts.js:384
- skills/taste-skill/assets/charts.js:390
- skills/taste-skill/assets/charts.js:414
- skills/taste-skill/assets/charts.js:421
- skills/taste-skill/assets/charts.js:427
- skills/taste-skill/assets/charts.js:428
- skills/taste-skill/assets/charts.js:429
- skills/taste-skill/assets/charts.js:438
- skills/taste-skill/assets/charts.js:443
- skills/taste-skill/assets/scenes/stage.js:106
- skills/taste-skill/scripts/inspect.mjs:110
- skills/taste-skill/scripts/scenes.mjs:57
- skills/taste-skill/scripts/scenes.mjs:73
- src/app/espace/retours/returns-client.tsx:475
- src/app/espace/retours/returns-client.tsx:484
- src/app/espace/retours/returns-client.tsx:493
- src/app/espace/retours/returns-client.tsx:527

### Ré-export en bloc (export *) — Info ×17

Règle barrel-wildcard-reexport : export * cache ce qui est réellement public et alourdit le chargement.

Comment corriger : Ré-exportez nommément ce qui doit être public.

- src/db/schema/index.ts:1
- src/db/schema/index.ts:2
- src/db/schema/index.ts:3
- src/db/schema/index.ts:4
- src/db/schema/index.ts:5
- src/db/schema/index.ts:6
- src/db/schema/index.ts:7
- src/lib/mvp1/index.ts:1
- src/lib/mvp1/index.ts:2
- src/lib/mvp1/index.ts:3
- src/lib/mvp1/index.ts:4
- src/lib/mvp1/index.ts:5
- src/lib/security/index.ts:1
- src/lib/security/index.ts:2
- src/lib/security/index.ts:3
- src/lib/security/index.ts:4
- src/lib/security/index.ts:5

### Dépendance pas à jour — Info ×7

Règle outdated-dependency : Une version plus récente du paquet existe. Les vieilles versions accumulent les bugs connus et rendent les futures mises à jour plus difficiles.

Comment corriger : Mettez à jour vers la version indiquée et relancez vos tests.

- package.json
- package.json
- package.json
- package.json
- package.json
- package.json
- package.json

### !important dans le CSS — Info ×6

Règle css-important-overuse : !important force un style et oblige le suivant à en rajouter un : la feuille de style devient impossible à maîtriser.

Comment corriger : Augmentez plutôt la précision du sélecteur, ou réorganisez les règles.

- skills/taste-skill/assets/app.css:197
- skills/taste-skill/assets/app.css:213
- src/app/globals.css:142
- src/app/globals.css:143
- src/app/globals.css:144
- src/app/globals.css:145

### Accès en cascade à d'autres objets — Info ×1

Règle feature-envy : Une chaîne comme a.b.c.d.e montre que ce code dépend de la structure interne d'autres objets.

Comment corriger : Déplacez cette logique dans l'objet qui possède les données, ou ajoutez-lui une méthode dédiée.

- skills/taste-skill/scripts/inspect.mjs:39

### else inutile après un return — Info ×1

Règle else-after-return : Le if se termine déjà par un return : le else ajoute un niveau d'indentation pour rien.

Comment corriger : Supprimez le else et désindentez son contenu.

- src/app/espace/livraisons/actions.ts:92

### Titre de commit trop long — Info ×1

Règle commit-too-long : Au-delà de 72 caractères, le titre est coupé dans la plupart des outils.

Comment corriger : Résumez en une ligne courte et mettez le détail dans le corps du message.

- Historique Git:1

### Entrée utilisateur dans une commande système — À revoir ×1

Règle taint-command-injection : Une valeur reçue de l'extérieur arrive dans exec, spawn ou os.system. Un attaquant peut faire exécuter n'importe quelle commande sur le serveur.

Comment corriger : Évitez le shell : appelez le programme avec une liste d'arguments, et validez l'entrée contre une liste de valeurs permises.

Règle peu fiable sur le corpus de mesure : à vérifier, hors note.

- skills/design-system/scripts/slide-token-validator.py:30

### Adresse en HTTP non chiffré — À revoir ×2

Règle insecure_transport : Les échanges en http:// circulent en clair : toute personne sur le réseau peut les lire ou les modifier.

Comment corriger : Utilisez https://.

Règle peu fiable sur le corpus de mesure : à vérifier, hors note.

- skills/taste-skill/scripts/inspect.mjs:53
- skills/taste-skill/scripts/scenes.mjs:37

## Dépendances vulnérables

- minimatch 10.2.6 — CVE-2026-118764 (Attention) : minimatch has potential denial of service via globparts amplification — corrigé en 11.0.1
- esbuild 0.18.20 — GHSA-67mh-4wv8-2f99 (Attention) : esbuild enables any website to send any requests to the development server and read the response — corrigé en 0.25.0
