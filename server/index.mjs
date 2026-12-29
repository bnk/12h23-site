import { createServer } from 'node:http';
import { createHandler, createLimiter, openStore } from './access.mjs';

const store = openStore(process.env.DB_PATH ?? 'data/access.db');
createServer(createHandler({ store, allow: createLimiter() })).listen(Number(process.env.PORT ?? 3001), '127.0.0.1');
