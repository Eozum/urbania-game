# Urbania 0.0.3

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
