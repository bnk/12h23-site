// Sauvegarde quotidienne : purge les adresses trop anciennes, copie la base, éclaircit les copies.
// Gardées : les 7 derniers jours, et la première copie de chaque mois jusqu'à 6 mois.
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openStore } from './access.mjs';

const COPY = /^access-(\d{4}-\d{2}-\d{2})\.db$/;

export function expired(files, today) {
  const month = (date) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7));
  const seen = new Set();
  return files.filter((f) => COPY.test(f)).sort().filter((file) => {
    const date = file.match(COPY)[1];
    const firstOfMonth = !seen.has(month(date));
    seen.add(month(date));
    const recent = (Date.parse(today) - Date.parse(date)) / 86_400_000 < 7;
    return !recent && !(firstOfMonth && month(today) - month(date) <= 6);
  });
}

export function runBackup(path, now = new Date()) {
  const dir = join(dirname(path), 'backups');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const today = now.toISOString().slice(0, 10);
  const target = join(dir, `access-${today}.db`);

  const store = openStore(path);
  store.purge(now);
  if (existsSync(target)) rmSync(target);
  store.copyTo(target);
  store.close();

  const files = readdirSync(dir);
  const gone = expired(files, today);
  for (const file of gone) rmSync(join(dir, file));
  // Les copies conservées respectent la même durée que la base.
  for (const file of files.filter((f) => COPY.test(f) && !gone.includes(f))) {
    const copy = openStore(join(dir, file));
    copy.purge(now);
    copy.close();
  }
  return target;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  console.log(`sauvegarde : ${runBackup(process.env.DB_PATH ?? 'data/access.db')}`);
}
