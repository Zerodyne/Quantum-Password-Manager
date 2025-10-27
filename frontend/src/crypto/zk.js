// Client-side Zero Knowledge crypto helpers (AES-GCM-256 + Argon2id via hash-wasm)
import { argon2id } from 'hash-wasm';

function bufToBase64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
function base64ToBuf(b64) {
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0));
}
function utf8Encode(str) {
  return new TextEncoder().encode(str);
}
function utf8Decode(buf) {
  return new TextDecoder().decode(buf);
}
export function getDeviceSalt() {
  let s = localStorage.getItem('qp_device_salt');
  if (s) return s;
  const arr = crypto.getRandomValues(new Uint8Array(16));
  s = bufToBase64(arr);
  localStorage.setItem('qp_device_salt', s);
  return s;
}
export async function deriveMK(passphrase, deviceSaltB64) {
  // Use Argon2id for proper memory-hard key derivation via hash-wasm
  const saltBytes = base64ToBuf(deviceSaltB64);
  
  // Argon2id parameters: memory cost, iterations, parallelism
  const hashResult = await argon2id({
    password: passphrase,
    salt: saltBytes,
    parallelism: 1,
    iterations: 3,
    memorySize: 65536, // 64 MB
    hashLength: 32,
    outputType: 'binary'
  });
  
  // Import the hash as AES-GCM key
  const key = await crypto.subtle.importKey(
    'raw',
    hashResult,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
  
  return key;
}
async function genAESKeyRaw() {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  return raw;
}
function genIV() { return crypto.getRandomValues(new Uint8Array(12)); }
export async function sha256(data) {
  const buf = typeof data === 'string' ? utf8Encode(data) : data;
  const out = await crypto.subtle.digest('SHA-256', buf);
  return new Uint8Array(out);
}
export async function encryptItemPayload({ type, payload }, MK) {
  const ikRaw = await genAESKeyRaw();
  const IK = await crypto.subtle.importKey('raw', ikRaw, { name: 'AES-GCM' }, false, ['encrypt','decrypt']);
  const iv = genIV();
  const aad = await sha256(type || 'item');
  const pt = utf8Encode(JSON.stringify(payload || {}));
  const ct = await crypto.subtle.encrypt({ name:'AES-GCM', iv, additionalData: aad }, IK, pt);
  // wrap IK with MK
  const ikIv = genIV();
  const wrapped = await crypto.subtle.encrypt({ name:'AES-GCM', iv: ikIv, additionalData: aad }, MK, ikRaw);
  return {
    enc_blob: bufToBase64(ct),
    iv: bufToBase64(iv),
    wrapped_ik: bufToBase64(wrapped),
    ik_iv: bufToBase64(ikIv),
    aad_hash: bufToBase64(aad),
    version: 'v1'
  };
}
export async function decryptItemPayload(vaultItem, MK) {
  try {
    const aad = base64ToBuf(vaultItem.aad_hash);
    const ikIv = base64ToBuf(vaultItem.ik_iv);
    const wrapped = base64ToBuf(vaultItem.wrapped_ik);
    const ikRaw = await crypto.subtle.decrypt({ name:'AES-GCM', iv: ikIv, additionalData: aad }, MK, wrapped);
    const IK = await crypto.subtle.importKey('raw', ikRaw, { name: 'AES-GCM' }, false, ['encrypt','decrypt']);
    const iv = base64ToBuf(vaultItem.iv);
    const ct = base64ToBuf(vaultItem.enc_blob);
    const pt = await crypto.subtle.decrypt({ name:'AES-GCM', iv, additionalData: aad }, IK, ct);
    return JSON.parse(utf8Decode(pt));
  } catch (e) {
    console.error('decrypt failed', e);
    throw e;
  }
}
