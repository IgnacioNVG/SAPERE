import {hashToken} from './auth';

const enc = new TextEncoder();
const bytesToHex = (bytes: Uint8Array) => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const bytesToBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

export type PasswordPurpose = 'activation' | 'reset';
export type PasswordTokenRow = {
  id: string;
  user_id: string;
  purpose: PasswordPurpose;
  email: string;
  name: string;
  role: AppRole;
};

export async function createPasswordHash(password: string, iterations = 100000) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations}, key, 256);
  return {hash: bytesToBase64(new Uint8Array(bits)), salt: bytesToBase64(saltBytes), iterations};
}

export async function issuePasswordToken(
  db: D1Database,
  userId: string,
  purpose: PasswordPurpose,
  createdBy?: string,
) {
  const token = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await hashToken(token);
  const id = crypto.randomUUID();
  const lifetimeSeconds = purpose === 'activation' ? 60 * 60 * 24 : 60 * 30;
  const expiresAt = Math.floor(Date.now() / 1000) + lifetimeSeconds;
  await db.batch([
    db.prepare('DELETE FROM password_tokens WHERE user_id=? AND purpose=? AND used_at IS NULL').bind(userId, purpose),
    db.prepare('INSERT INTO password_tokens(id,user_id,purpose,token_hash,expires_at,created_by) VALUES(?,?,?,?,?,?)')
      .bind(id, userId, purpose, tokenHash, expiresAt, createdBy ?? null),
  ]);
  return {token, expiresAt};
}

export async function findValidPasswordToken(db: D1Database, token: string) {
  if (!/^[a-f0-9]{64}$/i.test(token)) return null;
  const tokenHash = await hashToken(token);
  return db.prepare(`SELECT pt.id,pt.user_id,pt.purpose,u.email,u.name,u.role
    FROM password_tokens pt JOIN users u ON u.id=pt.user_id
    WHERE pt.token_hash=? AND pt.used_at IS NULL AND pt.expires_at>unixepoch() AND u.status='active'`)
    .bind(tokenHash).first<PasswordTokenRow>();
}

export async function consumePasswordToken(db: D1Database, tokenId: string) {
  const result = await db.prepare('UPDATE password_tokens SET used_at=unixepoch() WHERE id=? AND used_at IS NULL AND expires_at>unixepoch()')
    .bind(tokenId).run();
  return Number(result.meta.changes) === 1;
}
