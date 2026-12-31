# Bilan du 31 décembre 2026

## Parcours en ligne

Le test de bout en bout a utilisé le véritable site GitHub Pages et le serveur Cloudflare. Il a fait jouer simultanément quatre contextes indépendants sur un Mac. Les trois profils mobiles utilisent des tailles d’écran et des événements tactiles simulés.

| Contrôle | Observation |
| --- | --- |
| Présentateur | Chrome 159, fenêtres de 1 920 × 1 080 et 2 560 × 1 440. Le salon tient dans la fenêtre aux deux résolutions. |
| Équipes | Deux contextes WebKit 27.2 aux profils iPhone 13 et iPhone SE, un contexte Chrome au profil Pixel 7. Les trois équipes ont pu entrer et répondre. |
| QR | Le code produit sur la TV a été décodé par jsQR. Les trois contextes ont ouvert l’adresse obtenue. Le PNG fourni pour la soirée a aussi été décodé et vérifié. |
| Chronomètre | Une mesure simultanée sur le site en ligne a donné 19 862, 19 864,5, 19 865 et 19 864,5 ms restantes. Cet écart de 3 ms est une observation ponctuelle. |
| Reconnexion | Fermeture forcée du WebSocket après un vote, réouverture automatique et récupération de la réponse. Une seconde réponse et une demande de remise à zéro non autorisée ont été envoyées et refusées. |
| Points et fin du chrono | Deux bonnes réponses et une mauvaise ont donné 936, 0 et 916 points. Le troisième vote a déclenché la révélation. Une seconde question sans réponse a donné zéro à chacun. |
| Finale | Passage automatique au podium, révélation du vainqueur, démarrage du tampon audio d’applaudissements, puis retour au même salon avec les trois équipes. |
| Blind test | Lecture automatique testée avec le fichier original d’applaudissements importé à la place du premier extrait. Révélation du titre et de l’artiste. Après rechargement, la même question est passée en mode indice. |
| Son | Les quatre contextes Web Audio étaient actifs. Le bouton de test du salon a aussi été essayé et entendu dans Safari sur macOS. |
| Accès extérieur | Un navigateur distant de Cloudflare Browser Run a chargé la page GitHub Pages du salon et affiché le formulaire connecté à 390 × 844. Aucune équipe fictive n’a été inscrite dans le salon destiné à la soirée. |
| Secours | Le parcours automatisé à quatre contextes a également abouti à partir de l’adresse privée du Mac sur le réseau local. |

Le premier essai court combinait un délai de cinq secondes, des captures et une déconnexion. Il a dépassé le temps disponible. Le test complet a été rejoué avec le réglage de vingt secondes. La commande de sélection des catégories dans le test a aussi été adaptée au remplacement des cases après chaque clic.

## Moteur et contenu

La suite Node vérifie 105 questions distinctes, sept groupes de quinze, quinze pistes, la présence d’explications, les index corrects et les choix distincts. Elle simule le temps serveur pour parcourir les 105 questions jusqu’au podium. Elle vérifie les scores exacts, la limitation à trois équipes, les refus de vote tardif, double ou périmé, les permissions du présentateur, le redémarrage et une question personnelle. Les trois tests passent.

Le détail des références se trouve dans [SOURCES.md](SOURCES.md). Les assertions automatiques contrôlent la structure de la banque et la logique du jeu. Elles ne constituent pas une certification factuelle de chaque réponse.

## Limites

Aucun iPhone, téléphone Android ou téléviseur physique n’a été utilisé. Le test extérieur a utilisé un navigateur déporté. La caméra d’un téléphone, les vibrations, une vraie coupure du routeur, les haut-parleurs de la TV et les quinze fichiers de l’organisateur restent à essayer sur place. Safari pour Mac a servi au contrôle du salon et du son. La partie complète dans les navigateurs était raccourcie. La suite intégrale de 105 questions a été exécutée dans le moteur. Les derniers ajustements de texte, de présentation du titre musical et de sélection de questions personnalisées sont postérieurs au parcours navigateur principal.
