---
name: github-showcase
description: "Publie (ou met à jour) la copie publique filtrée d'un repo Gitea sur GitHub, avec son vrai historique, et la garde synchronisée à chaque push. À utiliser pour « mettre un repo sur GitHub », ajouter une vitrine, corriger un scan bloqué ou dépanner la synchro Gitea → GitHub. Ne pas utiliser pour développer sur GitHub : le travail se fait toujours sur Gitea."
---

# Vitrines GitHub (Gitea → GitHub, sens unique)

## Principe

- Gitea = vrais repos de travail. GitHub (`JeremieAlcaraz`) = vitrines générées, jamais éditées.
- Le moteur `~/dotfiles/scripts/showcase/publish.py` clone le repo source, **rejoue tout
  l'historique** avec `git filter-repo` (fichiers autorisés, nettoyage, auteur noreply GitHub),
  scanne chaque version de chaque fichier et chaque message (gitleaks + motifs interdits),
  puis pousse. Rien ne remonte de GitHub vers Gitea.
- Déterministe : même source + même config = mêmes commits. Un nouveau commit Gitea donne un
  simple fast-forward sur GitHub. Changer `.showcase/` réécrit l'historique → `--force`.
- Nom simple sur GitHub (`dotfiles`), README sans mention « vitrine » ou « snapshot ».
- Premier push en **privé** ; l'utilisateur passe le repo en public après relecture.

## Config déclarative (dans le repo source, jamais publiée)

| Fichier | Rôle |
|---|---|
| `.showcase/showcase.toml` | `github`, `branch`, `author_name`, `author_email` (noreply `190272580+JeremieAlcaraz@users.noreply.github.com`), `dotbot_files`, `drop_patterns` |
| `.showcase/allowlist.txt` | chemins publiés ; `-chemin` retire un sous-chemin. Tout le reste reste privé |
| `.showcase/scrub.txt` | `regex ==> remplacement` (Python), appliqué aux fichiers **et** aux messages de commit |
| `.showcase/forbid.txt` | motifs interdits en plus des défauts (`/Users/…`, `@gmail.com`, `.ts.net`, IP privées, clés privées) |
| `.showcase/allow.txt` | faux positifs connus à ignorer (attributions tierces…) |
| `.showcase/overlay/` | fichiers qui remplacent la version source (README anglais, LICENSE MIT, justfile public) |

Modèle complet : `~/dotfiles/.showcase/`.

## État de toutes les vitrines

`just -f ~/code/github-showcases/justfile status` : chaque repo local avec `.showcase/`, sa visibilité
GitHub, son dernier commit publié et le dernier run Gitea. Le repo Gitea privé
`github-showcases` garde aussi la matrice de décision et la matrice de tests (`just test`).

## Ajouter un repo

1. Choisir le contenu : lister l'arborescence, proposer l'allowlist à l'utilisateur
   (exclure données perso, configs de machines, vendored tiers, sauvegardes).
2. Copier `.showcase/` depuis dotfiles et l'adapter : `github = "JeremieAlcaraz/<nom>"`,
   allowlist, scrub (chemins, domaines Tailscale, emails), overlay `README.md` + `LICENSE`.
3. Essai à blanc, avec le résultat gardé pour relecture :
   ```bash
   python3 ~/dotfiles/scripts/showcase/publish.py <repo> --keep /tmp/showcase-<nom>
   ```
   Il affiche `N commits, M files`, puis `✅ clean` ou la liste des correspondances.
4. Corriger chaque correspondance du scan :
   - donnée perso dans un fichier publié → règle dans `scrub.txt` (ou retirer le chemin) ;
   - faux positif tiers → `allow.txt` ;
   - remplacer par une valeur qui ne déclenche pas le scan (IP de doc `192.0.2.x`, `~/code/`,
     `host.tailnet.example`, `you@example.com`).
   Relancer jusqu'à `✅ clean`. Relire aussi `git -C /tmp/showcase-<nom> log --format=%B` (messages).
5. Créer le repo GitHub **privé** s'il n'existe pas (`gh repo create JeremieAlcaraz/<nom> --private`),
   puis publier : `python3 ~/dotfiles/scripts/showcase/publish.py <repo> --push`
   (`--force` seulement pour remplacer un historique GitHub existant, avec l'accord de l'utilisateur).
6. Synchro automatique : copier tel quel `~/dotfiles/.gitea/workflows/github-showcase.yml` dans le repo (il télécharge le moteur depuis le dotfiles public si le repo ne l’a pas),
   commiter `.showcase/` + le workflow, pousser sur Gitea. Le secret utilisateur Gitea
   `SHOWCASE_GITHUB_TOKEN` sert à tous les repos (rien à refaire). Optionnel : recette
   `publish-github` dans le justfile (`python3 <moteur> . --push {{args}}`).
7. Vérifier le run : `GET /api/v1/repos/jeremiealcaraz/<repo>/actions/tasks?limit=3` (statut),
   et le dernier commit GitHub (`gh api repos/JeremieAlcaraz/<nom>/commits?per_page=1`).
8. Dire à l'utilisateur de relire puis de passer le repo en public lui-même.

## Token

- `op://agents/github-full-access/token` : fine-grained, *All repositories*, *Contents* RW.
  Lu par le service account `agents` (skill `one-password`), jamais affiché.
- Après une rotation : `just -f ~/code/github-showcases/justfile token`
  (repose le secret Gitea et lance une publication de test).

## Dépannage

| Symptôme | Cause / action |
|---|---|
| Push refusé « GitHub history differs » | `.showcase/` a changé → relancer avec `--force` (accord utilisateur) |
| Le workflow réussit mais GitHub ne bouge pas | secret absent (le job saute) ou commit sans fichier publié (normal) |
| `gitleaks found secrets` | un secret dans une ancienne version : le purger de l'historique **Gitea** d'abord (filter-repo `--replace-text`), jamais seulement dans la vitrine |
| Commit vide disparu | normal : les commits qui ne touchent que des fichiers privés sont retirés |

## Garde-fous

- Ne jamais pousser sans `✅ clean`. Ne jamais publier `.showcase/`, `.env*`, clés, sauvegardes.
- Ne jamais passer un repo en public, ni supprimer un repo GitHub, sans demande explicite.
- Ne jamais écrire sur GitHub à la main : toute correction passe par Gitea + `.showcase/`.
