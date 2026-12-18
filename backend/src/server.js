import { createApp } from './app.js';
import { env } from './config/env.js';
import { getDb } from './db/database.js';

getDb();

const app = createApp();

app.listen(env.port, () => {
  console.log(`CampusFlow backend listening on http://localhost:${env.port}/api`);
});
