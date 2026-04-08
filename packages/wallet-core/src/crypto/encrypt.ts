import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";
import { managedNonce } from "@noble/ciphers/utils.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { utf8ToBytes, bytesToHex, hexToBytes } from "@noble/hashes/utils.js";

// Derive a 32-byte key from a password using SHA-256
function deriveKey(password: string): Uint8Array {
  return sha256(utf8ToBytes(password));
}

/**
 * Encrypts a plaintext string with a password.
 * Returns a hex-encoded ciphertext (nonce prepended by managedNonce).
 */
export function encrypt(plaintext: string, password: string): string {
  const key = deriveKey(password);
  const cipher = managedNonce(xchacha20poly1305)(key);
  const data = utf8ToBytes(plaintext);
  const encrypted = cipher.encrypt(data);
  return bytesToHex(encrypted);
}

/**
 * Decrypts a hex-encoded ciphertext with a password.
 * Throws if the password is wrong or data is corrupted.
 */
export function decrypt(ciphertext: string, password: string): string {
  const key = deriveKey(password);
  const cipher = managedNonce(xchacha20poly1305)(key);
  const data = hexToBytes(ciphertext);
  const decrypted = cipher.decrypt(data);
  return new TextDecoder().decode(decrypted);
}
