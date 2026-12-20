#!/usr/bin/env node
/**
 * One-shot database initialisation for a fresh Vercel Postgres / Neon / Supabase database.
 *
 *   DATABASE_URL=postgres://... ADMIN_PASSWORD='change-me' npm run db:init
 *
 * - Creates the 12 tables + indexes from db/schema.sql when the database is empty.
 * - Seeds the 10 storefront products from db/seed.sql (local /artworks image paths).
 * - When ADMIN_PASSWORD is set, creates/updates admin@goldenstalk.art (or ADMIN_EMAIL).
 *
 * Safe to re-run: an existing schema is left untouched; the admin upsert is idempotent.
 */
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const connectionString = (process.env.DATABASE_URL || process.env.SUDA_DATABASE_URL || '').trim();

if (!connectionString) {
  console.error('DATABASE_URL is required (the PostgreSQL connection string).');
  process.exit(1);
}

const ssl = /[?&]sslmode=(?:require|verify-ca|verify-full)/.test(connectionString) ? 'require' : false;
const sql = postgres(connectionString, { max: 1, ssl, connect_timeout: 20 });

function hashPassword(password, salt) {
  return pbkdf2Sync(password, salt, 120000, 64, 'sha256').toString('hex');
}


/**
 * The Miaoda data layer runs every query inside transactions that execute
 * `SET LOCAL ROLE anon_` (or authenticated_ / service_role_) based on the request
 * context. A plain PostgreSQL database does not have those roles by default, and
 * without grants the first SELECT fails with 42501 permission denied.
 *
 * Create the three NOLOGIN roles if missing and grant them the same table access
 * the original Miaoda database had. (Row Level Security is not enabled by
 * db/schema.sql.)
 */
async function ensureRuntimeRoleGrants() {
  await sql.unsafe(`
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon_') THEN
        CREATE ROLE anon_ NOLOGIN BYPASSRLS;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated_') THEN
        CREATE ROLE authenticated_ NOLOGIN BYPASSRLS;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role_') THEN
        CREATE ROLE service_role_ NOLOGIN BYPASSRLS;
      END IF;
    END $$;

    GRANT USAGE ON SCHEMA public TO anon_, authenticated_, service_role_;
    GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO anon_, authenticated_, service_role_;
    GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO anon_, authenticated_, service_role_;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO anon_, authenticated_, service_role_;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO anon_, authenticated_, service_role_;
  `).simple();
  console.log('[db-init] runtime roles anon_/authenticated_/service_role_ ready with table grants.');
}

async function upsertAdmin(email, password, name) {
  const salt = randomBytes(16).toString('hex');
  const hash = hashPassword(password, salt);
  await sql`
    INSERT INTO admin_user (email, name, password_hash, password_salt)
    VALUES (${email}, ${name}, ${hash}, ${salt})
    ON CONFLICT (email) DO UPDATE SET
      name = EXCLUDED.name,
      password_hash = EXCLUDED.password_hash,
      password_salt = EXCLUDED.password_salt,
      _updated_at = CURRENT_TIMESTAMP
  `;
}

try {
  const [{ exists }] = await sql`select to_regclass('public.product') is not null as exists`;
  if (!exists) {
    console.log('[db-init] creating schema from db/schema.sql ...');
    const schemaPath = path.join(root, 'db', 'schema.sql');
    await sql.unsafe(readFileSync(schemaPath, 'utf8')).simple();
    console.log('[db-init] seeding products from db/seed.sql ...');
    const seedPath = path.join(root, 'db', 'seed.sql');
    await sql.unsafe(readFileSync(seedPath, 'utf8')).simple();
  } else {
    console.log('[db-init] schema already exists - skipping schema/seed.');
  }

  await ensureRuntimeRoleGrants();

  const password = process.env.ADMIN_PASSWORD;
  const email = (process.env.ADMIN_EMAIL || 'admin@goldenstalk.art').trim().toLowerCase();
  const name = process.env.ADMIN_NAME || 'Golden Stalk Atelier';
  if (password) {
    await upsertAdmin(email, password, name);
    console.log('[db-init] admin account ready: ' + email);
  } else {
    console.log('[db-init] ADMIN_PASSWORD not set - no admin user was created.');
    console.log('[db-init] Run "npm run admin:set-password -- <email> <password>" to create one.');
  }

  const [{ count }] = await sql`select count(*)::int as count from product`;
  console.log('[db-init] done. products=' + count);
} catch (error) {
  console.error('[db-init] failed:', error);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
