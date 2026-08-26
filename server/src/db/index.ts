import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";

const DB_PATH = process.env.DATABASE_FILE || path.join(__dirname, "..", "..", "rescuegrid.db");

// Node's built-in SQLite module (available Node 22.5+, no external
// dependency, no native compilation step required -- this avoids the
// native-binary download/build issues that a package like better-sqlite3
// can run into on restricted networks). It is currently marked
// experimental by Node; RescueGrid only uses the stable subset of its
// API (exec, prepare, run/get/all with positional `?` parameters).
export const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
db.exec(schema);

export function nowISO(): string {
  return new Date().toISOString();
}
