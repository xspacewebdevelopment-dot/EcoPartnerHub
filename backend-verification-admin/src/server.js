import { createApp } from './app.js';
import { getDb } from './db/database.js';
import { seedDatabase } from './db/seed.js';

const PORT = Number(process.env.PORT) || 3000;

getDb();
seedDatabase();

const app = createApp();
app.listen(PORT, () => {
  console.log(`EcoHub Backend listening on http://localhost:${PORT}`);
});
