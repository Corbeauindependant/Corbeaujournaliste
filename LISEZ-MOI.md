# Mettre le blog en ligne avec GitHub Pages (gratuit)

1. Dézippe le dossier sur ton ordinateur.
2. Crée un compte sur github.com. Ton pseudo sera dans l'adresse du site.
3. Crée un nouveau dépôt (« New repository »), **public**, nommé exactement `tonpseudo.github.io`.
4. Dans le dépôt, choisis « uploading an existing file » et glisse **tout le contenu** du dossier `corbeau-independant` (pas le dossier lui-même). Valide avec « Commit changes ».
5. Va dans Settings, puis Pages. Source : « Deploy from a branch ». Branche : `main`, dossier `/ (root)`. Enregistre.
6. Attends quelques minutes : le site est à l'adresse `https://tonpseudo.github.io`.

# Régler ton nom et ton adresse

Ouvre `_config.yml` sur GitHub, clique sur le crayon, remplis `auteur` et `email`, puis valide. Tout ce que tu y écris est public.

# Publier un article

1. Ouvre `_drafts/modele-article.md` et copie son contenu.
2. Dans le dossier `_posts`, clique « Add file », puis « Create new file ».
3. Nomme le fichier `2027-01-15-mon-titre.md` : la date, puis le titre sans accents ni espaces.
4. Colle, remplace les textes, valide. L'article passe à la une tout seul.

- Rubriques possibles : Monde, Europe ou France (avec la majuscule).
- Le globe : `lieu`, `lat` et `lon` placent l'article sur la carte. Pour les trouver, fais un clic droit sur la ville dans Google Maps (latitude d'abord, puis longitude). Sans ces trois lignes, l'article s'affiche quand même, mais pas sur le globe.
- La ligne au-dessus de la une se change dans `_config.yml`, à `bandeau`.
- Une image : ajoute-la dans le dossier `images`, puis ajoute dans l'en-tête `image: /images/nom.jpg`, `image_description: "..."` et `legende: "..."`.
- Garde les guillemets autour des titres. Dans un titre, utilise « » et jamais ".
- Une date future ne s'affiche pas avant que le site soit reconstruit après ce jour.
- Pour retirer un article : supprime son fichier. L'historique du dépôt reste public.
