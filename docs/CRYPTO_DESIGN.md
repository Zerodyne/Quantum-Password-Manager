# Crypto Design (QuantSafe MVP)

## Goals
- Zero-knowledge client model; server stores ciphertext only.
- Post-quantum readiness path while using well-supported primitives today.

## Primitives
- Payload encryption: AES-GCM-256, 12-byte IV
- Key wrap: AES-GCM-256, 12-byte IV
- MK derivation: Argon2id (t=3, m=64MB, p=1, salt=16B, hashLen=32)
- AAD: SHA-256 hash of metadata (default: item type)

## Key hierarchy
- Master Key (MK): derived per device using Argon2id(passphrase, device_salt)
- Item Key (IK): random 32 bytes per item, wraps payload; wrapped by MK with AES-GCM
- device_salt: 16B random, stored locally (never server-side)

## Data model (server)
- id, user_id, type, enc_blob (b64), iv (b64 12B), wrapped_ik (b64), ik_iv (b64 12B), aad_hash (b64), version, created_at, updated_at

## Workflows
1. Encrypt:
- Derive MK -> Generate IK -> AES-GCM encrypt payload with IK -> AES-GCM wrap IK with MK -> Upload fields + AAD hash

2. Decrypt:
- Derive MK -> AES-GCM unwrap IK using aad_hash and ik_iv -> AES-GCM decrypt enc_blob with iv

## Notes
- All encoding base64 for transport; hashing via WebCrypto
- Secret material zeroized from UI state when possible (future: SecureContext)
- Future PQC: introduce liboqs hybrid KEM for device-linking and share-wrapping; preserve payload format via versioning
