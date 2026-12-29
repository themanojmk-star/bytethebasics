import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export type WhatsAppStatus = "pending" | "sent" | "failed" | "skipped";
export type EnquiryStatus = "new" | "contacted" | "enrolled" | "closed";
export type AdminRole = "superadmin" | "trainer";

export type NewEnquiryInput = {
  name: string;
  phone: string;
  email: string | null;
  course: string;
  message: string | null;
  source?: string;
};

export type EnquiryRecord = {
  id: number;
  name: string;
  phone: string;
  phone_key: string;
  email: string | null;
  course: string;
  message: string | null;
  status: EnquiryStatus;
  assigned_trainer_id: number | null;
  assigned_trainer_name: string | null;
  assigned_trainer_code: string | null;
  trainer_notes: string | null;
  batch_name: string | null;
  whatsapp_status: WhatsAppStatus;
  whatsapp_message_id: string | null;
  whatsapp_error: string | null;
  source: string;
  created_at: string;
  updated_at: string;
};

export type AdminPublicRecord = {
  id: number;
  username: string;
  display_name: string | null;
  email: string | null;
  phone: string | null;
  specialization: string | null;
  trainer_code: string | null;
  role: AdminRole;
  is_active: number;
  assigned_count: number;
  created_at: string;
  updated_at: string;
};

type AdminPrivateRecord = AdminPublicRecord & {
  password_hash: string;
};

export type EnquiryFilters = {
  search?: string;
  status?: string;
  course?: string;
  assignedTrainerId?: number | "unassigned";
  limit?: number;
};

export type EnquiryStats = {
  total: number;
  unassignedCount: number;
  newCount: number;
  contactedCount: number;
  enrolledCount: number;
  closedCount: number;
  whatsappSent: number;
  whatsappPending: number;
  whatsappFailed: number;
  whatsappSkipped: number;
  byCourse: Array<{ course: string; count: number }>;
  byTrainer: Array<{ trainerId: number | null; trainerName: string; trainerCode: string | null; count: number }>;
};

export const VALID_ENQUIRY_STATUSES: ReadonlySet<EnquiryStatus> = new Set([
  "new",
  "contacted",
  "enrolled",
  "closed",
]);

export const SUPERADMIN_EMAIL = (
  process.env.ADMIN_USERNAME?.trim() || "bytethebasics@gmail.com"
).toLowerCase();

export class DuplicatePhoneError extends Error {
  constructor() {
    super("This mobile number is already used for an enquiry.");
    this.name = "DuplicatePhoneError";
  }
}

export class DuplicateUsernameError extends Error {
  constructor() {
    super("This username or trainer code is already in use.");
    this.name = "DuplicateUsernameError";
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

/**
 * Converts Node node:sqlite null-prototype objects into plain JS objects
 * so Next.js Server Components can safely pass them to Client Components.
 */
function toPlain<T>(row: Record<string, unknown>): T {
  return { ...row } as unknown as T;
}

/**
 * Normalizes a phone number into a canonical key for uniqueness checks.
 * Example: "+91 63660 02202", "916366002202", and "6366002202" all become "6366002202".
 */
export function normalizePhoneKey(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
}

function getDbPath() {
  const custom = process.env.SQLITE_DB_PATH?.trim();
  if (custom) {
    return path.isAbsolute(custom) ? custom : path.join(process.cwd(), custom);
  }
  return path.join(process.cwd(), "data", "enquiries.db");
}

function migrateAdminsTableIfNeeded(db: DatabaseSync) {
  const tableRow = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'admins'")
    .get() as { sql?: string } | undefined;

  if (!tableRow?.sql) {
    db.exec(`
      CREATE TABLE admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        display_name TEXT,
        email TEXT,
        phone TEXT,
        specialization TEXT,
        trainer_code TEXT UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'trainer'
          CHECK (role IN ('superadmin', 'trainer')),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
    return;
  }

  // Upgrade legacy admins table (which had role IN ('owner','admin') and lacked trainer columns)
  const needsUpgrade =
    !tableRow.sql.includes("'superadmin'") ||
    !tableRow.sql.includes("trainer_code") ||
    !tableRow.sql.includes("is_active");

  if (needsUpgrade) {
    db.exec(`
      PRAGMA foreign_keys = OFF;
      CREATE TABLE admins_v2 (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        display_name TEXT,
        email TEXT,
        phone TEXT,
        specialization TEXT,
        trainer_code TEXT UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'trainer'
          CHECK (role IN ('superadmin', 'trainer')),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      INSERT INTO admins_v2 (id, username, display_name, password_hash, role, is_active, created_at, updated_at)
      SELECT
        id,
        CASE WHEN LOWER(username) = 'admin' THEN '${SUPERADMIN_EMAIL.replace(/'/g, "''")}' ELSE username END,
        display_name,
        password_hash,
        CASE WHEN role IN ('owner', 'admin', 'superadmin') THEN 'superadmin' ELSE 'trainer' END,
        1,
        created_at,
        updated_at
      FROM admins;

      DROP TABLE admins;
      ALTER TABLE admins_v2 RENAME TO admins;
      PRAGMA foreign_keys = ON;
    `);
  }
}

function ensureSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = DELETE;
    PRAGMA foreign_keys = ON;
  `);

  migrateAdminsTableIfNeeded(db);

  db.exec(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      phone_key TEXT,
      email TEXT,
      course TEXT NOT NULL,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'contacted', 'enrolled', 'closed')),
      assigned_trainer_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
      trainer_notes TEXT,
      batch_name TEXT,
      whatsapp_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (whatsapp_status IN ('pending', 'sent', 'failed', 'skipped')),
      whatsapp_message_id TEXT,
      whatsapp_error TEXT,
      source TEXT NOT NULL DEFAULT 'website_contact',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
    CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
  `);

  // Safe migrations for existing enquiries.db columns
  const cols = db.prepare("PRAGMA table_info(enquiries)").all() as Array<{ name?: string }>;
  const colNames = new Set(cols.map((col) => col.name));

  if (!colNames.has("phone_key")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN phone_key TEXT;");
  }
  if (!colNames.has("assigned_trainer_id")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN assigned_trainer_id INTEGER REFERENCES admins(id) ON DELETE SET NULL;");
  }
  if (!colNames.has("trainer_notes")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN trainer_notes TEXT;");
  }
  if (!colNames.has("batch_name")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN batch_name TEXT;");
  }

  db.exec("CREATE INDEX IF NOT EXISTS idx_enquiries_trainer ON enquiries(assigned_trainer_id);");

  // Backfill phone_key for any legacy rows missing it
  const missingRows = db
    .prepare("SELECT id, phone FROM enquiries WHERE phone_key IS NULL OR phone_key = ''")
    .all() as Array<{ id: number; phone: string }>;
  if (missingRows.length > 0) {
    const updateKey = db.prepare("UPDATE enquiries SET phone_key = ? WHERE id = ?");
    for (const row of missingRows) {
      updateKey.run(normalizePhoneKey(row.phone), row.id);
    }
  }

  // Enforce unique phone numbers at the database level
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_enquiries_phone_key ON enquiries(phone_key);");

  // Ensure the primary Super Admin (Owner) account exists
  const existingSuper = db
    .prepare("SELECT id FROM admins WHERE LOWER(username) = LOWER(?) LIMIT 1")
    .get(SUPERADMIN_EMAIL) as { id?: number } | undefined;

  if (!existingSuper?.id) {
    const anySuper = db
      .prepare("SELECT id FROM admins WHERE role = 'superadmin' ORDER BY id ASC LIMIT 1")
      .get() as { id?: number } | undefined;

    if (anySuper?.id) {
      db.prepare("UPDATE admins SET username = ?, display_name = COALESCE(display_name, 'Owner'), updated_at = datetime('now') WHERE id = ?")
        .run(SUPERADMIN_EMAIL, anySuper.id);
    } else {
      const seedPassword = process.env.ADMIN_PASSWORD || "BTB@2026Admin";
      db.prepare(`
        INSERT INTO admins (username, display_name, email, password_hash, role, is_active)
        VALUES (?, 'Owner', ?, ?, 'superadmin', 1)
      `).run(SUPERADMIN_EMAIL, SUPERADMIN_EMAIL, hashPassword(seedPassword));
    }
  }
}

function withDb<T>(fn: (db: DatabaseSync) => T): T {
  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  try {
    ensureSchema(db);
    return fn(db);
  } finally {
    db.close();
  }
}

/* =========================================================
   Enquiries
   ========================================================= */
export function findEnquiryByPhone(phone: string): EnquiryRecord | null {
  const phoneKey = normalizePhoneKey(phone);
  if (!phoneKey) return null;
  return withDb((db) => {
    const row = db
      .prepare(`
        SELECT
          e.*,
          COALESCE(a.display_name, a.username) AS assigned_trainer_name,
          a.trainer_code AS assigned_trainer_code
        FROM enquiries e
        LEFT JOIN admins a ON a.id = e.assigned_trainer_id
        WHERE e.phone_key = ?
        LIMIT 1
      `)
      .get(phoneKey);
    return row ? toPlain<EnquiryRecord>(row) : null;
  });
}

export function findEnquiryById(id: number): EnquiryRecord | null {
  return withDb((db) => {
    const row = db
      .prepare(`
        SELECT
          e.*,
          COALESCE(a.display_name, a.username) AS assigned_trainer_name,
          a.trainer_code AS assigned_trainer_code
        FROM enquiries e
        LEFT JOIN admins a ON a.id = e.assigned_trainer_id
        WHERE e.id = ?
        LIMIT 1
      `)
      .get(id);
    return row ? toPlain<EnquiryRecord>(row) : null;
  });
}

export function insertEnquiry(input: NewEnquiryInput): number {
  const phoneKey = normalizePhoneKey(input.phone);
  return withDb((db) => {
    try {
      const stmt = db.prepare(`
        INSERT INTO enquiries (name, phone, phone_key, email, course, message, source, whatsapp_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
      `);
      const result = stmt.run(
        input.name,
        input.phone,
        phoneKey,
        input.email,
        input.course,
        input.message,
        input.source ?? "website_contact"
      );
      return Number(result.lastInsertRowid);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "";
      if (msg.includes("UNIQUE constraint failed") || msg.includes("idx_enquiries_phone_key")) {
        throw new DuplicatePhoneError();
      }
      throw error;
    }
  });
}

export function updateEnquiryWhatsAppStatus(
  id: number,
  update: {
    whatsappStatus: WhatsAppStatus;
    whatsappMessageId?: string | null;
    whatsappError?: string | null;
  }
): void {
  withDb((db) => {
    db.prepare(`
      UPDATE enquiries
      SET
        whatsapp_status = ?,
        whatsapp_message_id = ?,
        whatsapp_error = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      update.whatsappStatus,
      update.whatsappMessageId ?? null,
      update.whatsappError ?? null,
      id
    );
  });
}

export function updateEnquiry(
  id: number,
  patch: {
    status?: EnquiryStatus;
    assignedTrainerId?: number | null;
    trainerNotes?: string | null;
    batchName?: string | null;
  }
): boolean {
  return withDb((db) => {
    const sets: string[] = [];
    const params: Array<string | number | null> = [];

    if (patch.status !== undefined) {
      sets.push("status = ?");
      params.push(patch.status);
    }
    if (patch.assignedTrainerId !== undefined) {
      if (patch.assignedTrainerId !== null) {
        const trainer = db
          .prepare("SELECT id FROM admins WHERE id = ? AND role = 'trainer' LIMIT 1")
          .get(patch.assignedTrainerId);
        if (!trainer) {
          return false;
        }
      }
      sets.push("assigned_trainer_id = ?");
      params.push(patch.assignedTrainerId);
    }
    if (patch.trainerNotes !== undefined) {
      sets.push("trainer_notes = ?");
      params.push(patch.trainerNotes);
    }
    if (patch.batchName !== undefined) {
      sets.push("batch_name = ?");
      params.push(patch.batchName);
    }

    if (sets.length === 0) return false;
    sets.push("updated_at = datetime('now')");

    const result = db
      .prepare(`UPDATE enquiries SET ${sets.join(", ")} WHERE id = ?`)
      .run(...params, id);

    return Number(result.changes) > 0;
  });
}

export function deleteEnquiry(id: number): boolean {
  return withDb((db) => {
    const result = db.prepare("DELETE FROM enquiries WHERE id = ?").run(id);
    return Number(result.changes) > 0;
  });
}

export function listEnquiries(filters: EnquiryFilters = {}): EnquiryRecord[] {
  return withDb((db) => {
    const conditions: string[] = [];
    const params: Array<string | number> = [];

    const search = filters.search?.trim();
    if (search) {
      const like = `%${search}%`;
      conditions.push(
        "(e.name LIKE ? OR e.phone LIKE ? OR COALESCE(e.email, '') LIKE ? OR COALESCE(e.message, '') LIKE ? OR e.course LIKE ? OR COALESCE(e.batch_name, '') LIKE ?)"
      );
      params.push(like, like, like, like, like, like);
    }

    const status = filters.status?.trim();
    if (status && status !== "all" && VALID_ENQUIRY_STATUSES.has(status as EnquiryStatus)) {
      conditions.push("e.status = ?");
      params.push(status);
    }

    const course = filters.course?.trim();
    if (course && course !== "all") {
      conditions.push("e.course = ?");
      params.push(course);
    }

    if (filters.assignedTrainerId === "unassigned") {
      conditions.push("e.assigned_trainer_id IS NULL");
    } else if (typeof filters.assignedTrainerId === "number") {
      conditions.push("e.assigned_trainer_id = ?");
      params.push(filters.assignedTrainerId);
    }

    const safeLimit = Math.min(Math.max(Math.floor(filters.limit ?? 200), 1), 1000);
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = db
      .prepare(`
        SELECT
          e.*,
          COALESCE(a.display_name, a.username) AS assigned_trainer_name,
          a.trainer_code AS assigned_trainer_code
        FROM enquiries e
        LEFT JOIN admins a ON a.id = e.assigned_trainer_id
        ${whereClause}
        ORDER BY e.id DESC
        LIMIT ?
      `)
      .all(...params, safeLimit);

    return rows.map((row) => toPlain<EnquiryRecord>(row));
  });
}

export function getEnquiryStats(trainerIdFilter?: number): EnquiryStats {
  return withDb((db) => {
    const whereClause =
      typeof trainerIdFilter === "number" ? "WHERE assigned_trainer_id = ?" : "";
    const params = typeof trainerIdFilter === "number" ? [trainerIdFilter] : [];

    const summary = db
      .prepare(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN assigned_trainer_id IS NULL THEN 1 ELSE 0 END) AS unassignedCount,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS newCount,
          SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) AS contactedCount,
          SUM(CASE WHEN status = 'enrolled' THEN 1 ELSE 0 END) AS enrolledCount,
          SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closedCount,
          SUM(CASE WHEN whatsapp_status = 'sent' THEN 1 ELSE 0 END) AS whatsappSent,
          SUM(CASE WHEN whatsapp_status = 'pending' THEN 1 ELSE 0 END) AS whatsappPending,
          SUM(CASE WHEN whatsapp_status = 'failed' THEN 1 ELSE 0 END) AS whatsappFailed,
          SUM(CASE WHEN whatsapp_status = 'skipped' THEN 1 ELSE 0 END) AS whatsappSkipped
        FROM enquiries
        ${whereClause}
      `)
      .get(...params) as Record<string, number | null> | undefined;

    const byCourseRows = db
      .prepare(`
        SELECT course, COUNT(*) AS count
        FROM enquiries
        ${whereClause}
        GROUP BY course
        ORDER BY count DESC, course ASC
      `)
      .all(...params) as Array<{ course: string; count: number }>;

    const byTrainerRows =
      typeof trainerIdFilter === "number"
        ? []
        : (db
            .prepare(`
              SELECT
                a.id AS trainerId,
                COALESCE(a.display_name, a.username) AS trainerName,
                a.trainer_code AS trainerCode,
                COUNT(e.id) AS count
              FROM admins a
              LEFT JOIN enquiries e ON e.assigned_trainer_id = a.id
              WHERE a.role = 'trainer'
              GROUP BY a.id
              ORDER BY count DESC, a.id ASC
            `)
            .all() as Array<{
              trainerId: number;
              trainerName: string;
              trainerCode: string | null;
              count: number;
            }>);

    return {
      total: Number(summary?.total ?? 0),
      unassignedCount: Number(summary?.unassignedCount ?? 0),
      newCount: Number(summary?.newCount ?? 0),
      contactedCount: Number(summary?.contactedCount ?? 0),
      enrolledCount: Number(summary?.enrolledCount ?? 0),
      closedCount: Number(summary?.closedCount ?? 0),
      whatsappSent: Number(summary?.whatsappSent ?? 0),
      whatsappPending: Number(summary?.whatsappPending ?? 0),
      whatsappFailed: Number(summary?.whatsappFailed ?? 0),
      whatsappSkipped: Number(summary?.whatsappSkipped ?? 0),
      byCourse: byCourseRows.map((row) => ({
        course: String(row.course),
        count: Number(row.count),
      })),
      byTrainer: byTrainerRows.map((row) => ({
        trainerId: row.trainerId ? Number(row.trainerId) : null,
        trainerName: String(row.trainerName),
        trainerCode: row.trainerCode ? String(row.trainerCode) : null,
        count: Number(row.count),
      })),
    };
  });
}

/* =========================================================
   Super Admin & Trainers Table
   ========================================================= */
function generateUniqueTrainerCode(db: DatabaseSync): string {
  // Generates a readable unique code like BTB-TRN-101, BTB-TRN-102, or random 4-char suffix if needed
  const countRow = db
    .prepare("SELECT COALESCE(MAX(id), 0) AS maxId FROM admins")
    .get() as { maxId?: number } | undefined;
  const seq = 100 + Number(countRow?.maxId ?? 0) + 1;

  for (let i = 0; i < 25; i++) {
    const candidate = `BTB-TRN-${seq + i}`;
    const exists = db
      .prepare("SELECT id FROM admins WHERE LOWER(username) = LOWER(?) OR LOWER(trainer_code) = LOWER(?) LIMIT 1")
      .get(candidate, candidate);
    if (!exists) return candidate;
  }

  return `BTB-TRN-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export function findAdminByIdentifier(identifier: string): AdminPrivateRecord | null {
  const clean = identifier.trim();
  return withDb((db) => {
    const row = db
      .prepare(`
        SELECT
          a.*,
          0 AS assigned_count
        FROM admins a
        WHERE LOWER(a.username) = LOWER(?) OR LOWER(COALESCE(a.trainer_code, '')) = LOWER(?)
        LIMIT 1
      `)
      .get(clean, clean);
    return row ? toPlain<AdminPrivateRecord>(row) : null;
  });
}

export function findAdminById(id: number): AdminPrivateRecord | null {
  return withDb((db) => {
    const row = db
      .prepare(`
        SELECT
          a.*,
          (SELECT COUNT(*) FROM enquiries e WHERE e.assigned_trainer_id = a.id) AS assigned_count
        FROM admins a
        WHERE a.id = ?
        LIMIT 1
      `)
      .get(id);
    return row ? toPlain<AdminPrivateRecord>(row) : null;
  });
}

export function listTrainers(): AdminPublicRecord[] {
  return withDb((db) => {
    const rows = db
      .prepare(`
        SELECT
          a.id,
          a.username,
          a.display_name,
          a.email,
          a.phone,
          a.specialization,
          a.trainer_code,
          a.role,
          a.is_active,
          COUNT(e.id) AS assigned_count,
          a.created_at,
          a.updated_at
        FROM admins a
        LEFT JOIN enquiries e ON e.assigned_trainer_id = a.id
        WHERE a.role = 'trainer'
        GROUP BY a.id
        ORDER BY a.id DESC
      `)
      .all();
    return rows.map((row) => toPlain<AdminPublicRecord>(row));
  });
}

export function createTrainer(input: {
  displayName: string;
  email?: string | null;
  phone?: string | null;
  specialization?: string | null;
  trainerCode?: string | null;
  password: string;
}): AdminPublicRecord {
  const cleanName = input.displayName.trim();
  const cleanEmail = input.email?.trim() || null;
  const cleanPhone = input.phone?.trim() || null;
  const cleanSpec = input.specialization?.trim() || null;
  const passwordHash = hashPassword(input.password);

  return withDb((db) => {
    const code = input.trainerCode?.trim()
      ? input.trainerCode.trim().toUpperCase()
      : generateUniqueTrainerCode(db);

    try {
      const result = db
        .prepare(`
          INSERT INTO admins (
            username,
            display_name,
            email,
            phone,
            specialization,
            trainer_code,
            password_hash,
            role,
            is_active
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, 'trainer', 1)
        `)
        .run(code, cleanName, cleanEmail, cleanPhone, cleanSpec, code, passwordHash);

      const id = Number(result.lastInsertRowid);
      const created = db
        .prepare(`
          SELECT
            id,
            username,
            display_name,
            email,
            phone,
            specialization,
            trainer_code,
            role,
            is_active,
            0 AS assigned_count,
            created_at,
            updated_at
          FROM admins
          WHERE id = ?
        `)
        .get(id);
      return toPlain<AdminPublicRecord>(created!);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "";
      if (msg.includes("UNIQUE constraint failed")) {
        throw new DuplicateUsernameError();
      }
      throw error;
    }
  });
}

export function updateTrainerAccount(
  id: number,
  patch: {
    displayName?: string;
    email?: string | null;
    phone?: string | null;
    specialization?: string | null;
    trainerCode?: string;
    isActive?: boolean;
    newPassword?: string;
  }
): AdminPublicRecord | null {
  return withDb((db) => {
    const sets: string[] = [];
    const params: Array<string | number | null> = [];

    if (patch.displayName !== undefined) {
      sets.push("display_name = ?");
      params.push(patch.displayName.trim());
    }
    if (patch.email !== undefined) {
      sets.push("email = ?");
      params.push(patch.email?.trim() || null);
    }
    if (patch.phone !== undefined) {
      sets.push("phone = ?");
      params.push(patch.phone?.trim() || null);
    }
    if (patch.specialization !== undefined) {
      sets.push("specialization = ?");
      params.push(patch.specialization?.trim() || null);
    }
    if (patch.trainerCode !== undefined) {
      const code = patch.trainerCode.trim().toUpperCase();
      sets.push("trainer_code = ?", "username = ?");
      params.push(code, code);
    }
    if (patch.isActive !== undefined) {
      sets.push("is_active = ?");
      params.push(patch.isActive ? 1 : 0);
    }
    if (patch.newPassword !== undefined && patch.newPassword.length > 0) {
      sets.push("password_hash = ?");
      params.push(hashPassword(patch.newPassword));
    }

    if (sets.length === 0) return null;
    sets.push("updated_at = datetime('now')");

    try {
      const result = db
        .prepare(`UPDATE admins SET ${sets.join(", ")} WHERE id = ? AND role = 'trainer'`)
        .run(...params, id);

      if (Number(result.changes) === 0) return null;

      const row = db
        .prepare(`
          SELECT
            a.id,
            a.username,
            a.display_name,
            a.email,
            a.phone,
            a.specialization,
            a.trainer_code,
            a.role,
            a.is_active,
            (SELECT COUNT(*) FROM enquiries e WHERE e.assigned_trainer_id = a.id) AS assigned_count,
            a.created_at,
            a.updated_at
          FROM admins a
          WHERE a.id = ?
        `)
        .get(id);
      return row ? toPlain<AdminPublicRecord>(row) : null;
    } catch (error) {
      const msg = error instanceof Error ? error.message : "";
      if (msg.includes("UNIQUE constraint failed")) {
        throw new DuplicateUsernameError();
      }
      throw error;
    }
  });
}

export function deleteTrainer(id: number): boolean {
  return withDb((db) => {
    // Unassign students cleanly first, then delete the trainer row
    db.prepare("UPDATE enquiries SET assigned_trainer_id = NULL WHERE assigned_trainer_id = ?").run(id);
    const result = db.prepare("DELETE FROM admins WHERE id = ? AND role = 'trainer'").run(id);
    return Number(result.changes) > 0;
  });
}

export function updateAdminPassword(id: number, newPassword: string): boolean {
  const passwordHash = hashPassword(newPassword);
  return withDb((db) => {
    const result = db
      .prepare(`
        UPDATE admins
        SET password_hash = ?, updated_at = datetime('now')
        WHERE id = ?
      `)
      .run(passwordHash, id);
    return Number(result.changes) > 0;
  });
}
