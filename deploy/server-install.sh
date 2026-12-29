#!/usr/bin/env bash
# Exécuté en root sur le serveur par push.sh. Ne touche qu'au site 12h23.com : son utilisateur, son dossier,
# son service et son fichier Caddy.
set -euo pipefail
APP=/srv/12h23-site
NEW="$APP/.nouveau"

id site12h23 >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin site12h23

# Le port 3001 doit être libre, ou déjà tenu par ce service.
if ! systemctl is-active -q 12h23-site && ss -Hltn 'sport = :3001' | grep -q .; then
  echo "Le port 3001 est déjà pris : rien n'a changé." >&2
  exit 1
fi

# Fichiers : lisibles par caddy, modifiables par root seul. La base reste privée dans data/.
chmod -R u=rwX,go=rX "$NEW"
chown -R root:root "$NEW"
for dir in public server; do
  rm -rf "$APP/$dir.ancien"
  [ ! -d "$APP/$dir" ] || mv "$APP/$dir" "$APP/$dir.ancien"
  mv "$NEW/$dir" "$APP/$dir"
done
chmod 755 "$APP"
install -d -o site12h23 -g site12h23 -m 700 "$APP/data"

install -m 644 "$NEW/deploy/12h23-site.service" /etc/systemd/system/12h23-site.service
install -m 644 "$NEW/deploy/12h23-site-backup.service" "$NEW/deploy/12h23-site-backup.timer" /etc/systemd/system/
systemctl daemon-reload
systemctl enable -q 12h23-site
systemctl restart 12h23-site
sleep 2
systemctl is-active -q 12h23-site || { journalctl -u 12h23-site -n 20 --no-pager >&2; exit 1; }

# Sauvegarde : chaque nuit, et une première fois tout de suite pour vérifier qu'elle marche.
systemctl enable -q --now 12h23-site-backup.timer
systemctl start 12h23-site-backup.service || { journalctl -u 12h23-site-backup -n 20 --no-pager >&2; exit 1; }

# Un fichier refusé par Caddy ne remplace pas le précédent : les autres sites du serveur en dépendent.
CONF=/etc/caddy/sites/12h23-site.caddy
previous=$(cat "$CONF" 2>/dev/null || true)
install -m 644 "$NEW/deploy/12h23-site.caddy" "$CONF"
if ! caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null; then
  if [ -n "$previous" ]; then printf '%s\n' "$previous" > "$CONF"; else rm "$CONF"; fi
  echo "Configuration Caddy refusée : l'adresse n'a pas changé." >&2
  exit 1
fi
systemctl reload caddy
rm -rf "$NEW"
