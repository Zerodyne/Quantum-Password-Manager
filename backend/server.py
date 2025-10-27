from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

from argon2 import PasswordHasher
from fastapi import HTTPException, status
import secrets
import string


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Public user model for client consumption
class PublicUser(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    username: str
    biometrics_enabled: bool = False
    qrng_enabled: bool = False
    created_at: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    docs = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    # Convert ISO string timestamps back to datetime objects
    out: List[StatusCheck] = []
    for d in docs:
        ts = d.get("timestamp")
        if isinstance(ts, str):
            try:
                d["timestamp"] = datetime.fromisoformat(ts)
            except Exception:
                d["timestamp"] = datetime.now(timezone.utc)
        out.append(StatusCheck(**d))
    return out

# ===== Auth & Recovery Endpoints (Phase 1) =====
class RegisterRequest(BaseModel):
    email: str
    username: str
    password: str
    biometrics_enabled: bool = False
    qrng_enabled: bool = False

class LoginRequest(BaseModel):
    user: str  # email or username
    password: str

class SettingsRequest(BaseModel):
    user_id: str
    biometrics_enabled: bool
    qrng_enabled: bool

class RecoveryCodesRequest(BaseModel):
    user_id: str

ph = PasswordHasher()

async def get_user_by_email_or_username(identifier: str) -> Optional[dict]:
    return await db.users.find_one({"$or": [{"email": identifier}, {"username": identifier}]})

@api_router.post("/auth/register")
async def register(req: RegisterRequest):
    # Ensure email/username uniqueness
    exists = await db.users.find_one({"$or": [{"email": req.email}, {"username": req.username}]})
    if exists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email or username already exists")
    pwd_hash = ph.hash(req.password)
    user_doc = {
        "id": str(uuid.uuid4()),
        "email": req.email,
        "username": req.username,
        "password_hash": pwd_hash,
        "biometrics_enabled": bool(req.biometrics_enabled),
        "qrng_enabled": bool(req.qrng_enabled),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user_doc)
    return {"id": user_doc["id"]}

@api_router.post("/auth/login")
async def login(req: LoginRequest):
    user = await get_user_by_email_or_username(req.user)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    try:
        ph.verify(user["password_hash"], req.password)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    return {"id": user["id"]}

@api_router.post("/auth/settings")
async def update_settings(req: SettingsRequest):
    upd = {"$set": {
        "biometrics_enabled": bool(req.biometrics_enabled),
        "qrng_enabled": bool(req.qrng_enabled)
    }}
    res = await db.users.update_one({"id": req.user_id}, upd)
    if res.matched_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return {"ok": True}

@api_router.post("/auth/recovery-codes/generate")
async def generate_recovery(req: RecoveryCodesRequest):
    # Generate 10 codes of 10 chars (alnum)
    alphabet = string.ascii_uppercase + string.digits
    codes = ["".join(secrets.choice(alphabet) for _ in range(10)) for _ in range(10)]
    # store hashes
    await db.recovery_codes.delete_many({"user_id": req.user_id})
    docs = [{
        "user_id": req.user_id,
        "code_hash": ph.hash(code),
        "used": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    } for code in codes]
    if docs:
        await db.recovery_codes.insert_many(docs)
    return {"codes": codes}

# ===== Billing (Stripe) Integration =====
from fastapi.responses import JSONResponse
from fastapi import Request
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY")

# Define subscription packages (server-side only - prevents price manipulation)
SUBSCRIPTION_PACKAGES = {
    "free": {"name": "Free", "price": 0.0, "currency": "usd"},
    "pro": {"name": "Pro", "price": 9.99, "currency": "usd"},
    "family": {"name": "Family", "price": 19.99, "currency": "usd"},
    "team": {"name": "Team (per seat)", "price": 7.99, "currency": "usd"},
    "enterprise": {"name": "Enterprise", "price": 49.99, "currency": "usd"},
}

class CheckoutRequest(BaseModel):
    package_id: str
    origin_url: str
    seats: int = 1
    user_id: Optional[str] = None
    
@api_router.post("/billing/checkout-session", response_model=CheckoutSessionResponse)
async def billing_checkout_session(request: CheckoutRequest):
    if not STRIPE_API_KEY:
        raise HTTPException(status_code=501, detail="Stripe not configured")
    
    # Validate package
    if request.package_id not in SUBSCRIPTION_PACKAGES:
        raise HTTPException(status_code=400, detail="Invalid package ID")
    
    package = SUBSCRIPTION_PACKAGES[request.package_id]
    
    # Free plan doesn't need checkout
    if package["price"] == 0:
        return {"url": request.origin_url, "session_id": "free"}
    
    # Calculate amount
    amount = package["price"] * request.seats
    
    # Build success/cancel URLs from frontend origin
    success_url = f"{request.origin_url}/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{request.origin_url}/subscribe"
    
    # Initialize Stripe
    webhook_url = f"{request.origin_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Create checkout request
    checkout_req = CheckoutSessionRequest(
        amount=float(amount),
        currency=package["currency"],
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "package_id": request.package_id,
            "user_id": request.user_id or "guest",
            "seats": str(request.seats),
        }
    )
    
    # Create checkout session
    session = await stripe_checkout.create_checkout_session(checkout_req)
    
    # Store transaction in database
    transaction = {
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "user_id": request.user_id or "guest",
        "package_id": request.package_id,
        "amount": float(amount),
        "currency": package["currency"],
        "seats": request.seats,
        "payment_status": "pending",
        "status": "initiated",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "metadata": checkout_req.metadata,
    }
    await db.payment_transactions.insert_one(transaction)
    
    return session

@api_router.get("/billing/checkout/status/{session_id}")
async def checkout_status(session_id: str):
    if not STRIPE_API_KEY:
        raise HTTPException(status_code=501, detail="Stripe not configured")
    
    # Special case for free plan
    if session_id == "free":
        return {"status": "complete", "payment_status": "not_required"}
    
    # Initialize Stripe
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    
    # Get status from Stripe
    status_response = await stripe_checkout.get_checkout_status(session_id)
    
    # Update database transaction
    transaction = await db.payment_transactions.find_one({"session_id": session_id})
    if transaction and transaction["payment_status"] != "paid":
        # Only update once per successful payment
        if status_response.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                {"$set": {
                    "payment_status": status_response.payment_status,
                    "status": status_response.status,
                    "amount_total": status_response.amount_total,
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                }}
            )
    
    return status_response

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    if not STRIPE_API_KEY:
        raise HTTPException(status_code=501, detail="Stripe not configured")
    
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    # Initialize Stripe
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    
    # Handle webhook
    webhook_response = await stripe_checkout.handle_webhook(body, signature)
    
    # Update transaction based on webhook event
    if webhook_response.session_id:
        await db.payment_transactions.update_one(
            {"session_id": webhook_response.session_id},
            {"$set": {
                "payment_status": webhook_response.payment_status,
                "webhook_event_type": webhook_response.event_type,
                "webhook_event_id": webhook_response.event_id,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }}
        )
    
    return {"received": True}

@api_router.post("/billing/customer-portal")
async def billing_customer_portal(payload: dict | None = None):
    # Customer portal would require Stripe Customer Portal setup
    return JSONResponse(status_code=501, content={"detail": "Customer portal requires additional Stripe setup"})

@api_router.get("/billing/upcoming-invoice")
async def billing_upcoming_invoice(plan_id: str, seats: int = 1, cadence: str = "monthly"):
    if plan_id in SUBSCRIPTION_PACKAGES:
        package = SUBSCRIPTION_PACKAGES[plan_id]
        amount = package["price"] * seats
        return {"amount": amount, "currency": package["currency"], "seats": seats}
    return JSONResponse(status_code=404, content={"detail": "Package not found"})

@api_router.get("/billing/invoices")
async def billing_invoices(limit: int = 10):
    # Return transaction history from database
    transactions = await db.payment_transactions.find(
        {"payment_status": "paid"},
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(length=limit)
    return {"invoices": transactions}

@api_router.post("/billing/seat-update")
async def billing_seat_update(payload: dict):
    return JSONResponse(status_code=501, content={"detail": "Seat update requires subscription management"})

@api_router.post("/billing/apply-coupon")
async def billing_apply_coupon(payload: dict):
    return JSONResponse(status_code=501, content={"detail": "Coupon system not implemented"})

@api_router.post("/billing/cancel")
async def billing_cancel(payload: dict | None = None):
    return JSONResponse(status_code=501, content={"detail": "Cancellation requires subscription management"})

@api_router.post("/billing/resume")
async def billing_resume(payload: dict | None = None):
    return JSONResponse(status_code=501, content={"detail": "Resume requires subscription management"})

@api_router.get("/auth/user/{user_id}", response_model=PublicUser)
async def get_user_public(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    # Ensure created_at is a string
    ca = user.get("created_at")
    if isinstance(ca, datetime):
        user["created_at"] = ca.isoformat()
    return PublicUser(**user)

# ===== Encrypted Vault CRUD =====
from typing import Optional, Dict

class VaultItemIn(BaseModel):
    user_id: str
    type: str
    enc_blob: str
    iv: str
    wrapped_ik: str
    ik_iv: str
    aad_hash: str
    version: str

class VaultItemOut(BaseModel):
    id: str
    user_id: str
    type: str
    enc_blob: str
    iv: str
    wrapped_ik: str
    ik_iv: str
    aad_hash: str
    version: str
    created_at: str
    updated_at: str

class DeleteReq(BaseModel):
    user_id: str

@api_router.post("/vault/items")
async def create_vault_item(item: VaultItemIn):
    doc = item.model_dump()
    doc["id"] = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    doc["created_at"] = now
    doc["updated_at"] = now
    await db.vault_items.insert_one(doc)
    return {"id": doc["id"]}

@api_router.get("/vault/items")
async def list_vault_items(user_id: str, type: Optional[str] = None, limit: int = 100):
    q: Dict[str, str] = {"user_id": user_id}
    if type:
        q["type"] = type
    docs = await db.vault_items.find(q, {"_id": 0}).sort("updated_at", -1).limit(min(limit, 1000)).to_list(length=min(limit, 1000))
    return {"items": docs}

@api_router.get("/vault/items/{item_id}")
async def get_vault_item(item_id: str):
    doc = await db.vault_items.find_one({"id": item_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return doc

@api_router.put("/vault/items/{item_id}")
async def update_vault_item(item_id: str, item: VaultItemIn):
    existing = await db.vault_items.find_one({"id": item_id})
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    if existing.get("user_id") != item.user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
    patch = item.model_dump()
    patch["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.vault_items.update_one({"id": item_id}, {"$set": patch})
    return {"ok": True}

@api_router.delete("/vault/items/{item_id}")
async def delete_vault_item(item_id: str, body: DeleteReq):
    existing = await db.vault_items.find_one({"id": item_id})
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    if existing.get("user_id") != body.user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
    await db.vault_items.delete_one({"id": item_id})
    return {"ok": True}

# Include the router in the main app
app.include_router(api_router)


app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
