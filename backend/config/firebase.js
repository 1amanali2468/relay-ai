import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cert, initializeApp } from "firebase-admin";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load Firebase Admin credentials from FIREBASE_SERVICE_ACCOUNT_JSON (production env)
 * or fall back to local backend/serviceAccountKey.json during local development.
 */
function loadServiceAccount() {
  const rawEnv = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();

  if (rawEnv) {
    const jsonText = rawEnv.startsWith("{")
      ? rawEnv
      : Buffer.from(rawEnv, "base64").toString("utf8");
    return JSON.parse(jsonText);
  }

  const localKeyPath = path.resolve(__dirname, "../serviceAccountKey.json");
  if (fs.existsSync(localKeyPath)) {
    return JSON.parse(fs.readFileSync(localKeyPath, "utf8"));
  }

  throw new Error(
    "Firebase Admin credentials missing. Set FIREBASE_SERVICE_ACCOUNT_JSON or provide backend/serviceAccountKey.json."
  );
}

export const app = initializeApp({
  credential: cert(loadServiceAccount()),
});
