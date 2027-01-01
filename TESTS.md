# Vérifier l’édition 2

- `node --test tests/game.test.mjs` vérifie les sept catégories, le décompte des 105 questions, les scores, la fin de partie et la cohérence des pistes après mélange.
- `node tests/browsers.cjs http://localhost:2031/` teste le salon, le QR, trois profils mobiles simulés, les votes, la reconnexion, le podium et le mode sans extrait. Démarrer au préalable le serveur local sur le port 2031. Les dépendances du test sont Playwright avec Chrome et WebKit, jsqr et pngjs.
- Pour vérifier la compilation privée, ouvrir un nouveau salon, importer le MP3 de l’édition 2 et attendre que les 15 extraits soient prêts. Recharger la page pour vérifier la restauration. Sélectionner uniquement le blind test et désactiver le mélange pour suivre l’ordre affiché dans les réglages.
