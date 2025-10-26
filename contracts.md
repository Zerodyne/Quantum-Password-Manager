# API Contracts for Quantum-Pass (Phase 1)

Scope: Implement minimal Auth + Settings + Recovery Codes to back the current UI. All routes are prefixed with /api.

Base URL
- Frontend: uses process.env.REACT_APP_BACKEND_URL
- Backend: runs at 0.0.0.0:8001 (do not hardcode in code)

Collections
- users: { id: string (uuid), email: str, username: str, password_hash: str, biometrics_enabled: bool, qrng_enabled: bool, created_at: ISOString }
- recovery_codes: { user_id: string, code_hash: string, used: bool, created_at: ISOString }

Endpoints
1) POST /api/auth/register
   Request: { email: string, username: string, password: string, biometrics_enabled?: bool, qrng_enabled?: bool }
   Response: { id: string }
   Errors: 409 (email/username exists)

2) POST /api/auth/login
   Request: { user: string, password: string } // user can be email or username
   Response: { id: string }
   Errors: 401 (invalid credentials), 404 (user not found)

3) POST /api/auth/recovery-codes/generate
   Request: { user_id: string }
   Response: { codes: string[] } // 10 one-time codes, returned once upon generation

4) POST /api/auth/settings
   Request: { user_id: string, biometrics_enabled: boolean, qrng_enabled: boolean }
   Response: { ok: true }

Notes
- Password hashing: Argon2 via argon2-cffi; verify on login.
- Recovery codes: store Argon2 hashes in DB; send plaintext only in response of generation.
- Frontend already calls these endpoints from AuthPanel.jsx.
- Existing /api/ (hello) and /api/status* remain as-is.

Integration Plan
- Frontend AuthPanel is live and uses the above endpoints.
- No change to other mocked parts (waitlist, generator, settings preview) yet.
- After backend confirmed, we can extend to sessions/JWT, social logins, etc.
