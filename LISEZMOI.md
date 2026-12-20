# Lecture de notes — application installable (PWA)

Application d'entraînement à la lecture de notes (clés de sol et de fa, 9 niveaux).
Elle s'installe sur un téléphone comme une application et fonctionne hors ligne.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` | L'application |
| `theorie.js` | Le module de théorie (niveaux et questions) |
| `rythme.js` | Le module de lecture rythmique (niveaux, rythmes, dessin) |
| `melodies.js` | Le module des mélodies (airs, mélodies inventées, dessin) |
| `cours.js` | Les leçons de chaque niveau |
| `manifest.json` | Nom, icône et couleurs de l'application installée |
| `sw.js` | Service worker : cache pour le fonctionnement hors ligne |
| `fonts/` | Polices intégrées (Figtree, Noto Music) |
| `icons/` | Icônes de l'application |

## Parcours et jeu

- **Cinq parcours**, chacun avec ses niveaux :
  - **Noms** : on nomme la note lue sur la portée ;
  - **Clavier** : on touche la bonne touche d'un clavier d'une octave (les repères écrits disparaissent au fil des niveaux) ;
    à partir du niveau 7, le clavier passe à **deux octaves en mode paysage** : il faut jouer la note
    **à la bonne hauteur** (octave exacte), puis avec **dièses et bémols** (touches noires) ;
  - **Théorie** : questions à 4 choix (figures, durées, silences, équivalences, notes pointées, mesure, intervalles,
    altérations, armures, puis révision générale). En cas d'erreur, une explication s'affiche.
  - **Mélodies** : de courtes phrases de 2 mesures à jouer note par note sur le clavier (airs connus du domaine
    public et mélodies inventées), en clé de sol puis en clé de fa. Une mélodie est réussie avec au plus une erreur ;
    elle est rejouée en rythme à la fin. Les exercices comptent 4 mélodies (3 à réussir), le bilan 6.
  - **Rythme** : lecture rythmique sur une ligne. Une mesure de décompte, puis on tape chaque note sur un grand
    bouton (barre d'espace sur ordinateur), en gardant le doigt appuyé sur les notes longues. L'application mesure
    l'écart de chaque frappe : à ±75 ms c'est juste, à ±150 ms un peu décalé, au-delà c'est une erreur.
    Un décalage constant (son du téléphone, casque Bluetooth) est appris et compensé.
    Niveaux : noires et blanches, silences, croches, notes pointées, 3/4, sans métronome, plus vite.
    L'exercice 3 s'appelle « Précision » et le bilan se juge sur l'écart moyen (★ à 100 ms, ★★ à 75 ms, ★★★ à 50 ms).
- **Leçons** : chaque niveau a sa leçon courte (explication, illustration, astuce). Elle s'ouvre automatiquement
  la première fois qu'on entre dans le niveau ; le lien **Revoir la leçon**, sous le titre du niveau, la rouvre.
- **Points** : 10 par bonne réponse, multipliés par le **combo** (×2 dès 5 bonnes réponses d'affilée, ×3 dès 10, ×4 dès 20),
  plus 5 pour une réponse rapide.
- **Étapes d'un niveau** : 3 exercices courts de 8 questions (Découverte, Entraînement, Rapidité),
  chacun réussi à 6 bonnes réponses (l'exercice Rapidité demande aussi un temps médian sous la limite),
  puis un **bilan** de 12 questions sans repère. Une barre de progression suit chaque série, et un écran
  de résultat s'affiche à la fin. Les étapes réussies peuvent être refaites à tout moment.
- **Étoiles** au bilan : ★ = 10 justes sur 12 et temps médian sous la limite (le niveau suivant s'ouvre) ;
  ★★ = 11 justes et rapide ; ★★★ = 12 justes et très rapide. Chaque nouvelle étoile rapporte 100 points.
- **Révisions (courbe de l'oubli)** : chaque note ou question a une durée de mémoire estimée.
  Une bonne réponse donnée après un délai l'allonge (×2,5 environ), une erreur la raccourcit.
  Quand la mémoire estimée passe sous 90 %, le niveau validé affiche « à revoir », un point rouge
  apparaît sur l'onglet, et une révision courte (6 à 10 questions) est proposée.
- **Défi du jour** : 10 questions de tous les parcours (dont une mélodie), les mêmes toute la journée,
  avec en priorité les notions à revoir. Le premier essai du jour rapporte un bonus (100 points, +10 par jour
  d'affilée, jusqu'à +100) et prolonge la série 🔥 ; un jour sans défi remet la série à zéro.
- **Badges** (bouton 🏆 en haut, onglet « Mes badges ») : 23 badges (premiers pas, niveaux validés, étoiles,
  parcours terminés, combos, arcade, révisions, séries de défis, points). Un message s'affiche quand on en gagne un ;
  les badges pas encore obtenus montrent leur progression.
- **Classement familial** (bouton 🏆, onglet « Classement familial ») : les profils du téléphone classés par points,
  « cette semaine » (depuis lundi) ou « depuis le début », avec étoiles, badges et série en cours.
  Les profils super testeur sont hors classement. Tout reste sur le téléphone.
- **Test de passage** : sur un niveau pas encore validé, « Je connais déjà : test de passage » lance directement
  le bilan. Réussi, il valide le niveau (exercices compris) et ouvre le suivant ; raté, rien n'est perdu.
- **🎤 Piano réel** (bouton « 🎤 Piano » à côté de « Son », parcours Noms et Mélodies) : on joue les notes sur un
  vrai piano et le micro du téléphone les reconnaît (n'importe quelle octave). Une note à la fois, sans pédale.
  « Régler le micro » mesure le silence de la pièce (seuil de volume) puis écoute trois Do pour compenser un piano
  un peu désaccordé ; l'accord est ensuite suivi en douceur. Les touches à l'écran restent utilisables ; le son de
  l'application est coupé pendant l'écoute ; 0,25 s est ajouté au temps de réponse pour le délai d'écoute.
  Pendant un exercice au micro (et pendant le réglage), l'écran ne se met pas en veille.
  Hauteur des notes : algorithme YIN (de Cheveigné et Kawahara, 2002), dans `micro.js` ; nouvelle note repérée par la
  hausse du volume ou par le coup de marteau (bref bloc riche en aigus) ; nom de la note confirmé par un vote sur
  les dernières tranches d'analyse (une erreur d'octave ne gêne pas). Notes reconnues : de Ré1 à Mi6. Rien n'est enregistré ni envoyé.
- **Métronome** (bouton en forme de métronome, en haut à côté de 🏆) : tempo de 30 à 220 à la noire (curseur,
  boutons − et +), mesures 2/4, 3/4, 4/4 et 6/8
  (6 croches, appuis sur 1 et 4, tempo à la noire pointée), premier temps accentué, nom italien du tempo indicatif.
  Trois sons au choix : 🪵 Bois (wood-block), 🔔 Mécanique (tic d'un métronome à balancier, clochette au premier
  temps) et 📟 Bip (électronique).
  Réglages mémorisés par profil ; le jeu en cours est mis en pause pendant que la fenêtre est ouverte.
  Tant que le métronome joue, l'écran ne se met pas en veille (API Wake Lock ; à défaut, petite vidéo muette en boucle).
- **Arcade** (carte 🎮 sur l'accueil ; remplace l'ancien mode Chrono depuis la version 16) :
  - *Pluie de notes* (Noms et Clavier) : les notes arrivent de la droite et il faut les nommer ou les jouer avant
    qu'elles touchent la clé. 3 vies, une vague plus rapide toutes les 10 notes, une vie bonus toutes les 25 notes,
    notes dorées à ×3. Notes de tous les niveaux débloqués (les deux clés si la clé de fa est débloquée).
  - *Survie* (Théorie et Mélodies) : questions ou mélodies tirées des niveaux débloqués, 3 vies ; à chaque vague
    (5 bonnes réponses, ou 2 mélodies), le temps de réponse raccourcit (Théorie : 10 s puis −15 % par vague,
    3 s minimum ; Mélodies : 4 s par note, 1,2 s minimum). Une erreur ou un temps écoulé coûte une vie.
  - Record par profil et par parcours, visible dans le classement familial (onglet « Arcade ») et dans le
    panneau du niveau. Le badge « Éclair » s'obtient en atteignant la vague 5 (déjà acquis avec un ancien record
    chrono de 30).

## Mise en ligne avec GitHub Pages (une seule fois)

1. Créez un compte sur https://github.com (gratuit).
2. Cliquez sur **+** en haut à droite, puis **New repository**.
   - Nom : `solfege`
   - Visibilité : **Public** (GitHub Pages gratuit l'exige)
   - Cliquez sur **Create repository**.
3. Sur la page du dépôt, cliquez sur le lien **uploading an existing file**.
   Faites glisser **le contenu** du dossier décompressé : `index.html`, `manifest.json`, `sw.js`,
   `LISEZMOI.md` et les dossiers `fonts` et `icons`.
   Cliquez sur **Commit changes**.
4. Allez dans **Settings**, puis **Pages**.
   Dans « Build and deployment » : Source = **Deploy from a branch**, Branch = **main**, dossier **/ (root)**.
   Cliquez sur **Save**.
5. Après une à deux minutes, l'adresse s'affiche en haut de cette page :
   `https://VOTRE-NOM.github.io/solfege/`

## Installation sur le téléphone

- **iPhone :** ouvrez l'adresse dans **Safari**, touchez **Partager**, puis **Sur l'écran d'accueil**.
- **Android :** ouvrez l'adresse dans **Chrome**, touchez le menu **⋮**, puis **Installer l'application**
  (ou **Ajouter à l'écran d'accueil**).

Ouvrez l'application une fois avec du réseau. Elle fonctionne ensuite hors ligne.

## Mettre à jour l'application

1. Remplacez le ou les fichiers modifiés dans le dépôt GitHub.
2. Augmentez le numéro de version à deux endroits : `VERSION` dans `sw.js` (`solfege-v4` devient `solfege-v5`)
   et `APP_VERSION` dans `index.html`.
3. Sur le téléphone, la nouvelle version s'affiche à l'ouverture suivante, s'il y a du réseau.
   Le numéro de version est indiqué en bas de l'écran ; le bouton **Rechercher une mise à jour** force la vérification.

## Bon à savoir

- **Plusieurs utilisateurs :** touchez le prénom en haut à droite pour changer de profil, en ajouter,
  en renommer ou en supprimer (la suppression demande deux appuis). Chaque profil garde sa propre progression.
  Quand il y a plusieurs profils, l'application demande « Qui joue ? » à l'ouverture.
- **Profil super testeur** : dans « Qui joue ? », touchez **Modifier** puis **Créer un profil super testeur**.
  Ce profil a tous les niveaux des trois parcours débloqués, pour essayer n'importe quel exercice
  sans toucher à la progression des autres profils.
- **Tourner le téléphone** : les niveaux 7 à 12 du parcours Clavier demandent le mode paysage.
  En portrait, un message « Tournez le téléphone » s'affiche. Sur iPhone, vérifiez que le verrouillage
  de l'orientation est désactivé (Centre de contrôle).
- **Numérotation des octaves** : l'application suit l'usage français, où le Do du milieu du piano
  s'appelle **Do3** (il est noté C4 dans les pays anglophones).
- La progression est enregistrée **sur le téléphone uniquement**, dans le stockage du navigateur.
  Si vous désinstallez l'application ou videz les données de Safari ou Chrome, elle est perdue :
  faites des sauvegardes (ci-dessous).

## Sauvegarde et restauration

- **Créer une sauvegarde** (en bas de l'écran) produit un fichier `solfege-sauvegarde-AAAA-MM-JJ.json`
  contenant tous les profils.
  - iPhone : dans le menu qui s'ouvre, choisissez **Enregistrer dans Fichiers** (iCloud Drive ou « Sur mon iPhone »).
  - Android : choisissez un dossier ou Google Drive ; selon le téléphone, le fichier va directement dans **Téléchargements**.
- **Restaurer…** : choisissez le fichier, vérifiez la date et les profils affichés, puis appuyez sur
  **Confirmer la restauration**. Les profils actuels sont **remplacés** par ceux de la sauvegarde.
- L'application rappelle de refaire une sauvegarde quand la dernière date de plus de 14 jours.
- Sur iPhone, Safari peut effacer les données d'un site non ouvert depuis longtemps.
  Une application ajoutée à l'écran d'accueil n'est en principe pas concernée.

## Droits

© 2026 — Tous droits réservés. Ce dépôt est visible publiquement pour permettre l'hébergement sur GitHub Pages,
mais aucune licence n'est accordée : le code, les textes et les illustrations ne peuvent être copiés, modifiés ni
redistribués sans autorisation. Les polices restent sous leur propre licence (voir plus bas).

Le site demande aux moteurs de recherche de ne pas l'indexer (balise `robots` : noindex, nofollow, noarchive).

## Confidentialité

- Aucune donnée personnelle dans le code ni dans l'historique du dépôt : les commits sont signés
  « Claude <noreply@anthropic.com> ».
- Les profils (prénoms ou surnoms), scores et réglages restent **dans le téléphone** (stockage local du navigateur).
  La sauvegarde est un fichier que vous enregistrez vous-même ; il n'est envoyé nulle part.
- L'application ne contacte aucun serveur tiers : pas de publicité, pas de mesure d'audience, polices incluses.
  Elle ne télécharge que ses propres fichiers depuis GitHub Pages (mises à jour).
- Le micro (🎤 Piano réel) est analysé en direct dans le téléphone : rien n'est enregistré ni envoyé.
- Ne mettez dans le dépôt (public) ni sauvegarde, ni prénom, ni partition protégée.

## Contenus

- Mélodies : chansons traditionnelles (Au clair de la lune, Frère Jacques, Ah ! vous dirai-je, maman) et
  Ode à la joie (Beethoven), du domaine public, en mélodie seule ; les autres sont inventées par l'application.
- Leçons, questions de théorie, rythmes et icônes : écrits ou dessinés pour cette application.
- Aucune partition de méthode protégée (par exemple *Ma première année de piano*) n'est incluse.

## Licences des polices

Figtree (The Figtree Project Authors) et Noto Music (The Noto Project Authors) sont distribuées sous licence
SIL Open Font License 1.1, dont le texte complet accompagne les polices : `fonts/OFL-Figtree.txt` et
`fonts/OFL-NotoMusic.txt` (voir aussi https://openfontlicense.org). Les fichiers inclus sont des versions
allégées (sous-ensembles de caractères) des polices d'origine.
