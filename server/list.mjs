// Affiche les demandes reçues : node server/list.mjs [base]
import { openStore } from './access.mjs';

console.table(openStore(process.argv[2] ?? process.env.DB_PATH ?? 'data/access.db').list());
