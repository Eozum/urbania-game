# Urbania 0.0.5

Jeu de construction isométrique en HTML, JavaScript et Canvas 2D. Les trois cartes de 64 × 64 cases sont déterministes.

## Lancement

Ouvrir dist/index.html ou exécuter `python -m http.server 8080 --directory dist` et visiter http://localhost:8080.

## Vercel

Importer le dépôt dans Vercel. Conserver la racine du dépôt comme dossier du projet. Le fichier vercel.json sélectionne dist comme répertoire statique. Aucune dépendance, compilation ou variable d’environnement nécessaire.

## Commandes

Déplacement par clic-glissé, flèches ou ZQSD. Zoom à la molette ou avec + et −. Espace recentre, G affiche la grille et Échap annule le tracé, quitte l’outil ou revient au menu.

## Niveaux de détail

Le moteur conserve une vue globale en mémoire. Dès que la résolution réelle dépasse celle de cette image, il dessine directement les cases visibles et les objets susceptibles de déborder dans le cadre. À 125 %, les arbres, rochers, berges et prairies gagnent des détails. À 225 %, les fleurs, aiguilles, feuilles et reflets s’affinent. Le zoom maximal atteint 500 %.

## Tests

Exécuter `node tests/terrain.cjs` depuis la racine du dépôt. Le test vérifie la progression du niveau de détail et la stabilité du rendu après déplacement sur les trois cartes.

## Construction routière

Choisir Route (R), puis cliquer ou glisser sur le terrain. Le vert indique un trajet valide, le rouge un obstacle ou un budget insuffisant. Chaque tracé suit les axes de la grille avec au plus un virage. Si le premier parcours est bloqué, le jeu essaie l’autre sens du virage. Les cases en eau et les montagnes sont interdites. Les arbres sur le tracé disparaissent et repoussent après démolition.

Chaque carte démarre avec 50 000 €. Une case neuve coûte 20 €. Démolir (B) rembourse intégralement les cases retirées. Ctrl + Z ou ⌘ + Z annule les dernières opérations (100 par carte pendant la session). V réactive la caméra. Le clic molette maintenu déplace la vue pendant la construction.

Les routes sont enregistrées par carte dans le stockage local du navigateur. Les sauvegardes sont propres à chaque domaine et chaque navigateur. Le budget est recalculé au chargement.

Exécuter aussi `node tests/roads.cjs` pour contrôler la sélection, les raccordements, les obstacles, les coûts et l’annulation.

## Zonage et construction automatique

Sélectionner Résidentiel (1), Commercial (2) ou Industriel (3) et cliquer ou glisser pour définir un rectangle. Le jeu ignore l’eau, les montagnes et les routes. Le zonage est gratuit. Rezoner une parcelle avec une autre catégorie remplace le bâtiment existant. L’outil B supprime aussi les zones. Il faut libérer une zone avant de faire passer une route dessus.

Les parcelles ou groupes de parcelles qui partagent un côté avec une route passent du terrain au chantier puis au bâtiment. Le jeu traite cinq parcelles au maximum toutes les 1,5 seconde tant que la carte est visible, hors tracé et aide. La perte d’accès suspend le chantier ou désactive le bâtiment sans le détruire. Le bandeau supérieur compte uniquement les bâtiments achevés et desservis.

La sauvegarde locale par carte inclut les routes, les zones et le stade des chantiers. Une sauvegarde de la v0.0.3 est reprise à la première ouverture. Les tests de zonage sont inclus dans `node tests/roads.cjs`.

## Modèles et dimensions

Chaque zone dispose de cinq modèles, sélectionnés à tour de rôle pour varier les silhouettes. Les zones industrielles accueillent une usine textile, un entrepôt logistique, des silos à grains, une fonderie ou un atelier solaire.

À l’ouverture du chantier, le jeu recherche un carré libre de 2 × 2 cases du même type, puis une paire (en privilégiant la profondeur par rapport à la rue), puis une case isolée. Tracer les zones en une fois facilite le regroupement. Une seule case en bord de route suffit. Les bâtiments existants ne sont pas regroupés après coup.

En mode caméra, survoler une case au sol indique le modèle et les dimensions. Le compteur, la désactivation, le rezonage et la démolition traitent le bâtiment entier. Le modèle et les dimensions sont sauvegardés par bâtiment. Les constructions de la v0.0.4 restent sur une case.
