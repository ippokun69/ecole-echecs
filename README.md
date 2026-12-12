# École d’échecs

Application web gratuite pour apprendre les échecs pas à pas : parcours de leçons, stratégies, entraînement quotidien, parties commentées contre des bots, bilans de partie.

En ligne : https://ippokun69.github.io/ecole-echecs/

Aucun serveur, aucune bibliothèque, aucune étape de compilation : ce sont de simples fichiers HTML, CSS et JavaScript. Tout tourne sur l’appareil, et la progression est gardée dans le navigateur.

## Organisation des fichiers

```
index.html                 Structure des écrans (accueil, leçons, partie, réglages…)
css/style.css              Apparence : couleurs, échiquier, mise en page téléphone / ordinateur
js/moteur.js               Moteur d’échecs : règles, évaluation, recherche, niveaux des bots
js/moteur-worker.js        Fait tourner le moteur en arrière-plan (l’affichage ne bloque pas)
js/data/lecons.js          Contenu du parcours : chapitres, leçons, textes (niveaux 1 et 2)
js/data/strategies.js      Contenu de l’onglet Stratégies : ouvertures, plans de jeu, missions
js/data/exercices.js       Exercices supplémentaires, lignes des exemples, banque de tactiques
js/base.js                 Outils communs : sauvegarde, réglages, échiquier, sélection des pièces
js/lecons.js               Déroulement des leçons : démonstrations, exercices, missions
js/jeu.js                  Parties contre les bots et à deux : coach, pendule, bilan
js/entrainement.js         Erreurs à réviser, tactiques, séance du jour, export / import
js/import.js              Importer ses parties lichess / chess.com ou un PGN, analysées par le coach
js/exos.js                Ouvrir un exercice lichess (lien, code, partage) ou l’exercice du jour lichess / chess.com
js/geo.js                 Géographie : continents, océans et pays (carte, quiz, exploration)
js/data/geo-monde.js      Carte du monde simplifiée, d’après Natural Earth (domaine public)
js/stockfish.js           Pont vers Stockfish (analyse des coups), avec repli sur le moteur maison
js/sf/                    Stockfish 10 en WebAssembly (stockfish.js de N. Rugg, licence GPL v3 : LICENCE-GPL3.txt)
js/accueil.js              Accueil, progrès, réglages, présentation, navigation et démarrage
sw.js                      Fonctionnement hors ligne (à mettre à jour quand on ajoute un fichier)
manifest.webmanifest       Nom, icône et affichage plein écran de l’appli installée
```

Les scripts sont chargés dans l’ordre indiqué en bas de `index.html` : chaque fichier peut utiliser ce que les fichiers précédents ont défini.

## Ajouter du contenu

- **Une leçon** : ajouter un objet dans `js/data/lecons.js` (types : `stars`, `collect`, `mate1`, `mate2`, `win`, `choice`, `play`).
- **Une ouverture** : ajouter une ligne dans `js/data/strategies.js` avec le but et l’explication de chaque coup.
- Les positions doivent être vérifiées par le moteur avant d’être ajoutées.

## Mettre à jour l’appli en ligne

Modifier les fichiers, puis changer le numéro de version `V` dans `sw.js` : les téléphones téléchargent la mise à jour à la prochaine ouverture.

## Vers une application du store

Le code peut être emballé tel quel avec Capacitor pour Android et iPhone. Le moteur et les données (`js/moteur.js`, `js/data/`) se réutilisent aussi dans React Native.
