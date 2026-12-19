// server/server.js
// Starts the HTTP server. Kept separate from app.js so tests can import the app
// without opening a port.
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`IsdaDiretso running at http://localhost:${PORT}`);
});
