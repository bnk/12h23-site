# 12h23.com : design de la landing page

29 décembre 2026. À valider avant tout code.

## Intention

12h23 est le studio IA privé d'un expert qui expérimente les technologies et les bonnes pratiques IA. La page doit le faire comprendre en quelques secondes et permettre à un testeur invité de demander un accès. Elle vous sert aussi d'atelier personnel.

## Objectifs, hors périmètre, échecs

- **Objectifs :** comprendre le studio, lire les trois axes, demander un accès, et plus tard lancer une démo.
- **Hors périmètre en v1 :** blog, CMS, comptes et connexion, démos en ligne, statistiques, version française.
- **Raté si :** le rendu est générique, ou il y a trop de texte.

## Approches

| Approche | Pour | Contre | Choix |
|---|---|---|---|
| A. Index de labo | Peu de texte, l'interface fait le visuel | Moins spectaculaire | **Retenue** |
| B. Récit illustré | Plus immersif | Bavard, vite générique | Écartée |
| C. Console | Énigmatique | Peu pratique sur mobile | Écartée |

## La page (en anglais, voix de studio)

L'origine du nom n'est jamais expliquée. L'application de réservation n'apparaît pas.

**1. Ouverture et index**

> 12h23
> A private AI studio.
> Experiments in what works next.
> [Request access]

Dessous, un panneau façon application, avec une ligne par axe. Un clic (ou la touche Entrée) ouvre la fiche dans le panneau.

| Ligne | Question | Ce qu'on teste | Statut |
|---|---|---|---|
| Harness. Agents that hold up. | How much can an agent do unsupervised? | Rules, sandboxes, verification loops. | Private |
| Context. Give agents the right memory. | What should a model see, and when? | Memory, skills, connectors. | Private |
| Evals. Proof over demos. | Is it better, or just newer? | Quality, regressions, cost per successful task. | Private |

**2. Méthode** : une seule phrase en grand, « Build small. Measure honestly. Keep what survives. »

**3. Accès** : un champ email, un choix d'axe facultatif, le bouton « Request access », et une ligne disant à quoi sert l'adresse.

Pied de page : « 12h23 » et un contact, si vous en fournissez un.

## Maquette retenue (29 décembre 2026)

Version A (grand panneau) avec la grande typographie de la version B, artboard `Main.dc.html` du canevas https://claude.ai/artifact/MmofkUUC4JBZk68y9Xyf4f. Police Geist, accent ambre `#e8a84c`, fond `#08090a`. La maquette fait foi pour la mise en page.

## Direction artistique

- Fond presque noir, texte blanc cassé, gris pour le secondaire, filets fins, une seule couleur d'accent sobre (ni violet, ni néon).
- Grands titres sans empattement aux lettres resserrées, beaucoup d'air.
- Le panneau est le seul objet visuel fort.
- Mouvements courts et liés à une action (ouverture d'une fiche). Ils sont désactivés si le visiteur demande moins d'animations.
- De Linear, je reprends la sobriété et la précision. Je ne copie ni sa marque, ni ses visuels, ni ses textes.

## Skill taste (version 2.6, lue sur GitHub)

Appliqué : une offre claire en trois secondes, peu de mots, pas de halo, de badges, de numérotation 01/02 ni de petits libellés en majuscules, aucune affirmation inventée, contrôle visuel sur ordinateur et téléphone.

**Écart proposé :** le skill demande au moins huit sections pour une landing page, sauf demande contraire. J'en propose trois, parce que huit iraient contre votre « pas trop de texte ».

## Technique

- Next.js et Tailwind, nouveau dépôt GitHub privé `12h23`.
- Demandes d'accès enregistrées dans une base SQLite sur votre serveur, avec une protection simple contre le spam. Pas de service tiers. Pas de notification par email en v1 : vous consultez la liste sur le serveur.
- Hébergement sur votre serveur Scaleway, sans toucher à l'application déjà en place. Je dois d'abord savoir comment elle tourne (Docker, nginx ou autre).

## Vérifications avant livraison

- La page se construit sans erreur.
- Le formulaire accepte une adresse valide, refuse une invalide et enregistre la demande.
- Le panneau s'utilise au clavier.
- Captures sur ordinateur et téléphone, relues.

## Laissé au réalisateur

Police (libre de droits), valeurs exactes des couleurs, espacements, organisation du code.

## Mes choix par défaut, à corriger si besoin

1. Trois sections au lieu de huit.
2. SQLite, sans email.
3. Dépôt privé.
4. Tous les axes en « Private » au lancement, sans bouton « Launch » tant qu'aucune démo n'est ouverte.
5. Textes anglais ci-dessus.

## À régler au déploiement

Accès au dépôt et au serveur, réglage DNS de 12h23.com, mention légale et durée de conservation des emails.

## Changement du 29 décembre 2026 : déploiement

Pas de Docker ni d'action serveur Next.js. La page est exportée en fichiers statiques servis par Caddy ; un service Node sans dépendance (systemd, port 3001) enregistre les demandes en SQLite. Voir le README.
