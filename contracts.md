# API Contracts for QuantSafe (Phase 1+Billing)

Scope: Implement Auth + Settings + Recovery Codes (done). Add Billing endpoints for Stripe (pending keys). All routes are prefixed with /api.

Base URL
- Frontend: uses process.env.REACT_APP_BACKEND_URL
- Backend: runs at 0.0.0.0:8001 (do not hardcode)

Collections
- users: { id: string, email: str, username: str, password_hash: str, biometrics_enabled: bool, qrng_enabled: bool, created_at: ISOString, provider?: string, provider_ids?: object, avatar?: string, email_verified?: bool, name?: string }
- recovery_codes: { user_id: string, code_hash: string, used: bool, created_at: ISOString }
- subscriptions (future): { user_id, stripe_customer_id, plan_id, status, seats, current_period_end, trial_end, default_payment_method, add_ons: [], invoices: [stripe_invoice_id], portal_url_cache?, created_at }

Auth Endpoints (implemented)
- POST /api/auth/register { email, username, password, biometrics_enabled?, qrng_enabled? } -> { id }
- POST /api/auth/login { user, password } -> { id }
- POST /api/auth/settings { user_id, biometrics_enabled, qrng_enabled } -> { ok: true }
- POST /api/auth/recovery-codes/generate { user_id } -> { codes: string[] }
- GET /api/auth/user/{user_id} -> Public user profile

Billing Endpoints (to implement with Stripe)
1) POST /api/billing/checkout-session
   Body: { plan_id: 'free'|'pro'|'family'|'team'|'enterprise', seats?: number, promo_code?: string, billing_email?: string, cadence?: 'monthly'|'annual' }
   Response: { url: string } (Stripe Checkout URL). Frontend will window.location = url.

2) POST /api/billing/customer-portal
   Body: { user_id?: string }
   Response: { url: string } (Stripe customer portal URL)

3) GET /api/billing/upcoming-invoice
   Query: { plan_id, seats?, cadence? }
   Response: { amount_due: number, currency: string, next_payment_attempt?: ISOString, lines: any[] }

4) GET /api/billing/invoices
   Query: { limit?: number }
   Response: { invoices: Array<{ id, amount_paid, currency, status, hosted_invoice_url, created }> }

5) POST /api/billing/seat-update
   Body: { delta: number } -> increases/decreases seats (team/family). Returns proration preview.

6) POST /api/billing/apply-coupon
   Body: { promo_code } -> { valid: boolean, discount?: number }

7) POST /api/billing/webhook
   Raw body; Headers include Stripe-Signature. Handles events:
   - checkout.session.completed -> activate subscription, set plan/status, seats, current_period_end
   - invoice.payment_succeeded -> record invoice
   - invoice.payment_failed -> set status past_due, enqueue dunning notice
   - customer.subscription.updated -> status changes (trialing, active, canceled, past_due)
   - customer.subscription.deleted -> set canceled
   Responds 200 on success.

8) POST /api/billing/cancel
   Body: { at_period_end?: boolean } -> cancels sub; updates status

9) POST /api/billing/resume
   -> resumes/creates subscription per latest plan

Environment Variables (Stripe)
- STRIPE_SECRET_KEY: sk_test_...
- STRIPE_PUBLISHABLE_KEY: pk_test_...
- STRIPE_WEBHOOK_SECRET: whsec_...
- STRIPE_PRICE_PRO_MONTHLY, STRIPE_PRICE_PRO_ANNUAL
- STRIPE_PRICE_FAMILY_MONTHLY, STRIPE_PRICE_FAMILY_ANNUAL
- STRIPE_PRICE_TEAM_MONTHLY, STRIPE_PRICE_TEAM_ANNUAL
- STRIPE_BILLING_PORTAL_RETURN_URL
- STRIPE_CHECKOUT_SUCCESS_URL, STRIPE_CHECKOUT_CANCEL_URL

Frontend ↔ Backend Integration
- ProfilePage billing actions call:
  - POST /api/billing/checkout-session (redirect)
  - POST /api/billing/customer-portal (open portal)
  - GET /api/billing/upcoming-invoice (preview)
  - GET /api/billing/invoices (history)
  - POST /api/billing/cancel / resume
  - POST /api/billing/seat-update

Notes
- Until keys are provided, billing calls are mocked on frontend and backend endpoints will return 501/placeholder.
- After enabling Stripe, switch ProfilePage handlers to use returned redirect URLs.
