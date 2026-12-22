import crypto from 'crypto';

const VAULT_PREFIX = 'v1:';

function getVaultKey(): Buffer {
  const secret =
    process.env.AUTH_SECRET || 'everlens-weddings-secure-jwt-secret-key-2025-token';
  return crypto.createHash('sha256').update(`dna-password-vault:${secret}`).digest();
}

/**
 * Encrypts a client's portal password with AES-256-GCM so it is never stored
 * as raw plaintext in MongoDB, while remaining recoverable strictly by
 * authenticated studio admins.
 */
export function encryptClientPassword(plainPassword: string): string {
  const key = getVaultKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plainPassword, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return `${VAULT_PREFIX}${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts a stored client portal password for authenticated studio admins.
 * Returns null if empty, missing, or malformed.
 */
export function decryptClientPassword(encryptedValue?: string | null): string | null {
  if (!encryptedValue || typeof encryptedValue !== 'string') return null;
  if (!encryptedValue.startsWith(VAULT_PREFIX)) return null;

  try {
    const payload = encryptedValue.slice(VAULT_PREFIX.length);
    const parts = payload.split(':');
    if (parts.length !== 3) return null;

    const [ivHex, tagHex, dataHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(tagHex, 'hex');
    const encrypted = Buffer.from(dataHex, 'hex');

    const key = getVaultKey();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}
