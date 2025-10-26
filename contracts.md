# API Contracts for QuantSafe (Phase 1)

Scope: Implement minimal Auth + Settings + Recovery Codes to back the current UI. All routes are prefixed with /api.

Base URL
- Frontend: uses process.env.REACT_APP_BACKEND_URL
- Backend: runs at 0.0.0.0:8001 (do not hardcode in code)

Collections
- users: { id: string (uuid), email: str, username: str, password_hash: str, biometrics_enabled: bool, qrng_enabled: bool, created_at: ISOString, provider?: string, provider_ids?: object, avatar?: string, email_verified?: bool, name?: string }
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

OAuth (Phase 2 - Managed Auth)
- Session model: HTTP-only cookie JWT
- Extended fields: avatar, email_verified, provider_ids, name
- Callback routes planned: /api/auth/oauth/google/callback, /microsoft/callback, /apple/callback
