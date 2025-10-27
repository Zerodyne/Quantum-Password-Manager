# SECURITY POLICY (QuantSafe)

## Supported versions
This is an MVP under active development. Security features are being implemented iteratively. Critical patches will be backported when applicable.

## Contact
security@quantsafe.example (placeholder). Do not submit secrets in tickets.

## Threat model (MVP)
- Attacker may control the server and network. Client-side zero-knowledge encryption ensures only ciphertext is stored server-side.
- Device compromise is out-of-scope for v1; mitigations include optional biometrics and re-auth gates.
- Secrets never logged. Keys never leave device.

## Crypto guarantees (MVP)
- AES-GCM-256 with 12-byte IVs for payload and key-wrap
- Key derivation: Argon2id (t=3, m=64MB, p=1, salt=16B) to derive MK
- Per-item keys (IK) wrapped by MK (AES-GCM). AAD = metadata hash

## Reporting vulnerabilities
Please provide:
- Affected component and version/commit
- POC steps
- Expected vs actual behavior
- Impact assessment

## Hardening roadmap
- CSP, SRI, dependency pinning
- Content isolation and strict CORS
- Code-sign releases; integrity verification
- Automatic secret scanning in CI (gitleaks)
- Unit/integration tests for crypto flows
- SECURITY reviews and external audits
