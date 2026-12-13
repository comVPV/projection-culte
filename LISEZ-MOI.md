# Projection du culte — version 0.7

Verset, paroles de chants, images/annonces et déroulé du culte, en calques
transparents pour OBS et vMix. Fonctionne sous Windows et Mac.

## Démarrer
1. Installer Node.js (version LTS) : https://nodejs.org  (une seule fois)
2. Mac : double-clic sur `start.command` (la 1re fois : clic droit > Ouvrir).
   Windows : double-clic sur `start.bat`.
3. La fenêtre affiche les adresses. Ouvre la **régie** dans un navigateur :
   `http://localhost:8080/` (ou depuis un téléphone / une tablette sur le même Wi-Fi).

## Mise à jour
- **Automatique (à partir de la v0.4)** : quand une nouvelle version existe, un bandeau bleu « Mise à jour disponible »
  apparaît en haut de la régie. Clique **Installer** : l'appli redémarre toute seule, tes données ne sont pas touchées
  et la version précédente est gardée (Réglages > Mise à jour > « Revenir à la version précédente »).
  Il faut que l'ordinateur de la régie ait accès à Internet à ce moment-là.
- **Depuis une version plus ancienne (0.3 ou moins)** : décompresse la nouvelle version dans un nouveau dossier,
  puis **copie ton ancien dossier `data`** dans le nouveau (en remplaçant).

## Lien vidéo comme fond (v0.7.2)

Onglet Images › « Fond pour écrans auxiliaires » : colle un lien et clique sur « Utiliser ce lien ». Il devient le fond de la sortie « écran auxiliaire » ; l'appli n'affiche que les versets, paroles et bandeaux par-dessus.

- Liens acceptés : YouTube, Vimeo (lecteur intégré, sans son), flux HLS `.m3u8`, fichier `.mp4` / `.webm`, ou une page web qui accepte d'être intégrée.
- Un direct YouTube garde 10 à 30 secondes de retard. Pour un retard faible, utilise un flux HLS local ou une entrée vidéo (ATEM, carte de capture).
- Les liens RTMP, RTSP, SRT et NDI ne se lisent pas dans un navigateur.
- Tu choisis les sorties qui affichent le fond (cases « Afficher le fond sur ») : écran de l'église (par défaut), moniteur du prédicateur, live fond vert, live fond noir, sortie transparente. Ne coche pas fond vert ni transparente si tu les incrustes dans l'ATEM.
- « Aucun fond » retire le lien.

## Bibles YouVersion (v0.7)

Réglages › Bibles › « Bibles YouVersion » : colle la clé d'application (créée sur platform.youversion.com, usage **gratuit et non commercial**), clique sur « Charger les versions françaises », puis coche celles à activer. Elles apparaissent ensuite avec LSG et KJV dans « Versions ».

- Connexion internet nécessaire la première fois : le texte est téléchargé au moment de projeter (un verset d'avance en arrière-plan), puis gardé 30 jours sur l'ordinateur (`data/yvp-cache`).
- Sans internet, LSG, KJV et les versets déjà chargés restent disponibles.
- La mention de droits de la version s'affiche sous le verset (sauf sur le moniteur du prédicateur).
- Pas de recherche par mot dans ces versions : cherche dans LSG ou KJV.
- La clé reste dans `data/state.json` sur ton ordinateur : ne la partage pas.

## Assistant de démarrage et sorties vidéo (v0.6)
Au premier lancement, un assistant demande ton matériel (un écran, OBS, vMix, ATEM / Web Presenter, autre) et affiche les étapes de branchement avec les bonnes adresses. Il se relance depuis Réglages (« Assistant de démarrage »).
Réglages → « Mes sorties vidéo » : écran de salle, moniteur du prédicateur, live transparent / fond vert / fond noir, régie. Chaque sortie a « Ouvrir en plein écran » (sur l'écran choisi), « Copier l'adresse » et, pour le moniteur et la régie, un QR code à scanner avec une tablette ou un téléphone.

## Brancher OBS / vMix (machine de diffusion)
Onglet **Réglages** de la régie : les adresses y sont listées avec un bouton « Copier ».
- OBS : Sources > + > Navigateur, URL = `http://IP-DE-LA-REGIE:8080/output.html`, largeur 1920, hauteur 1080.
  Laisse le CSS personnalisé tel quel (le fond est déjà transparent).
- vMix : Add Input > Web Browser, même URL, 1920 x 1080.
- Si la transparence pose problème : ajoute `?bg=green` à l'adresse et utilise un filtre « Clé chroma ».
- Placer la source **au-dessus** de la caméra du prédicateur.

La régie et la diffusion peuvent être sur deux machines : la régie lance le serveur,
la machine de diffusion charge l'adresse de sortie (même réseau).

## Moniteur du prédicateur
Adresse `http://IP-DE-LA-REGIE:8080/output.html?monitor=1` : affiche en plein écran exactement le même verset que le direct
(fond, couleurs et taille réglables dans Réglages > Moniteur du prédicateur). Rien d'autre n'y apparaît.

Sans navigateur : Réglages → « Ouvrir le moniteur du prédicateur » lance une fenêtre plein écran (Chrome ou Edge) sur l'écran choisi (position X de l'écran : 0 principal, 1920 second écran à droite). Autre méthode : OBS, source Navigateur + clic droit → Projecteur de source (plein écran).

Sortie live pour un ATEM : Réglages → « Cette sortie affiche » → « Sortie live — fond vert » (ou fond noir), choisis la position de l'écran puis « Ouvrir cette sortie ». Branche cette sortie sur une entrée HDMI de l'ATEM et active la clé chroma (vert) ou la clé de luminance (noir). Le moniteur du prédicateur peut alors s'ouvrir sur une tablette (adresse `…/output.html?monitor=1`).

## Parcourir la Bible
Onglet Verset : tape « Jean » pour voir Jean, 1 Jean, 2 Jean, 3 Jean ; touche un livre, puis un chapitre, puis un verset.
Un verset touché est **sélectionné** ; il part à l'écran avec **▶ Projeter** (ou Entrée). Option « Projection directe » dans Réglages.
« Plage de versets » (ou Maj + clic) sélectionne plusieurs versets d'affilée.

## Polices et fonds
Réglages : une police commune (verset, paroles, moniteur), importable (.ttf .otf .woff .woff2) ; elle est servie par la régie,
rien à installer sur les machines de diffusion. Images de fond distinctes pour les versets, les annonces et le moniteur.

## Mises en page images / annonces
Onglet **Images** : choisir une disposition (plein écran, image à droite, à gauche, petite incrustation dans un coin).
Coche « guide zone caméra » dans Réglages pour voir où placer / recadrer la caméra du prédicateur
dans OBS ou vMix (rectangle vert pointillé), puis décoche-le.

## Écrans auxiliaires (grands écrans de salle) avec fond vidéo
- Onglet **Images / annonces** > « Ajouter images / vidéos » : ajoute un fichier .mp4 ou .webm (court, en boucle).
- Clique sur la vidéo dans la section **Fond** pour l'activer ; le curseur « Assombrir » améliore la lisibilité.
- Adresse de l'écran : `http://IP-DE-LA-REGIE:8080/output.html?screen=1` — à ouvrir en plein écran (F11) sur le PC
  relié à l'écran, ou à charger comme source navigateur. Les paroles et versets s'affichent par-dessus le fond.
- La sortie OBS / vMix normale (transparente) n'affiche jamais ce fond.

## Bibles
- Fournies : Louis Segond 1910 (LSG) et King James (KJV), sélectionnées par défaut (domaine public).
- Ajouter Louis Segond 1910, Darby, etc. : Réglages > Importer une Bible
  (fichier JSON ou XML Zefania ; un livre manquant est toléré et signalé). Choisis un identifiant (ex. `lsg`), un nom, une abréviation.
- Référence : `Jn 3:16`, `1 Co 13:4-7`, `Ps 23`. Cocher plusieurs versions = affichage côte à côte.

## Chants
- ➕ Nouveau : colle les paroles telles quelles. Elles sont **découpées automatiquement** (2 lignes par diapo par défaut,
  réglable de 1 à 4) ; un aperçu des diapos s'affiche avant d'enregistrer. Une **ligne vide force** un changement de diapo.
  Une ligne « Couplet 1 », « Refrain », « Pont »… devient une étiquette (visible dans la régie, pas à l'écran).
- 📥 Importer PowerPoint (.pptx) : récupère le texte de chaque diapo, puis le découpe de la même façon ;
  la mise en page est entièrement gérée par la régie (police, taille, contour, position : Réglages).

## Déroulé du culte
Un modèle de culte avec les sections dans l'ordre (Bienvenue, Intercession, Louange, Annonces, Adoration, Enseignement,
Réponse à la Parole, Sainte Cène, Offrandes, Accueil des nouveaux, Annonces pastorales, Résumé du culte, Bénédiction finale).
Chaque section reçoit des chants, versets, images/vidéos, annonces, bandeaux ou notes (bouton ➕). `Suivant` parcourt tout dans l'ordre.
- **Nouveau culte** repart du **modèle** (⭐ Définir comme modèle : sections + éléments fixes comme les visuels d'accueil).
- **Enregistrer** garde un culte sous son nom ; **Ouvrir** le rouvre.
- Les « ➕ Déroulé » des autres onglets ajoutent à la section sélectionnée (cadre bleu).
- « Modifier les sections » : renommer, déplacer, ajouter, supprimer.

## Annonces
- **Avec visuel** : le visuel s'affiche seul.
- **Sans visuel** : fiche texte avec titre, date, heure et lieu (obligatoires), orateur et infos supplémentaires (facultatifs).
  Onglet Images / annonces > « Annonce sans visuel », ou ➕ dans le déroulé.

## Bandeaux (lower thirds)
Onglet **Bandeaux** : titre + sous-titre (ex. nom d'un intervenant), **▶ Afficher** à tout moment, par-dessus le reste.
Jamais affiché sur le moniteur du prédicateur. Ma liste garde les bandeaux fréquents ; un clic sur le nom d'une section
affiche cette section en bandeau. Le bandeau se retire seul après 30 s (réglable dans Réglages, 0 = jamais) et dès qu'on change de section.

## Vidéos
Onglet Images / annonces : un clic sur une vidéo l'affiche (mêmes dispositions que les images), avec Pause, Début, Boucle et Son.
Format sûr : **MP4 (H.264 + AAC)** ou **WebM**. Un .mov d'iPhone (HEVC) peut ne pas se lire : convertis-le en MP4.

## Chrono du prédicateur
En haut de la régie : ⏱ **▶ / ⏸ / ⟲**. Il compte le temps écoulé et s'affiche en bas au centre du moniteur du prédicateur uniquement
(case « moniteur » pour l'afficher ou le cacher ; taille, couleurs, fond, position : Réglages > Moniteur). Aucune limite ni alerte.

## Raccourcis
`←` / `→` : précédent / suivant sur ce qui est à l'écran (verset ou strophe) ; si rien n'est affiché, sur l'onglet actif. `PageUp` / `PageDown` : étape précédente / suivante du déroulé. `Entrée` (onglet Chants) : projeter la strophe en aperçu. `Échap` : tout masquer. Les touches sont ignorées quand on écrit dans un champ.

## Aperçu des chants
Case « Aperçu avant projection » (cochée par défaut) : un clic sur une strophe l'affiche dans l'écran « Aperçu », « Projeter » l'envoie dans « En direct ». Dans l'éditeur, l'aperçu montre la strophe choisie avant d'enregistrer. Les numéros de couplet en tête (« 1 », « 1. », « 2) », suite 1-2-3) ne sont pas affichés : ils deviennent l'étiquette « Couplet N » dans la régie.

## Bandeaux : priorités
Le bandeau passe toujours en premier : le verset se range en panneau à droite, l'image « split » laisse le bandeau dans la zone caméra, une petite image en bas laisse le coin opposé. Aucun bandeau pendant un plein écran (verset plein écran, image/annonce/vidéo plein écran, caméra en coin). Après le bandeau, le verset retrouve sa disposition au verset suivant.

## Pilotage d'OBS
Réglages → Pilotage automatique d'OBS (OBS : Outils → Serveur WebSocket). Renseigne la source caméra : elle est recadrée et placée dans la zone libre, orateur centré (décalage réglable). Les valeurs de rognage sont affichées. Dispositions « Caméra ↙ ↘ ↖ ↗ » : annonce en grand, caméra en petit dans un coin, au-dessus de l'habillage. Largeur du panneau côté et des zones : Réglages → Verset / Images.

## Données et sauvegarde
Tout est stocké dans le dossier `data/` (chants, images, Bibles, déroulé, apparence). Pour déplacer sur une autre machine, copie ce dossier.
**Sauvegarde des Bibles** (Réglages) : bouton de téléchargement d'un zip, restauration depuis un zip, et copie automatique
dans un dossier de ton choix (idéalement un dossier Google Drive / Dropbox / OneDrive) à chaque import.
