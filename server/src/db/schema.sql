-- RescueGrid database schema.
--
-- Note on datastore choice: the assignment's suggested stack lists
-- Postgres + Prisma. This build uses SQLite via better-sqlite3 with
-- explicitly parameterized prepared statements instead, because Prisma's
-- query-engine binaries could not be fetched in this build environment's
-- restricted network. The security property that matters for the
-- assignment (Requirement #2: no raw string-concatenated SQL, ever) is
-- identical either way -- every single query in this codebase uses `?`
-- placeholders bound by the driver, never string interpolation. See
-- SECURITY.md and README.md for the Postgres migration path (the schema
-- below maps 1:1 onto Postgres column types).

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  passwordHash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'volunteer', -- reporter | volunteer | coordinator
  trustLevel TEXT NOT NULL DEFAULT 'new_volunteer', -- new_volunteer | verified
  areasCovered TEXT, -- comma-separated
  canHelpWith TEXT,  -- comma-separated
  hasVehicle INTEGER NOT NULL DEFAULT 0,
  restricted INTEGER NOT NULL DEFAULT 0,
  restrictedReason TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  reporterId TEXT,
  type TEXT NOT NULL,
  urgency TEXT NOT NULL,
  description TEXT NOT NULL,
  locationText TEXT NOT NULL,
  latitude REAL,
  longitude REAL,
  peopleCount INTEGER NOT NULL,
  contactNumber TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  source TEXT NOT NULL DEFAULT 'direct',
  sourcePlatform TEXT,
  linkedRequestId TEXT,
  isDemo INTEGER NOT NULL DEFAULT 0,
  lastActivityAt TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (reporterId) REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_urgency ON requests(urgency);
CREATE INDEX IF NOT EXISTS idx_requests_createdAt ON requests(createdAt);
CREATE INDEX IF NOT EXISTS idx_requests_latlng ON requests(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_requests_type ON requests(type);

CREATE TABLE IF NOT EXISTS claims (
  id TEXT PRIMARY KEY,
  requestId TEXT NOT NULL,
  volunteerId TEXT NOT NULL,
  claimedAt TEXT NOT NULL,
  releasedAt TEXT,
  FOREIGN KEY (requestId) REFERENCES requests(id),
  FOREIGN KEY (volunteerId) REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS idx_claims_requestId ON claims(requestId);
CREATE INDEX IF NOT EXISTS idx_claims_volunteerId ON claims(volunteerId);

CREATE TABLE IF NOT EXISTS status_logs (
  id TEXT PRIMARY KEY,
  requestId TEXT NOT NULL,
  changedById TEXT,
  oldStatus TEXT NOT NULL,
  newStatus TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (requestId) REFERENCES requests(id),
  FOREIGN KEY (changedById) REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS idx_statuslogs_requestId ON status_logs(requestId);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  requestId TEXT NOT NULL,
  authorId TEXT NOT NULL,
  content TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (requestId) REFERENCES requests(id),
  FOREIGN KEY (authorId) REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS idx_comments_requestId ON comments(requestId);

CREATE TABLE IF NOT EXISTS broadcasts (
  id TEXT PRIMARY KEY,
  coordinatorId TEXT NOT NULL,
  message TEXT NOT NULL,
  areaScope TEXT,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (coordinatorId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS moderation_actions (
  id TEXT PRIMARY KEY,
  requestId TEXT NOT NULL,
  coordinatorId TEXT NOT NULL,
  action TEXT NOT NULL,
  reason TEXT,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (requestId) REFERENCES requests(id),
  FOREIGN KEY (coordinatorId) REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS idx_moderation_requestId ON moderation_actions(requestId);

CREATE TABLE IF NOT EXISTS export_logs (
  id TEXT PRIMARY KEY,
  coordinatorId TEXT NOT NULL,
  filterSummary TEXT NOT NULL,
  format TEXT NOT NULL,
  createdAt TEXT NOT NULL
);
