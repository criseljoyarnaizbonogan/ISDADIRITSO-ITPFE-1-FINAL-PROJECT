// server/db/pool.js
// One shared pool of MySQL connections for the whole server.
import mysql from 'mysql2/promise';
import { config } from '../config/env.js';

export const pool = mysql.createPool({
  uri: config.databaseUrl,
  connectionLimit: 10,
  decimalNumbers: true, // DECIMAL columns come back as numbers, not strings
  dateStrings: ['DATE'], // DATE columns come back as "YYYY-MM-DD"
  timezone: 'Z', // DATETIME values are stored and read as UTC
});

// Make NOW() / CURRENT_TIMESTAMP use UTC too, so every DATETIME is in the same zone.
pool.on('connection', (connection) => {
  connection.query("SET time_zone = '+00:00'");
});
