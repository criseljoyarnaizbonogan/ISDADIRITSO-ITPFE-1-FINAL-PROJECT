// server/server.js
// Starts the HTTP server. Kept separate from app.js so tests can import the app
// without opening a port.
import { config } from './config/env.js'; // first: loads .env
import app from './app.js';
import { pool } from './db/pool.js';

try {
  await pool.query('SELECT 1 FROM products LIMIT 1'); // fail fast with a helpful message
} catch (error) {
  console.error(`Cannot use the database: ${error.message}`);
  console.error('Is MySQL running (XAMPP Control Panel -> MySQL -> Start), is DATABASE_URL in .env right, and did you run "npm run seed"?');
  process.exit(1);
}

app.listen(config.port, () => {
  console.log(`IsdaDiretso running at http://localhost:${config.port}`);
});
