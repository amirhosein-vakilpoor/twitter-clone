// Minimal Web Crypto utilities for PBKDF2 -> AES-GCM encryption
const STORAGE_PREFIX = 'e2ee:'; // usage: e2ee:key:<userId>
const pendingKeyRequests = new Map();

function bufToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function base64ToBuf(b64) {
  const str = atob(b64);
  const buf = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) buf[i] = str.charCodeAt(i);
  return buf.buffer;
}

export function generateSalt(len = 16) {
  const s = crypto.getRandomValues(new Uint8Array(len));
  return s.buffer;
}

async function getGlobalSalt() {
  // Deterministic app-wide salt so same password -> same derived key across clients.
  // Use a fixed seed and hash it with SHA-256, then use first 16 bytes.
  const seed = 'life-timeline-e2ee-global-salt-v1';
  const enc = new TextEncoder();
  const hash = await crypto.subtle.digest('SHA-256', enc.encode(seed));
  return hash.slice(0, 16);
}

export async function deriveKeyFromPassword(password, saltBuffer, iterations = 200000) {
  const enc = new TextEncoder();
  const passKey = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBuffer, iterations, hash: 'SHA-256' },
    passKey,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  return { key, salt: saltBuffer, iterations };
}

export async function exportKeyRaw(key) {
  const raw = await crypto.subtle.exportKey('raw', key);
  return raw;
}

export async function importKeyRaw(raw) {
  const key = await crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, true, ['encrypt', 'decrypt']);
  return key;
}

export async function encryptText(plain, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain));
  return { iv: bufToBase64(iv.buffer), ciphertext: bufToBase64(ct) };
}

export async function decryptText(ciphertextB64, ivB64, key) {
  const iv = base64ToBuf(ivB64);
  const ct = base64ToBuf(ciphertextB64);
  const decBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, ct);
  const dec = new TextDecoder().decode(decBuf);
  return dec;
}

export async function encryptBytes(plainBytes, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plainBytes
  );
  return { iv: bufToBase64(iv.buffer), ciphertext };
}

export async function decryptBytes(ciphertext, ivB64, key) {
  const iv = new Uint8Array(base64ToBuf(ivB64));
  const encryptedBytes =
    typeof ciphertext === "string" ? base64ToBuf(ciphertext) : ciphertext;
  return crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    encryptedBytes
  );
}

export async function decryptTextPayload(value, key) {
  let payload;
  try {
    payload = JSON.parse(value);
  } catch (error) {
    return value;
  }
  if (!payload || !payload.e2ee || !payload.iv || !payload.ciphertext)
    return value;
  return decryptText(payload.ciphertext, payload.iv, key);
}

export function isEncryptedTextPayload(value) {
  try {
    const payload = JSON.parse(value);
    return Boolean(
      payload && payload.e2ee === true && payload.iv && payload.ciphertext
    );
  } catch (error) {
    return false;
  }
}

// Persistence helpers: store/export derived key raw + salt + iterations
export async function persistDerivedKey(key, saltBuffer, iterations, userId) {
  const raw = await exportKeyRaw(key);
  localStorage.setItem(`${STORAGE_PREFIX}key:${userId}`, bufToBase64(raw));
  localStorage.setItem(`${STORAGE_PREFIX}salt:${userId}`, bufToBase64(saltBuffer));
  localStorage.setItem(`${STORAGE_PREFIX}iter:${userId}`, String(iterations));
}

export function loadStoredParams(userId) {
  const rawB64 = localStorage.getItem(`${STORAGE_PREFIX}key:${userId}`);
  const saltB64 = localStorage.getItem(`${STORAGE_PREFIX}salt:${userId}`);
  const iter = Number(localStorage.getItem(`${STORAGE_PREFIX}iter:${userId}`) || 0);
  if (!rawB64 || !saltB64 || !iter) return null;
  return { rawB64, saltB64, iterations: iter };
}

export async function getKeyFromStorage(userId) {
  const params = loadStoredParams(userId);
  if (!params) return null;
  const raw = base64ToBuf(params.rawB64);
  const key = await importKeyRaw(raw);
  return { key, salt: base64ToBuf(params.saltB64), iterations: params.iterations };
}

async function loadOrPromptForKey(userId) {
  // Return CryptoKey. If none stored for this userId, prompt user for password, derive and persist.
  const stored = await getKeyFromStorage(userId);
  if (stored) return stored.key;

  // Migrate legacy global key if present
  const legacyRaw = localStorage.getItem('e2ee:key');
  const legacySalt = localStorage.getItem('e2ee:salt');
  const legacyIter = localStorage.getItem('e2ee:iterations');
  if (legacyRaw && legacySalt && legacyIter) {
    try {
      const raw = base64ToBuf(legacyRaw);
      const key = await importKeyRaw(raw);
      // persist under userId
      await persistDerivedKey(key, base64ToBuf(legacySalt), Number(legacyIter), userId);
      return key;
    } catch (e) {
      // ignore migration errors
    }
  }

  // Prompt user once
  const pwd = window.prompt('Enter shared encryption password (will be stored locally for this account):');
  if (!pwd) throw new Error('Encryption password required');
  const salt = await getGlobalSalt();
  const { key, salt: s, iterations } = await deriveKeyFromPassword(pwd, salt, 200000);
  await persistDerivedKey(key, s, iterations, userId);
  return key;
}

export function ensureKeyAvailable(userId) {
  if (pendingKeyRequests.has(userId)) return pendingKeyRequests.get(userId);

  const request = loadOrPromptForKey(userId).finally(() => {
    pendingKeyRequests.delete(userId);
  });
  pendingKeyRequests.set(userId, request);
  return request;
}
