// Where the backend lives.
// - On your computer (npm run dev): the Express server on port 5000.
// - Live (npm run build): the same site that serves this app, so just "/api".
// Set VITE_SERVER_URL to point somewhere else.
export const SERVER =
  import.meta.env.VITE_SERVER_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "");

export const API = `${SERVER}/api`;
