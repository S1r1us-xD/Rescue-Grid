import bcrypt from "bcryptjs";
import { db, nowISO } from "../src/db";
import { randomUUID } from "crypto";

async function main() {
  console.log("Seeding RescueGrid demo data...");

  const passwordHash = await bcrypt.hash("Password123", 10);
  const ts = nowISO();

  const upsertUser = db.prepare(`
    INSERT INTO users (id, name, email, phone, passwordHash, role, trustLevel, areasCovered, canHelpWith, hasVehicle, restricted, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    ON CONFLICT(email) DO NOTHING
  `);

  upsertUser.run(randomUUID(), "Priya Ramesh", "coordinator@rescuegrid.demo", "9800000001", passwordHash, "coordinator", "verified", "Ward 12,Ward 7,Ward 3", null, 0, ts, ts);
  upsertUser.run(randomUUID(), "Arjun K.", "arjun@rescuegrid.demo", "9800000002", passwordHash, "volunteer", "verified", "Ward 12", "rescue,medical", 1, ts, ts);
  upsertUser.run(randomUUID(), "Meera S.", "meera@rescuegrid.demo", "9800000003", passwordHash, "volunteer", "new_volunteer", "Ward 7", "food_water,shelter", 0, ts, ts);

  const insertRequest = db.prepare(`
    INSERT INTO requests (id, reporterId, type, urgency, description, locationText, latitude, longitude, peopleCount, contactNumber, status, source, sourcePlatform, isDemo, lastActivityAt, createdAt, updatedAt)
    VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'direct', NULL, 1, ?, ?, ?)
  `);

  const samples: Array<[string, string, string, string, number, number, number, string | null, string]> = [
    ["rescue", "critical", "3 people trapped, water rising fast, near old bus stand", "Ward 12, Riverside Road", 13.0827, 80.2707, 3, "9811111111", "open"],
    ["medical", "high", "Elderly woman needs insulin, cannot travel", "Ward 7, Temple Street", 13.09, 80.28, 1, "9822222222", "open"],
    ["food", "medium", "Family of 5, no food for a day", "Ward 3, Anna Nagar 4th Street", 13.075, 80.262, 5, null, "claimed"],
    ["shelter", "low", "Looking for dry shelter for the night", "Ward 9, Market Road", 13.1, 80.29, 2, null, "open"],
    ["rescue", "critical", "Family stuck on rooftop, including infant, water at second floor", "Ward 12, Riverside Road", 13.083, 80.271, 4, "9833333333", "open"],
    ["water", "medium", "No drinking water for 2 days, tank contaminated", "Ward 3, Gandhi Street", 13.076, 80.264, 8, null, "resolved"],
  ];

  const already = db.prepare(`SELECT COUNT(*) as c FROM requests`).get() as { c: number };
  if (already.c === 0) {
    for (const [type, urgency, description, locationText, lat, lng, people, contact, status] of samples) {
      insertRequest.run(randomUUID(), type, urgency, description, locationText, lat, lng, people, contact, status, ts, ts, ts);
    }
  }

  console.log("Seed complete.");
  console.log("Demo coordinator login: coordinator@rescuegrid.demo / Password123");
  console.log("Demo volunteer login:   arjun@rescuegrid.demo / Password123");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
