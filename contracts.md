# API Contracts for QuantSafe (Encrypted Vault + Billing)

Scope: Add Encrypted Vault CRUD using client‑side encryption and minimal server metadata. Keep Billing placeholders until Stripe keys are provided.

Base URL
- All backend routes prefixed with /api
- Frontend uses process.env.REACT_APP_BACKEND_URL

Collections
- users (existing)
- recovery_codes (existing)
- vault_items: {
  id: string (uuid),
  user_id: string,
  type: string,                   # e.g., password, wifi, card, crypto, notes
  enc_blob: string,               # base64 ciphertext
  iv: string,                     # base64 12 bytes
  wrapped_ik: string,             # base64 wrapped item key
  ik_iv: string,                  # base64 12 bytes for wrapping
  aad_hash: string,               # hex or base64 of SHA-256 of metadata used as AAD
  version: string,                # e.g., v1
  created_at: ISOString,
  updated_at: ISOString
}

Vault Endpoints (new)
1) POST /api/vault/items
   Request: {
     user_id: string,
     type: string,
     enc_blob: string,
     iv: string,
     wrapped_ik: string,
     ik_iv: string,
     aad_hash: string,
     version: string
   }
   Response: { id: string }

2) GET /api/vault/items
   Query: user_id: string, type?: string, limit?: number
   Response: { items: VaultItem[] }

3) GET /api/vault/items/{id}
   Response: VaultItem

4) PUT /api/vault/items/{id}
   Request: same fields as create (all ciphertext fields) + user_id
   Response: { ok: true }

5) DELETE /api/vault/items/{id}
   Query/body: user_id
   Response: { ok: true }

Notes
- Server NEVER stores plaintext. Only minimal non-sensitive fields (type, aad_hash, timestamps).
- Client computes AAD hash (SHA-256 over chosen metadata; default = type).
- Item keys (IK) are generated per item (32B), payload encrypted with AES‑GCM‑256 using 12B IV, AAD set to metadata hash bytes; IK is wrapped by MK using AES‑GCM with 12B IV; all values are base64 encoded for transport.

Crypto Choices (confirmed)
- Cipher: AES‑GCM‑256 (WebCrypto) for payload and key wrapping; 12-byte IV; 32-byte keys; AAD = hash of item metadata
- KDF: Argon2id wasm (timeCost=3, memory=64MB, parallelism=1, salt=16B, hashLen=32)
- Key model: device_salt per device (local), per‑item 16B salt via HKDF-Expand with MK if needed

Billing Endpoints (placeholders)
- /api/billing/* as previously documented; return 501 until Stripe keys provided.

Frontend Integration
- crypto/zk.js implements: deriveMK(password, deviceSalt), generateIK(), encryptItem({type,payload}, MK) -> {enc_blob, iv, wrapped_ik, ik_iv, aad_hash, version}
- services/vaultApi.js implements axios calls to the above endpoints with REACT_APP_BACKEND_URL
- VaultManager uses server when user is signed in; otherwise shows RequireAuth

Testing plan
- Backend tests (deep_testing_backend_v2): create/list/get/update/delete vault items; ensure plaintext never appears in payload.
- Frontend sanity: encrypt/decrypt roundtrip locally; create item -> list displays count; update item; delete item.
