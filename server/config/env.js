// server/config/env.js
// Loads .env into process.env and checks the settings the server cannot run without.
// Every server module that needs a setting imports `config` from here, which also
// guarantees .env is loaded before anything uses it.
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const required = ['DATABASE_URL', 'JWT_SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Missing ${missing.join(', ')} in .env. Copy .env.example to .env and fill it in.`);
  process.exit(1);
}

export const config = {
  port: Number(process.env.PORT) || 8080,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
};
