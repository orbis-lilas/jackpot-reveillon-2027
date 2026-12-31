# Qui va décrocher le jackpot ? · Réveillon 2027

Quiz familial en français pour une télévision et exactement trois équipes. Un téléphone et un navigateur suffisent par équipe. Aucune inscription.

## Jouer ce soir

1. Sur le Mac relié à la TV, utiliser le lanceur privé **Presentateur.html** livré séparément pour reprendre le salon de la soirée. Pour créer un autre salon, ouvrir [le présentateur](https://orbis-lilas.github.io/jackpot-reveillon-2027/?tv). Chaque nouveau salon a son propre code et son propre QR.
2. Sur les téléphones, scanner le QR affiché sur la TV ou saisir le code sur [la page des équipes](https://orbis-lilas.github.io/jackpot-reveillon-2027/). Choisir un nom, une couleur libre et un avatar. Toucher **On est prêts !**.
3. Sur la TV, cliquer sur le haut-parleur puis **Tester le son**. Régler le volume. Brancher le Mac au secteur et désactiver la mise en veille le temps du jeu si nécessaire.
4. Dans **Réglages**, vérifier les catégories, leur ordre, le nombre de questions et la durée. Importer les extraits avant de lancer. Fermer avec **Terminé**.
5. Dès que le compteur affiche **3 / 3**, cliquer sur **Lancer**. Toute la suite est automatique. Garder les onglets ouverts au premier plan. À la fin, choisir **Rejouer dans ce salon** pour garder les équipes et remettre les points à zéro.

Le salon est prévu pour 24 heures à partir de sa création. Le lien du présentateur fonctionne dans le navigateur qui a créé le salon. Conserver le lanceur privé hors du dépôt et ne partager que le QR et le lien joueur. Ne pas ouvrir deux présentateurs en même temps pour éviter un écho sonore.

## Réactions sonores

La télévision annonce le résultat de la manche avec une voix française et huit répliques alternées. Si au moins une équipe réussit, la voix félicite les gagnants. Les cartes indiquent le résultat individuel de chaque équipe. Si tout le monde échoue, la voix lance « Perdu ! ». Dans le menu du haut-parleur, la case **Voix du jeu** est cochée par défaut sur la TV. Sur un téléphone, la cocher pour entendre uniquement son propre résultat. Les répliques et les applaudissements ont été créés avec Sound.

## Choisir une durée de soirée

Avec les réglages par défaut, les 105 questions prennent au maximum environ 47 minutes, hors aléas réseau. Pour une partie d’environ 15 minutes au plus, choisir 32 questions à 20 secondes. Dès la troisième réponse, la révélation commence. Elle dure 6,5 secondes et donne le classement actualisé.

Le tirage répartit les places entre les catégories actives dans l’ordre choisi. Les éventuelles places restantes vont aux premières catégories. Le mélange s’applique à l’intérieur de chaque catégorie. Le mode estimations utilise quatre propositions chiffrées. Jusqu’à 30 questions personnelles peuvent être ajoutées, avec quatre choix et une explication. Elles sont prioritaires dans le décompte et passent à la fin. Les réglages sont conservés dans le navigateur.

## Blind test

Pour la compilation **Bleu blanc hits 80**, cliquer sous le bouton Lancer sur **Charger le MP3 Bleu blanc hits 80** et sélectionner le MP3 original de 5 min 19 s fourni pour cette soirée. Le navigateur extrait automatiquement les quinze passages de 15 secondes et garde la compilation sur cet appareil dans IndexedDB. Attendre la mention **15/15 extraits**. La manche dure 15 secondes par question, ou moins si le réglage général est inférieur. Pour effacer la compilation locale et rétablir les quinze titres initiaux, cliquer sur **Revenir à la sélection initiale**.

### Sélection initiale

Dans **Réglages → Blind test**, associer à chaque titre un court extrait dont la diffusion est autorisée. Préférer des MP3 ou WAV de 20 secondes ou moins. Le bouton **Retirer** confirme le décodage. Aucun enregistrement commercial n’est inclus. Les fichiers restent dans la mémoire de l’onglet du présentateur. Recharger la page les efface.

Le son sort sur la TV. Les trois équipes choisissent parmi quatre titres. Un fichier absent, illisible ou terminé en avance donne lieu à un indice. Si le présentateur recharge l’onglet en cours de jeu, les prochains extraits basculent sur les indices. Le titre et l’artiste apparaissent à la révélation. Les sons de jeu utilisent Web Audio et les applaudissements originaux ont été créés avec Sound.

## Barème et reconnexion

- Une mauvaise réponse ou une absence de réponse vaut zéro. Une bonne réponse rapporte entre 500 et 1 000 points. Le calcul du serveur est `1000 − arrondi(500 × délai / durée)`. Une bonne réponse après 10 secondes sur 20 rapporte 750 points. Le délai inclut le trajet réseau.
- Le serveur horodate les réponses, accepte un seul vote par équipe et par question et refuse les commandes du présentateur envoyées par une équipe. Le classement départage les égalités par nombre de bonnes réponses, puis par délai cumulé sur ces réponses, puis par ordre d’arrivée.
- En cas de coupure, revenir dans le même onglet et garder le même navigateur. Le jeu tente de rejoindre automatiquement le salon avec le même identifiant et récupère la réponse enregistrée. Le temps continue pendant la coupure. Éviter la navigation privée et l’effacement des données du site.
- Avant le départ, le bouton × du présentateur libère une place. Une équipe ayant perdu son navigateur et son identifiant en pleine partie ne peut pas usurper sa place depuis un autre appareil.

## Secours si Internet est indisponible

Sur ce Mac, double-cliquer sur **Jouer sur le Wi-Fi.command** dans le dossier complet du jeu. Le serveur local ouvre une nouvelle partie et affiche les adresses dans Terminal. Garder cette fenêtre ouverte. Les trois téléphones doivent être sur le même réseau Wi-Fi privé, sans isolation des appareils. Utiliser le nouveau QR affiché par le Mac. Les salons en ligne et hors ligne sont indépendants. Cette solution de secours utilise HTTP sur un réseau de confiance et ne reprend pas les scores du cloud. Quitter avec Ctrl+C.

Le lanceur utilise Node.js de l’application ChatGPT sur le Mac, ou une installation de Node.js 22 ou plus récente. Le serveur autonome fourni ne nécessite pas npm. Les joueurs n’installent rien.

## Hébergement et coût

Le dossier `docs/` de la branche `main` est publié sur [GitHub Pages](https://orbis-lilas.github.io/jackpot-reveillon-2027/). Le [dépôt public](https://github.com/orbis-lilas/jackpot-reveillon-2027) contient les sources, y compris les réponses. C’est un jeu familial. Les joueurs ne peuvent pas éditer les scores du serveur, mais une personne consultant le dépôt peut lire les solutions.

Le serveur [Cloudflare Workers](https://jackpot-reveillon-2027.studio-72254d14.workers.dev/) utilise un Durable Object SQLite par salon et des connexions WebSocket sécurisées. Les identifiants aléatoires sont conservés sur les appareils. Le serveur conserve temporairement les noms, avatars, votes, scores, identifiants de session et questions du salon. Éviter les renseignements personnels. Un changement de domaine demande de recréer un salon ou d’utiliser le lanceur de reprise correspondant.

Le déploiement utilise les offres gratuites. Aucun abonnement payant activé. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) accepte les dépôts publics gratuits avec une limite indicative de 100 Go par mois. [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) autorise 100 000 requêtes par jour. Les [Durable Objects gratuits](https://developers.cloudflare.com/durable-objects/platform/pricing/) ont leurs propres quotas, dont 100 000 requêtes par jour et 100 000 lignes écrites par jour sur le compte. Un dépassement peut interrompre le service jusqu’à la réinitialisation des quotas. Aucun passage automatique à une offre payante n’a été configuré.

## Développement

- Lancer `node server/lan.cjs` pour jouer localement ou `node --test tests/game.test.mjs` pour vérifier la banque et le moteur.
- Pour modifier le jeu, installer les dépendances avec `npm install`. Après tout changement du serveur, reconstruire le paquet de secours avec `npm run build`.
- Pour le test navigateur, installer Chrome et exécuter `npx playwright install webkit`, puis `npm run e2e` avec le serveur local en marche. La commande `node tests/browsers.cjs https://orbis-lilas.github.io/jackpot-reveillon-2027/` teste le site en ligne dans un salon neuf.
- Pour republier le serveur depuis un compte autorisé, utiliser `npx wrangler deploy`. Si le domaine change, ajuster la constante `address` dans `docs/app.js` et la variable `ORIGIN` dans `wrangler.toml`. Ne jamais placer de jeton dans le dépôt.

Consulter les [repères de vérification des questions](SOURCES.md) et le [bilan des tests](TESTS.md).
