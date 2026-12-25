import { DatabaseSync } from "node:sqlite";
import path from "node:path";

declare global {
  var __radarDb: DatabaseSync | undefined;
}

function dbPath(): string {
  const fromEnv = process.env.FREELANCE_DB;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();
  return path.join(process.cwd(), "data", "freelance.db");
}

/**
 * Read-only singleton koneksi ke database hasil pipeline scrape (freelance.db).
 * Aplikasi ini tidak pernah menulis ke DB — penulisan milik scrape.py/ai_explain.py.
 */
export function getDb(): DatabaseSync {
  if (!globalThis.__radarDb) {
    const db = new DatabaseSync(dbPath(), { readOnly: true });
    db.exec("PRAGMA query_only = ON");
    globalThis.__radarDb = db;
  }
  return globalThis.__radarDb;
}
