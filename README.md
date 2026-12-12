# Urbania 0.0.2

Jeu d’exploration isométrique en HTML, JavaScript et Canvas 2D. Les trois cartes de 64 × 64 cases sont déterministes.

## Lancement

Ouvrir dist/index.html ou exécuter `python -m http.server 8080 --directory dist` et visiter http://localhost:8080.

## Vercel

Importer le dépôt dans Vercel. Conserver la racine du dépôt comme dossier du projet. Le fichier vercel.json sélectionne dist comme répertoire statique. Aucune dépendance, compilation ou variable d’environnement nécessaire.

## Commandes

Déplacement par clic-glissé, flèches ou ZQSD. Zoom à la molette ou avec + et −. Espace recentre, G affiche la grille et Échap revient au menu.

## Niveaux de détail

Le moteur conserve une vue globale en mémoire. Dès que la résolution réelle dépasse celle de cette image, il dessine directement les cases visibles et les objets susceptibles de déborder dans le cadre. À 125 %, les arbres, rochers, berges et prairies gagnent des détails. À 225 %, les fleurs, aiguilles, feuilles et reflets s’affinent. Le zoom maximal atteint 500 %.

## Tests

Exécuter `node tests/terrain.cjs` depuis la racine du dépôt. Le test vérifie la progression du niveau de détail et la stabilité du rendu après déplacement sur les trois cartes.
