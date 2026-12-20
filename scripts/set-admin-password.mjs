#!/usr/bin/env node
/**
 * Create or reset an admin account for Golden Stalk.
 *
 *   npm run admin:set-password -- admin@goldenstalk.art 'a-new-password'
 *   DATABASE_URL=postgres://... npm run admin:set-password -- admin@goldenstalk.art 'a-new-password'
 *
 * Uses the same PBKDF2-SHA256 parameters (120000 rounds, 64-byte key) as server/modules/admin/admin.service.ts.
 */
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import postgres from 'postgres';

const [emailArg, passwordArg, nameArg] = process.argv.slice(2);
const email = (emailArg || process.env.ADMIN_EMAIL || 'admin@goldenstalk.art').trim().toLowerCase();
const password = passwordArg || process.env.ADMIN_PASSWORD;
const name = nameArg || process.env.ADMIN_NAME || 'Golden Stalk Atelier';
const connectionString = (process.env.DATABASE_URL || process.env.SUDA_DATABASE_URL || '').trim();

if (!connectionString) {
  console.error('DATABASE_URL is required.');
  process.exit(1);
}
if (!password) {
  console.error('Usage: npm run admin:set-password -- <email> <password> [name]');
  process.exit(1);
}

const ssl = /[?&]sslmode=(?:require|verify-ca|verify-full)/.test(connectionString) ? 'require' : false;
const sql = postgres(connectionString, { max: 1, ssl, connect_timeout: 20 });

try {
  const salt = randomBytes(16).toString('hex');
  const hash = pbkdf2Sync(password, salt, 120000, 64, 'sha256').toString('hex');
  await sql`
    INSERT INTO admin_user (email, name, password_hash, password_salt)
    VALUES (${email}, ${name}, ${hash}, ${salt})
    ON CONFLICT (email) DO UPDATE SET
      name = EXCLUDED.name,
      password_hash = EXCLUDED.password_hash,
      password_salt = EXCLUDED.password_salt,
      _updated_at = CURRENT_TIMESTAMP
  `;
  await sql`delete from admin_session where admin_id = (select id from admin_user where email = ${email})`;
  console.log('Admin account ready: ' + email);
} catch (error) {
  console.error('Failed to set admin password:', error);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
