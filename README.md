# 12h23-site

La page de https://12h23.com : Next.js exporté en fichiers statiques, servis par Caddy, et un petit service Node
(port 3001) qui enregistre les demandes d'accès.

## En local

```bash
npm ci
npm run dev     # la page (le formulaire a besoin du service, voir ci-dessous)
npm test        # le service des demandes
npm run build   # export dans out/
```

Le service seul : `mkdir -p data && node server/index.mjs`. En développement, `next dev` ne relaie pas `/api/access`.

## Mise en ligne (sur le Mac)

```bash
cp ../12h23-infra/deploy/state.env deploy/state.env   # une fois
deploy/push.sh
```

La clé SSH est `~/.ssh/scaleway`. Le serveur est partagé : voir `12h23-infra`.

| Sur le serveur | |
|---|---|
| Fichiers | `/srv/12h23-site` (`public/`, `server/`, `data/`) |
| Service | `12h23-site`, utilisateur `site12h23`, `127.0.0.1:3001` |
| Caddy | `/etc/caddy/sites/12h23-site.caddy` |

## Lire les demandes

```bash
ssh -i ~/.ssh/scaleway root@IP 'node /srv/12h23-site/server/list.mjs /srv/12h23-site/data/access.db'
```

## Retour arrière

Revenir au commit voulu et relancer `deploy/push.sh`.

## Conservation des adresses

Supprimées 3 ans après la dernière demande (repère CNIL pour les prospects), dans la base et dans les copies.
Le texte affiché sous le formulaire le dit : changer la durée demande de changer les deux.

## Sauvegarde

Chaque nuit à 03 h 15 (`12h23-site-backup.timer`), dans `/srv/12h23-site/data/backups` : les 7 derniers jours, puis la
première copie de chaque mois jusqu'à 6 mois (il faut les mois intermédiaires pour avoir toujours une copie d'environ
1, 3 et 6 mois). Les copies sont sur le même serveur : elles ne protègent pas de sa perte.

Restaurer :

```bash
systemctl stop 12h23-site
cp /srv/12h23-site/data/backups/access-AAAA-MM-JJ.db /srv/12h23-site/data/access.db
chown site12h23: /srv/12h23-site/data/access.db
systemctl start 12h23-site
```
