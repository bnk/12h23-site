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

## À décider

Durée de conservation des adresses et sauvegarde de `data/access.db` : rien d'automatique pour l'instant.
