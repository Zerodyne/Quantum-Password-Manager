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

# ===== Billing (Stripe) Placeholders =====
from fastapi.responses import JSONResponse

STRIPE_SECRET = os.environ.get("STRIPE_SECRET_KEY")


def stripe_not_configured():
    return JSONResponse(status_code=501, content={"detail": "Stripe not configured. Provide STRIPE_SECRET_KEY and price IDs."})

@api_router.post("/billing/checkout-session")
async def billing_checkout_session(payload: dict):
    if not STRIPE_SECRET:
        return stripe_not_configured()
    return JSONResponse(status_code=501, content={"detail": "Not implemented in demo. Awaiting Stripe keys."})

@api_router.post("/billing/customer-portal")
async def billing_customer_portal(payload: dict | None = None):
    if not STRIPE_SECRET:
        return stripe_not_configured()
    return JSONResponse(status_code=501, content={"detail": "Not implemented in demo. Awaiting Stripe keys."})

@api_router.get("/billing/upcoming-invoice")
async def billing_upcoming_invoice(plan_id: str, seats: int = 1, cadence: str = "monthly"):
    if not STRIPE_SECRET:
        return stripe_not_configured()
    return JSONResponse(status_code=501, content={"detail": "Not implemented in demo. Awaiting Stripe keys."})

@api_router.get("/billing/invoices")
async def billing_invoices(limit: int = 10):
    if not STRIPE_SECRET:
        return stripe_not_configured()
    return JSONResponse(status_code=501, content={"detail": "Not implemented in demo. Awaiting Stripe keys."})

@api_router.post("/billing/seat-update")
async def billing_seat_update(payload: dict):
    if not STRIPE_SECRET:
        return stripe_not_configured()
    return JSONResponse(status_code=501, content={"detail": "Not implemented in demo. Awaiting Stripe keys."})

@api_router.post("/billing/apply-coupon")
async def billing_apply_coupon(payload: dict):
    if not STRIPE_SECRET:
        return stripe_not_configured()
    return JSONResponse(status_code=501, content={"detail": "Not implemented in demo. Awaiting Stripe keys."})

@api_router.post("/billing/cancel")
async def billing_cancel(payload: dict | None = None):
    if not STRIPE_SECRET:
        return stripe_not_configured()
    return JSONResponse(status_code=501, content={"detail": "Not implemented in demo. Awaiting Stripe keys."})

@api_router.post("/billing/resume")
async def billing_resume(payload: dict | None = None):
    if not STRIPE_SECRET:
        return stripe_not_configured()
    return JSONResponse(status_code=501, content={"detail": "Not implemented in demo. Awaiting Stripe keys."})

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

# Include the router in the main app
app.include_router(api_router)

# ===== Encrypted Vault CRUD =====
from pydantic import BaseModel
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
