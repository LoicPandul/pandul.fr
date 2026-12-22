# Audit UI, UX et design de la V3 (12 novembre 2026)

Passe complète menée avec le skill design-ui. Captures pilotées (entrées figées à l'état final, états cliqués pour de vrai) de `/`, `/en/` et `/404.html`, à 1440 × 900 et 390 × 844, plus un contrôle à 768 × 1024. Mesures automatiques : débordement horizontal, erreurs de console, cibles tactiles.

## Cadrage

- **Design system** : écrit, `design/direction.md` (palette crème, encre, orange brûlé choisie par Loïc le 8 novembre 2026 ; Mona Sans et Literata ; jetons de `_includes/site.css`). Il garde la main : aucune couleur, police ni espacement nouveau, seulement ses jetons.
- **Pile** : Jekyll (GitHub Pages), HTML, CSS et JavaScript sans framework. shadcn/ui sert de référence de structure, sans dépendance.
- **Genre** : retouche d'un site vitrine déjà construit, avec design system.
- **Mode** : Persuader (le visiteur doit être convaincu de confier ses contenus).
- **Parcours** : lecture du design system, audit avant (étape 5), corrections au plus bas niveau (jeton, puis composant, puis écran), audit après. `design-taste-frontend` reste hors parcours : ses tirages contrediraient le design system.

Plages de contenu : titres de 16 à 95 caractères (« Reproducible builds: how to prove your Bitcoin Core or Liana binary matches the code? »), titres anglais dans la page française, 434 contenus, 0 résultat de recherche, termes du dictionnaire de 3 à 30 caractères en capitales (données synchronisées, jamais éditées).

Ne bouge pas : identité, textes, ordre des sections, comportements, décisions de Loïc listées plus bas.

## Trois tests

- **Échange** : réussi. Le visage écrit avec ses 434 titres, les dix marques réelles et le dictionnaire n'appartiennent qu'à lui.
- **Squelette** : réussi. Nom, titres affiche, champs noirs et cartes portent la hiérarchie sans les mots.
- **Suppression** : réussi. Chaque image porte un fait (portrait des titres, captures réelles de Second et de Gerfaut, couvertures des formations, lettre du terme affiché).

## Mesures avant

| Page | 1440 | 390 |
|---|---|---|
| `/` | 10 722 px de haut, aucun débordement, 0 erreur | 11 851 px, aucun débordement, 0 erreur |
| `/en/` | 10 600 px, aucun débordement, 0 erreur | 11 583 px, aucun débordement, 0 erreur |
| `/404.html` | 900 px, aucun débordement | 1 031 px, aucun débordement |

768 px : aucun débordement. Cibles tactiles sous 44 px au téléphone : seuls des liens dans une phrase (exemptés par WCAG 2.5.8) et l'interrupteur de langue, dont la zone de toucher est agrandie par `::after`.

## AUDIT DESIGN

Bilan : le site tient ses dix rounds de revue ; il reste un composant cassé (une variante de bouton jamais écrite), une grille qui laisse une carte orpheline à la tablette, deux boutons pleins qui se disputent la place dans le dictionnaire et un budget typographique dépassé dans « À la une ».

### PHASE 1 — Critique

- **Accueil, index des contenus (1440 et 390)** : « Afficher 24 de plus » et « Tout afficher » portent la classe `btn-outline`, qui n'existe pas dans `site.css` : ils sortent en bouton plein crème sur le champ noir, au même poids que l'appel principal → écrire la variante contour (fond transparent, bordure `--border-strong`, texte `--fg`, survol orange) → une commande secondaire doit avoir l'air secondaire, et le composant doit avoir ses deux variantes comme dans `direction.md`.
- **Accueil, « À la une » (600 à 959 px)** : la grille à deux colonnes met la carte Cryptoast seule sur sa ligne, moitié droite vide → la quatrième carte prend toute la ligne entre 600 et 959 px → trou visible à la tablette.
- **Projets, dictionnaire (1440 et 390)** : « Une autre définition » (dans la carte) et « Ouvrir le dictionnaire » (dessous) sont deux boutons pleins à 28 px l'un de l'autre → « Une autre définition » passe en variante contour, « Ouvrir le dictionnaire » reste l'action principale → deux actions principales empilées, l'œil ne sait pas laquelle compte.

### PHASE 2 — Raffinement

- **« À la une » (1440)** : trois tailles de titre dans quatre cartes (26 px, 18 px, 24 px) → une seule taille pour les trois cartes secondaires (1,125 rem), la formation garde le pas Titre → budget de trois tailles par vue (`craft.md`).
- **« À la une » (390)** : la première carte garde le pas Titre (26 px) dans un carrousel de cartes de 280 px : le titre passe sur quatre lignes alors que les voisines sont à 19 px → au téléphone, même taille pour toutes les cartes ; le grand titre seulement à partir de 600 px.
- **Index, ligne d'état (390 et 1440)** : « 0 contenus pour « zzzzqx » » → « 0 contenu » (en français, le singulier vaut jusqu'à 1).

### PHASE 3 — Finition

- **Recherche de l'index (390)** : une fois un mot tapé, rien ne permet de l'effacer au doigt (la croix native est masquée, Échap n'existe qu'au clavier) → un bouton « Effacer » de 44 px dans le champ, à la place de la touche « / », visible seulement quand le champ est rempli.
- **Barre de défilement** : dessinée par le navigateur en gris neutre → `scrollbar-color` depuis la palette (`--bar-dark` sur `--paper`).
- **Titres h3 (`.title`)** : sans `text-wrap: balance`, alors que les titres affiche et l'accroche l'ont → l'ajouter.

### TOKENS À AJOUTER OU CHANGER

- Aucun. Toutes les corrections lisent les jetons existants (`--fg`, `--bg`, `--border-strong`, `--mark`, `--ink`, `--bar-dark`, `--paper`).

### NOTES D'IMPLÉMENTATION

- `_includes/site.css`, `.btn-outline` : non défini → `background: transparent; color: var(--fg); box-shadow: inset 0 0 0 1px var(--border-strong)` ; survol : fond `--mark`, texte `--ink`, filet `--mark`.
- `_includes/accueil.html`, bouton `data-dict-next` : `btn` → `btn btn-outline`.
- `_includes/site.css`, `.wb-4` entre 600 et 959 px : `grid-column: auto` → `1 / -1`.
- `_includes/site.css`, `.wb-2 .wb-title, .wb-3 .wb-title` (≥ 960 px) : ajouter `.wb-4 .wb-title` (1,125 rem, interligne 1,28).
- `_includes/site.css`, `.wb-1 .wb-title` : `var(--s-title)` partout → seulement à partir de 600 px.
- `assets/js/site.js`, `T.count` (français) : `n === 1` → `n <= 1`.
- `_includes/accueil.html` et `assets/js/site.js`, champ de recherche : bouton `.field-clear` (`hidden` tant que le champ est vide), qui vide le champ, relance la liste et rend le focus au champ.
- `_includes/site.css`, `html` : `scrollbar-color: var(--bar-dark) var(--paper)` ; `.title` : `text-wrap: balance`.

## Laissés tels quels (décisions de Loïc ou choix de la direction)

- Vide à droite sous « Développement » sur ordinateur (le panneau collé a besoin de cette hauteur pour se dessiner) : gardé par Loïc le 31 octobre 2026.
- Au téléphone, le texte de l'accueil sous le portrait et « Me contacter » seulement dans la barre : rounds 6 à 10.
- Termes du dictionnaire en capitales : ce sont les données du dictionnaire, synchronisées et jamais éditées ici.
- Titres affiche encore rayés tant qu'ils n'ont pas atteint la moitié de l'écran : c'est le mouvement réversible calé sur le défilement (section 10 de `direction.md`).
- Ligne d'état « 434 contenus » sans filtre : elle répète le total, mais elle situe la liste paginée (12 lignes sur 434) ; gardée.

## Audit après (commit 2d0d211)

Mêmes captures pilotées, mêmes largeurs.

| Page | 1440 | 390 |
|---|---|---|
| `/` | 10 734 px, aucun débordement, 0 erreur | 11 851 px, aucun débordement, 0 erreur |
| `/en/` | 10 612 px, aucun débordement, 0 erreur | 11 610 px, aucun débordement, 0 erreur |
| `/404.html` | 900 px, aucun débordement | 1 031 px, aucun débordement |

768 px : aucun débordement. Les 12 à 27 px de hauteur en plus viennent de la ligne des étiquettes de « À la une ».

Constats, un par un :

- Variante contour : écrite ; « Afficher N de plus », « Tout afficher » et « Une autre définition » sont en contour, passent à l'orange au survol, gardent leur taille. Corrigé.
- Carte orpheline à 768 px : la quatrième carte prend la ligne. Corrigé.
- Deux boutons pleins dans le dictionnaire : une seule action pleine (« Ouvrir le dictionnaire »). Corrigé.
- Tailles de titre de « À la une » : deux tailles (formation au pas Titre, 20 px pour les trois autres sur ordinateur ; une seule au téléphone). La flèche a quitté le coin bas droit pour la ligne des étiquettes : les titres gardent toute la largeur de la carte. Corrigé. Il reste un vide dans la carte Cryptoast sur ordinateur (titre court dans une carte de deux colonnes) : les titres sont alignés en bas de toutes les cartes, le vide est gardé.
- « 0 contenu » : corrigé.
- Effacer la recherche : bouton de 44 px, visible seulement champ rempli, qui rend le focus au champ ; Échap, « Tout afficher » et le retour arrière le tiennent à jour. Corrigé.
- Barre de défilement teintée et sous-titres équilibrés : faits (la barre ne se voit pas dans les captures sans affichage).

## Vides sur ordinateur (12 novembre 2026, sur demande de Loïc)

- **Sous « Développement »** : le dernier métier gardait une hauteur minimale de tout l'écran (`100svh − barre − 110 px`) pour que le panneau collé reste en place ; à 1440 × 900, 474 px séparaient la fin de son texte du titre « Projets ». Plafonnée à 32rem : 260 px (dont l'écart de section, 128 px). Le panneau passe toujours au développement à mi-écran et finit d'écrire sa page (`cargo test`, « 12 passed ») avant d'être poussé par « Projets ». Téléphone et tablette inchangés (règle à partir de 960 px seulement). Commit aa82926 pour les cartes, 2dc770b pour ce vide.
- **Carte Cryptoast de « À la une »** : l'interview n'a pas d'image locale (la CSP n'admet que le domaine), donc pas d'image à agrandir. Les trois cartes secondaires s'empilent à droite de la formation, en trois cartes de même largeur, au lieu de deux petites et une large et basse. Vide entre étiquettes et titre : 145 → 44 px à 1440, 196 → 83 px à 1920, 79 → 26 px à 1280. La tablette garde sa grille (formation, deux cartes, une carte pleine ligne).
- Contrôle : 1440, 768 et 390 sans débordement, 0 erreur de console.

Revue par un sous-agent neuf (Sonnet), sur les captures avant et après : aucune régression, aucun débordement horizontal, corrections visibles. La revue neuve de `audit.md` (verdict ship, fix ou rebuild) ne s'applique pas : c'est une retouche, pas un écran neuf ni une refonte.

## Vides au téléphone et à la tablette (27 novembre 2026)

- **Carte Cryptoast au téléphone** : dans le carrousel, les trois cartes sans image prenaient la hauteur de la formation et de sa couverture ; à 390 px, 147 px séparaient les étiquettes du titre de Cryptoast (175 px pour Second, 121 px pour Wizardsardine). La formation sort du carrousel et prend toute la largeur, comme à la tablette ; les trois autres cartes défilent dessous dans leur propre liste, à la hauteur du plus long titre. Vide de Cryptoast : 147 → 42 px à 390, 111 → 42 px à 360 ; Second garde 69 px (95 px en anglais), son titre étant le plus court. La page gagne 195 px au téléphone.
- **Tablette (768 px)** : les trois cartes s'empilent sous la formation, comme sur ordinateur, au lieu de deux demi-cartes et une carte pleine ligne : la carte Second passe de 98 à 16 px de vide.
- Ordinateur inchangé au pixel (44 px pour les trois cartes à 1440). Contrôle : 1920, 1440, 1280, 768, 390 et 360 sans débordement, 0 erreur de console.

## Audit complet et corrections (28 novembre 2026)

Passe sur tout le site, parti du commit `bf84e35` : `/`, `/en/` et `/404.html` à 390, 768, 1280, 1440 et 1920 px, plus douze largeurs de 320 à 2560 px pour le débordement. Site construit et piloté pour de vrai : défilement réel, survols, focus, menu, carrousels, onglets et panneau collés des métiers, recherche et filtres de l'index, bascule de langue, copie de l'adresse et de la clé, clavier seul, `prefers-reduced-motion`, sans JavaScript, module absent, sans WebGL. Les captures (120 de sections, 93 d'états) ont été relues une à une.

### Mesures avant

- Les 15 couples page et largeur : HTTP 200, aucun défilement horizontal, 0 erreur de console, 0 échec de contraste du texte. axe-core : 0 violation à 1440 et à 390 px, en français et en anglais. JSON-LD : 0 erreur.
- 320 px : `/` et `/en/` défilent de côté (333 px de contenu).
- Cibles sous 44 px hors phrase : le lien d'évitement (39 px).

### Constats corrigés

| Constat | Page | Largeur | Genre | Sort |
|---|---|---|---|---|
| Un lien d'ancre (lien d'évitement, barre, menu, onglets des métiers) fait défiler la page sans déplacer le focus : la tabulation suivante repart du lien quitté. Fermé par un de ses liens, le menu rend le focus au bouton « Menu ». | `/`, `/en/` | toutes | défaut (WCAG 2.4.1, 2.4.3) | corrigé, `2f99c4d` : le focus suit le saut ; « Fermer » et Échap rendent toujours le focus au bouton |
| Lien d'évitement de 39 px de haut ; noir à anneau noir, il n'a plus d'anneau lisible posé sur une section noire (page descendue au clavier, puis Tab). | toutes | toutes | défaut (WCAG 2.4.7) | corrigé, `2f99c4d` : 44 px, liseré crème au focus |
| Le focus clavier peut tenir sur un contrôle dont le bloc n'est pas encore apparu (opacité 0, jusqu'à 1,1 s). | `/`, `/en/` | toutes | défaut (WCAG 2.4.7) | corrigé, `0b709d6` : un bloc qui contient le focus se montre |
| Ligne de l'index au focus : l'anneau, tracé dans la ligne, mord sur la première lettre du titre. | `/`, `/en/` | toutes | défaut | corrigé, `0b709d6` : le titre et la flèche s'écartent de 12 px, comme au survol |
| Sous `prefers-reduced-motion`, glissent encore la barre qui se cache, son trait, les onglets collés, le fond orange des cartes et des lignes de l'index, le décalage du titre survolé, les flèches et le lien d'évitement. | `/`, `/en/` | toutes | défaut (WCAG 2.3.3) | corrigé, `b2d18ab` : changement d'état sans trajet |
| Si `site.js` ne se charge pas, la classe `js` reste posée et les blocs qui attendent leur entrée restent invisibles (108 textes à 1440 px, 94 à 390 px). | toutes | toutes | défaut | corrigé, `a4fe060` : la classe tombe si le module échoue, la page s'affiche comme sans JavaScript |
| L'adresse du contact dépasse l'écran : la page défile de côté. | `/`, `/en/` | 320 px (petit téléphone, zoom à 400 %) | défaut (WCAG 1.4.10) | corrigé, `b355da1` : sous 362 px, l'adresse suit la largeur |
| Menu plein écran, téléphone en paysage : deux liens et demi visibles, 744 px de contenu pour 390, sans signe de défilement. | toutes | 844 × 390 px | défaut | corrigé, `b355da1` : la taille des liens se borne à 12 % de la hauteur ; portrait inchangé |
| Champ de recherche et liste des plateformes à 15 px : Safari sur iPhone zoome la page au focus sous 16 px. | `/`, `/en/` | écrans tactiles | défaut | corrigé, `b355da1` : 16 px au doigt, 15 px à la souris |
| Deux logos larges voisins séparés par la seule gouttière : 16 px (19 px à 1200 px). | `/`, `/en/` | 600 à 1040 px, 1200 px | amélioration | corrigé, `5eafbd5` : 32 px au moins ; les logos les plus larges perdent 3 à 9 % à ces largeurs |
| Pied de page : les liens sont 6 px plus bas que le texte de la clé. | toutes | 960 px et plus | amélioration | corrigé, `9b220e6` : les liens prennent la hauteur du bloc de la clé (57 px), 0,5 px d'écart entre les deux textes |
| La capture de Bark Pay, celle de Gerfaut et le portrait du contact se chargent à l'ouverture de la page. | `/`, `/en/` | toutes | optimisation | corrigé, `aeb87a9` : chargement à l'approche, environ 90 Ko de moins au premier écran à 390 px |
| « À la une » : la troisième carte du carrousel n'apparaît qu'une fois glissée dans l'écran. | `/`, `/en/` | moins de 600 px | amélioration | corrigé, `464ce71` : les cartes d'une rangée qui défile de côté entrent ensemble |
| Panneau « Rédaction » : posé sur une étape numérotée, le cadre de la règle de lecture chevauche la pastille de 1,4 à 2,2 px. | `/`, `/en/` | toutes | défaut | corrigé, `723c11b` : 2 à 3 px d'écart ; corps, lignes et hauteur de la page dessinée inchangés aux cinq largeurs |

### À décider par Loïc

- **« EI » lu « El »** (pied de page, toutes pages et largeurs) : dans « © 2021-2026 EI Loïc Morel, Pandul », le I majuscule et le l minuscule de Mona Sans ont le même dessin ; les cinq relectures ont lu « El Loïc Morel ». Proposé : « Loïc Morel EI, Pandul ». Tranché par Loïc le 28 novembre et corrigé, `0333aff`, dans les deux langues.
- **Apostrophes droites** (tout le site) : « d'API », « l'ère », « J'écris ». Proposé : l'apostrophe typographique dans `_data/i18n/*.yml`, `_data/clients.yml` et les gabarits. Écarté le 28 novembre : les apostrophes droites sont gardées, ce sont celles de tous les textes du site.
- **Libellé de How to Bitcoin** (`/`, section des clients) : « Interview sur la confidentialité avec Bitcoin » se lit aussi « une interview avec Bitcoin ». Corrigé le 28 novembre, `f458d25` : « Interview sur la confidentialité sur Bitcoin ». L'anglais, « Interview on Bitcoin privacy », n'a pas ce défaut.

### Écartés

- « noeud » sans ligature dans deux titres de l'index : ce sont les titres d'origine des articles.
- Virgule manquante dans la définition de « champion » : donnée du dictionnaire, synchronisée et jamais éditée ici.
- Retour à la ligne avant « CC BY-NC-SA 4.0 », portrait et lettre du dictionnaire jusqu'au bord, capture de Bark Pay rognée, accroche étroite de la 404, titre des clients en escalier : décisions des rounds de revue et de la direction.
- Titres affiche rayés de bandes dans certaines captures : animation calée sur le défilement, saisie en cours de route.
- Survols différents entre l'index (ligne orange, titre décalé), les formations (titre surligné), les liens (trait épaissi) et la clé (bordure) : familles d'états voulues par la direction.
- Anneau de focus à 3 px du texte sur les liens du contact : c'est le décalage du design system.
- Anneau du bouton « Menu » coupé en haut par le bord de l'écran : visible sur trois côtés ; le rentrer demanderait de changer le calage du bouton sur la marge, réglé au round 3.
- « Adresse copiée. » encore affiché pendant la copie de la clé : deux messages de 2,4 s pour deux gestes, enchaînés plus vite par le script que par une main.
- Bouton « Copier » de la clé (82 × 31 px) : la cible est le bloc entier de la clé (57 px de haut).
- Cadre de la règle de lecture tangent au trait orange de la note du panneau « Documentation » : 1 à 2 px d'écart mesurés, pas de chevauchement ; décaler le texte risque d'ajouter une ligne à une page déjà pleine.
- Écarts signalés par la sonde d'alignement dans les grilles de logos et la colonne des types de l'index : colonnes voulues (logos à surface égale, types alignés sur leur drapeau).

### Mesures après

- Les 15 couples page et largeur : HTTP 200, aucun défilement horizontal, 0 erreur de console, 0 échec de contraste du texte. Les douze largeurs de 320 à 2560 px, en français et en anglais : aucun défilement horizontal.
- Clavier : 63 arrêts à 390 px, 70 à 1440 px, aucun sur un contrôle invisible ou couvert. axe-core : 0 violation, en français et en anglais.
- Mouvement réduit : plus aucune transition de déplacement ni animation (17 familles avant). Module absent : 0 texte invisible. Sans JavaScript, sans WebGL : 0 erreur.
- Premier écran à 390 px : 18 requêtes et 699 Ko non compressés, contre 21 requêtes et 786 Ko.
- Lighthouse sur un serveur compressé, profil téléphone : performance 90 avant, 90 à 92 après (plus grand élément affiché en 2,3 s contre 2,6 s) ; accessibilité, bonnes pratiques et SEO à 100. Profil ordinateur : 100 aux quatre notes, avant comme après.
- Sonde d'alignement du pied de page à 1440 px : un écart (5,8 px) avant, aucun après. Les écarts restants sont ceux des colonnes voulues, listés plus haut.
- JSON-LD : 0 erreur sur 1 461 fichiers ; le hook `pre-push` passe.

## Passe téléphone et ordinateur (22 décembre 2026)

Passe sur tout le site, parti du commit `77f0c8e` après fusion de `main` : `/`, `/en/` et `/404.html`, à 320, 360, 390, 768, 1024, 1440 et 1920 px, plus 40 formats pour la section Contact (960 à 2560 px de large, français et anglais) et 13 pour le premier écran. Site construit et piloté : défilement, survols, doigt, menu, recherche, dictionnaire, bascule de langue, clavier, mouvement réduit, sans JavaScript, sans WebGL. Six tours de relecture indépendante sur captures et sur le site ouvert (notes dans `revue.md`).

### Constats corrigés

| Constat | Page | Largeur | Sort |
|---|---|---|---|
| « Me contacter » n'ouvre que le logiciel de messagerie : sans logiciel réglé, rien ne se passe. | `/`, `/en/` | toutes | `71fc85f`, `f0c67e6` : la page va aussi à la section Contact ; l'adresse entière et « Copier l'adresse » tiennent dans l'écran, à 18 formats de 320 × 568 à 1920 × 1080 |
| « Me contacter » tombe sous l'écran à 1366 × 650. | `/`, `/en/` | portables bas | `36101ea` : bouton entier, 38 px de marge au moins, à 13 formats de 1024 × 640 à 2560 × 1300 |
| Portrait du contact sombre et plat, regard illisible, haut de tête coupé net. | `/`, `/en/` | toutes | `e3dad65`, `36101ea`, `c4bcd98` : redessiné depuis la photo noir et blanc, trois dessins selon l'écran (95, 118 et 139 lignes) |
| Titre et adresse passent sur le portrait quand la fenêtre est haute ou très large. | `/`, `/en/` | 960 px et plus | `68e19d8`, `c4bcd98` : corps borné à 10,3 % de la largeur, titre toujours sur deux lignes ; 33 px au moins entre le texte et le portrait aux 40 formats |
| Crâne du portrait d'accueil coupé à plat ; « c » de « Loïc » rogné à droite. | `/`, `/en/` | toutes ; 390 et 768 px | `68e19d8` : haut de tête arrondi, 24 rangées ajoutées à `portrait-figure.webp` ; le masque du nom laisse passer la lettre |
| Passage du crème au noir sans lien avec le reste du dessin. | `/`, `/en/` | toutes | `6ebc869` : jointures en lignes qui s'épaississent |
| Cadres beiges autour des captures et des pages dessinées ; cartes grises de « À la une », carrousel qui cache deux contenus sur trois au téléphone. | `/`, `/en/` | toutes | `f0c67e6`, `e3dad65` : trame de lignes jusqu'au bord de l'écran, une grande couverture et trois lignes, plus de carrousel |
| Pavés de texte sans entrée dans « Ce que je fais ». | `/`, `/en/` | toutes | `9018362` : la première phrase de chaque métier passe au pas Accroche ; mots inchangés |
| Page 404 sans image. | `/404.html` | toutes | `6ebc869` : « 404 » en lignes, chaque chiffre réagit |
| La recherche ne rapproche ni « noeud » de « nœud », ni les accents, ni les apostrophes. | `/`, `/en/` | toutes | `6ebc869` : 8 contenus pour « noeud » au lieu de 6 ; mot cherché surligné |
| Rien ne dit que le portrait se lit à la loupe. | `/`, `/en/` | toutes | `6ebc869` : la loupe s'y promène seule une fois |
| « Une autre définition » change de place à chaque appui ; une définition peut revenir tout de suite ; des extraits coupés en pleine phrase. | `/`, `/en/` | 390 px surtout | `e3dad65`, `36101ea`, `c4bcd98` : 0,2 px d'écart entre deux appuis ; aucune définition ne revient avant que toutes soient passées ; les définitions entières (97) passent avant les extraits coupés (68) |
| Liens de paragraphe de 26 à 32 px au doigt, souvent d'une ligne à l'autre. | toutes | écrans tactiles | `68e19d8`, `c4bcd98` : 44 px, sans recouvrement ; plus aucune cible sous 44 px |
| Première coche et cadre de lecture collés dans la page « Installation » dessinée. | `/`, `/en/` | 960 px et plus | `c4bcd98` : environ 13 et 9 px d'écart à 1440 px. Écarté le 28 novembre par crainte d'une ligne en plus : vérifié à cinq largeurs et dans les deux langues, la note tient sur une ligne |
| Feuille de style servie avec ses commentaires ; portrait demandé tard. | toutes | toutes | `fd7cf51` : commentaires retirés à la construction, préchargement |
| Après « Copier l'adresse » sur une page servie sans https, le focus repart en haut. | toutes | aperçu local | `c4bcd98` : le focus revient au bouton |

### Écartés

- Apostrophes typographiques, phrase de l'accueil au-dessus du portrait au téléphone, vide sous « Développement », clé minisign, « Contact » à côté de « Me contacter », couvertures en couleurs : déjà tranchés.
- Anneau de focus rond sur le sélecteur de langue : il se confondait avec l'anneau de la langue active ; le cadre carré est celui de tout le site.
- Netteté du portrait animé dans les captures : le rendu logiciel dessine exprès à la densité 1.

### Proposés à Loïc

1. Un accès au contact au milieu de la page : « Me contacter » à la fin de « Ce que je fais ».
2. Dire « en français et en anglais » dans la phrase de l'accueil.
3. Placer « Ce que je fais » avant l'index des 434 contenus.
4. Remplacer « Je vibe code des logiciels Bitcoin open source » par un verbe neutre.
5. Sur `/en/`, mettre à la une des contenus en anglais : deux des quatre sont en français.

### Mesures

Réseau bridé à 1,6 Mbit/s, serveur compressé, médianes de trois tours, avant et après mesurés en même temps.

| | Téléphone avant | après | Ordinateur avant | après |
|---|---|---|---|---|
| Premier affichage et plus grand élément | 624 ms | 560 ms | 760 ms | 756 ms |
| Portrait animé | 2 225 ms | 1 803 ms | 2 644 ms | 2 167 ms |
| Décalage de mise en page (CLS) | 0,0066 | 0,0005 | 0,0148 | 0,0002 |
| Premier écran | 275 Ko | 274 Ko | 281 Ko | 280 Ko |
| Visite entière, chaque image chargée | 454 Ko | 424 Ko | 434 Ko | 434 Ko |

- Aucun défilement horizontal ni erreur de console de 320 à 1920 px, en français et en anglais.
- axe-core : 0 violation (`/`, `/en/`, 404, menu ouvert). Texte à 200 % : aucun débordement, aucun texte coupé. Anneau de focus : 14:1 au moins.
- Clavier : 61 arrêts à 390 px, 68 à 1440 px, 17 sur la 404, dans les deux sens ; tous finissent visibles.
- JSON-LD : 0 erreur sur 1 461 fichiers. Adresses, balises `meta`, liens canoniques et JSON-LD identiques à l'octet près à ceux de `77f0c8e` ; `.well-known` identique à `main`.

## Suite : quatre idées retenues, quatre réserves (23 décembre 2026)

Parti de `1414e4b`. Loïc retient les propositions 1, 2, 3 et 5 ci-dessus ; la 4 est écartée, « Je vibe code » est sa décision du 26 octobre. Vu à 360, 390, 768 et 1440 px, en français et en anglais.

| Demande ou réserve | Sort |
|---|---|
| « Me contacter » à la fin de « Ce que je fais ». | `26bd887` : bouton plein du site, 52 px, sur la colonne de texte. À 390 et 1440 px, il mène à l'adresse et à « Copier l'adresse », entières dans l'écran |
| « En français et en anglais » dans la phrase de l'accueil. | `26bd887` : trois lignes à 360 et 390 px, deux à partir de 768 px, aucun mot seul de 320 à 1920 px. « Me contacter » garde 43 px au moins sous lui sur ordinateur. Balises `meta` et JSON-LD inchangés |
| « Ce que je fais » avant les contenus. | `26bd887` : les contenus deviennent une section à part (`#contenus`), avec leur entrée de menu. Ordre du menu et ordre de la page identiques, six champs qui alternent, aucune ancre morte. Menu entier sans défilement jusqu'à 844 × 390 |
| Quatre contenus en anglais à la une de `/en/`. | `8214c4c` : cours « Setting up your first Bitcoin node », documentation de Second, article « Coldcard: the technical autopsy of an entropy failure », tutoriel « Sparrow Wallet ». Les quatre répondent 200, en anglais. Les six cours de `/en/` mènent aussi à leur version anglaise |
| Au téléphone, une loupe apparaît sur le portrait à l'arrivée. | `26bd887` : confirmé, environ 2 s après l'arrivée. Elle ne passe seule qu'à partir de 960 px, avec une souris |
| Les grands titres se dessinent en lignes avant d'être lisibles. | `26bd887` : confirmé. À 4 000 px/s, les titres de troisième niveau et « 434 » entraient à une opacité de 0, le titre des clients coupé par les bords. Tous entrent maintenant à une opacité de 1, mots entiers, lignes pleines à 74 % au moins |
| « …chaque bloc et chaque » coupé dans l'animation « Rédaction ». | `b0248ab` : la règle entoure une phrase entière. Relevé à quatre largeurs et dans les deux langues : 8 sur 8 |
| La page 404 sera-t-elle servie par l'hébergeur ? | Oui : pandul.fr est sur GitHub Pages derrière Cloudflare, et deux adresses inconnues, dont une en `/en/`, y répondent 404 avec `/404.html`. `d5fc19d` ajoute la page anglaise pour les adresses en `/en/` |

### Mesures

Médianes de trois tours, avant et après mesurés en même temps, sur une machine chargée : les écarts de temps sont dans le bruit.

| | Téléphone avant | après | Ordinateur avant | après |
|---|---|---|---|---|
| Premier affichage et plus grand élément | 768 ms | 700 ms | 660 ms | 640 ms |
| Portrait animé | 1 922 ms | 2 129 ms | 2 341 ms | 2 372 ms |
| Décalage de mise en page (CLS) | 0,0005 | 0,0006 | 0,0002 | 0,0003 |
| Premier écran | 274 Ko | 274 Ko | 280 Ko | 280 Ko |
| Visite entière, chaque image chargée | 424 Ko | 424 Ko | 434 Ko | 435 Ko |

- Aucun défilement horizontal ni erreur de console de 320 à 1920 px, en français et en anglais.
- axe-core : 0 violation (`/`, `/en/`, 404, menu ouvert). Aucune cible au doigt sous 44 px. Mouvement réduit : aucune animation en cours.
- Clavier : 62 arrêts à 390 px, 70 à 1440 px, 18 sur la 404 ; tous finissent visibles, en marche arrière aussi (62 et 64).
- JSON-LD : 0 erreur sur 1 461 fichiers. 96 adresses internes avec leurs ancres, aucune morte. `sitemap.xml`, `robots.txt`, `llms.txt` et `redirects.json` identiques à ceux de `1414e4b` ; `.well-known` identique à `main`.
- Non essayé : un vrai téléphone, Safari, le nombre d'images par seconde.
