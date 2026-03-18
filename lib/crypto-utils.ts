/**
 * Crypto utilities using Web Crypto API for React Native/Web compatibility
 */

/**
 * Generates cryptographically secure random bytes
 */
function getRandomBytes(length: number): Uint8Array {
  const array = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array);
  } else {
    // Fallback (not cryptographically secure - only for development)
    console.warn('Using fallback random generation - not cryptographically secure');
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
  }
  return array;
}

export async function generateSecureToken(length: number = 32): Promise<string> {
  const bytes = getRandomBytes(length);
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export async function generate2FACode(): Promise<string> {
  const bytes = getRandomBytes(4);
  const value = new DataView(bytes.buffer).getUint32(0, false);
  const code = (value % 900000) + 100000;
  return code.toString();
}

export async function generateInviteToken(): Promise<string> {
  return await generateSecureToken(32);
}

export async function generateResetToken(): Promise<string> {
  return await generateSecureToken(32);
}

/**
 * Hashes a password using SHA-256
 * Uses Web Crypto API SubtleCrypto for secure hashing
 */
export async function hashPassword(password: string): Promise<string> {
  // Encode password string to Uint8Array
  const encoder = new TextEncoder();
  const data = encoder.encode(password);

  // Hash using SubtleCrypto
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } else {
    // Fallback: simple hash (NOT SECURE - only for development)
    console.warn('Using fallback hashing - not cryptographically secure');
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }
}

export async function generateSessionId(): Promise<string> {
  return await generateSecureToken(24);
}
