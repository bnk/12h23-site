#!/usr/bin/env bash
# À lancer sur le Mac : construit le dernier commit et le met en ligne sur https://12h23.com.
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck disable=SC1091
source deploy/state.env
SSH=(ssh -i "${SSH_KEY_PRIVATE:-$HOME/.ssh/scaleway}" -o StrictHostKeyChecking=accept-new "root@$SERVER_IP")

"${SSH[@]}" 'grep -q "^import sites/\*\.caddy$" /etc/caddy/Caddyfile && test -x /usr/local/bin/node' \
  || { echo "Serveur pas prêt : lance d'abord deploy/setup.sh dans le dépôt 12h23-infra."; exit 1; }

# Construction à partir du commit, pas des fichiers en cours de modification.
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git archive HEAD | tar -x -C "$work"
(cd "$work" && npm ci --no-audit --no-fund && npm test && npm run build)

mkdir -p "$work/envoi/server"
cp -R "$work/out" "$work/envoi/public"
cp "$work"/server/{index,access,list,backup}.mjs "$work/envoi/server/"
cp -R "$work/deploy" "$work/envoi/deploy"

# COPYFILE_DISABLE : pas de fichiers ._ de macOS dans l'archive.
COPYFILE_DISABLE=1 tar -c -C "$work/envoi" . \
  | "${SSH[@]}" 'rm -rf /srv/12h23-site/.nouveau && mkdir -p /srv/12h23-site/.nouveau && tar -x -C /srv/12h23-site/.nouveau'
"${SSH[@]}" 'bash /srv/12h23-site/.nouveau/deploy/server-install.sh'
echo "En ligne : https://12h23.com"
