# Passation – Inventaire Qayyim, Dépôts (mis à jour le 17/12/2026)

App : https://abouaymen31-ux.github.io/catalogue-qayyim/depot/  (GitHub Pages, dossier `docs/`)
Dépôt : abouaymen31-ux/catalogue-qayyim. Clone local : /home/claude/catalogue-qayyim (re-cloner si absent).
Deux dépôts physiques : Colomiers (éditeurs livres, jeux, parfums) et Bagatelle (slugs `bagatelle-*`).

## Flux habituel
Abou envoie : photo + éditeur + quantité (parfois sans éditeur).
1. `git pull --rebase origin main` AVANT toute écriture (une autre session peut écrire en parallèle : ça a créé des doublons le 17/12). Une seule session à la fois.
2. Chercher le titre dans TOUS les `docs/depot/*/livres.json` ; regarder la couverture existante.
   - Même livre/même édition/même couleur -> mettre la quantité avec `outils/stock.py`, remplacer la couverture par sa photo recadrée.
   - Autre couleur/format -> NOUVELLE entrée (titre + « - Couleur »), côte à côte avec l'autre. Pas de fusion.
   - Éditeur inconnu -> éditeur « Coran » (slug `coran`) pour les Corans ; sinon demander. Jamais de rattachement inventé (pas Tawhid).
   - Éditeur absent de l'app -> créer `docs/depot/<slug>/{livres.json,covers/}` + ligne dans `editeurs.json` (`{slug,nom,rempli:true,cat}`).
3. Photo : recadrer au livre avec PIL (thumbnail <= 700 de large, qualité 90), REGARDER le recadrage (bas/droite coupés, doigts, tranche) avant d'enregistrer.
4. `json.dump(..., ensure_ascii=False, indent=1)`. Champs : n, titre, qte, cover, pub ("J"), unite, note, serie.
5. Publier : `python3 outils/build.py && date +%s > docs/depot/version.txt && git add -A && git commit && git -c push.negotiate=true push origin main`.
6. Attendre que `.../depot/version.txt` en ligne == local (boucle 18x30 s). Si le run Actions est en échec (« No artifacts named github-pages », panne GitHub) : `gh run rerun <id>`. Ça est arrivé 5 fois le 17/12, c'est sans gravité.
7. Vérifier en ligne : le `livres.json` de l'éditeur (qte), la couverture en HTTP 200, `editeurs.json` si nouvel éditeur. Ne dire « fait » qu'après.

## Règles d'Abou (à ne pas enfreindre)
- Tout trié A→Z (stock d'abord puis zéro) ; séries/tomes groupés ; poches, formats, couleurs = entrées séparées mais côte à côte.
- Ne JAMAIS fusionner/supprimer des doublons seul : il supprime lui-même (bouton ✕). Je les laisse à 0 et je le signale.
- Même livre dans plusieurs éditeurs = normal. Doublon = dans un même éditeur seulement.
- Couverture : chercher titre ET éditeur ; n'accepter que si le vendeur (vendor) correspond. Jamais la couverture d'un autre éditeur.
- Pas d'éditeur généraliste. Vérifier moi-même, ne pas lui rendre la vérification. Franc et direct, pas de bavardage. Ne jamais écrire dans l'app qu'il n'est « pas un pro ».
- Ne contourner ni le 403 d'albayyinah.fr ni un blocage de téléchargement.
- Fermer les onglets Chrome ouverts en fin de travail. Donner le lien live.

## Stock en direct (Firebase, projet `depot-qayyim`, depuis le 28/12/2026)
- Ce qu'Abou change dans l'appli (−/+, total tapé, suppressions, déplacements) part dans Firestore, `stock/<slug>`, et s'affiche sur tous ses appareils. Code : `docs/depot/live.js`. Lecture publique ; AUCUN COMPTE (Abou y tient) : tout le monde regarde avec le lien normal, et un appareil peut modifier s'il a ouvert une fois le lien personnel d'Abou, `…/depot/#modifier=CLÉ`. La clé ne doit jamais entrer dans ce dépôt, seulement son empreinte dans `outils/firebase/firestore.rules` (marche à suivre pour la remplacer en tête du fichier).
- Quantité affichée = `qte` (livres.json) + écart en direct − `d0`. **`qte` seule n'est donc plus le stock réel** : le lire avec `python3 outils/stock.py lire SLUG N`.
- Ajouter : `stock.py ajouter SLUG N NB` (augmenter `qte` à la main marche aussi). « Au total » : `stock.py total SLUG N TOTAL`, jamais à la main.
- Ne jamais modifier `d0` à la main ni retirer un `d0` existant.
- Nouvelle fiche : numéro donné par `stock.py libre SLUG`, pour ne pas hériter d'une ancienne saisie.
- Avant un relevé de ventes : `stock.py fusionner` puis `build.py`.
- `build.py` change `version.txt` : les pages ouvertes relisent alors les fiches toutes seules (toutes les minutes).
- Anciennes saisies d'un appareil (`qte-`, `del-`, `cat-`, `ed-del` dans localStorage) : `live.js` les reprend tout seul dès que l'appareil a ouvert le lien d'Abou, sauf celles de `quantites-reportees.json`, déjà reportées. Copie sur l'appareil, visible dans `mes-quantites.html`. Abou veut n'avoir rien à faire : ne pas lui demander de copier, vider ou vérifier quoi que ce soit.
- `firebase.js` : SDK 13.5.1 regroupé par `npx esbuild outils/firebase/entree.js --bundle --minify --format=iife --global-name=FB --outfile=docs/depot/firebase.js`. En cas de mise à jour, changer `?v=` (actuellement 13.5.1-2) dans `live.js` et `sw.js`.
- Inventaire marché : appli à part (dépôt `inventaire-session-marche`, projet Firebase `inventaire-marche`), déjà en direct et ouverte à toute l’équipe. Abou, 28/12 : ne rien y changer.

## Points ouverts connus
- ~391 titres sans couverture (source vérifiée par éditeur requise).
- 4 paires de doublons « à trancher ». Al Hadith utilise la page commune `editeur.html` (`al-hadith/` redirige).
- Doublons laissés à 0 : La Madrassah n13/n14/n17 ; MuslimCity Yâ-Sîn n58 ; Maison de la Sagesse n9.
- Muslim Style : calendriers « 355 » (saisi tel quel, peut-être 365). Al-Maaref : vendu sous Sana chez Al-Imen.
- Univers du Savoir : quantités Éducation islamique (n3/n4) non données.
- Ihsan « 30 miracles du Coran » (12) : couverture du site, pas sa photo.
- Éditeur Coran : « Zip - Rose » existe en 2 versions (n9 français seul, n11 français-arabe) ; n13 « Zip - Marron » est en fait bordeaux.
- Éditeur « Dar El-Ilm Lil Malayin » créé pour le dictionnaire Abdel-Nour (12 jeux de 2 volumes).
