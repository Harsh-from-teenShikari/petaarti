"""
petaarti — Auth Router
Merchant registration/login and customer OTP flows (wired to Supabase)
"""
from fastapi import APIRouter, HTTPException, status, Request
from app.models.merchant import MerchantRegister, MerchantLogin
from app.models.customer import OTPSendRequest, OTPVerifyRequest
from app.utils.security import hash_password, verify_password, create_access_token
from app.services.database import create_merchant, get_merchant_by_email, get_or_create_customer
from app.utils.rate_limit import limiter

router = APIRouter()

# Simple in-memory OTP store for demo/development purposes
_otp_store = {}


@router.post("/merchant/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register_merchant(payload: MerchantRegister):
    """Register a new merchant with Petpooja API key (BYOK)."""
    existing = await get_merchant_by_email(payload.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    merchant = await create_merchant({
        "cafe_name": payload.cafe_name,
        "owner_name": payload.owner_name,
        "email": payload.email,
        "phone": payload.phone,
        "password_hash": hash_password(payload.password),
        "petpooja_api_key": payload.petpooja_api_key,
        "petpooja_restaurant_id": payload.petpooja_restaurant_id,
    })

    token = create_access_token({"sub": merchant["id"], "type": "merchant"})
    return {
        "message": "Merchant registered successfully",
        "merchant_id": merchant["id"],
        "access_token": token,
        "token_type": "bearer",
    }


@router.post("/merchant/login", response_model=dict)
async def login_merchant(payload: MerchantLogin):
    """Authenticate merchant and return JWT."""
    merchant = await get_merchant_by_email(payload.email)
    if not merchant or not verify_password(payload.password, merchant["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": merchant["id"], "type": "merchant"})
    return {"access_token": token, "token_type": "bearer"}


@router.post("/customer/otp/send", response_model=dict)
@limiter.limit("3/minute")
async def send_otp(request: Request, payload: OTPSendRequest):
    """Send OTP to customer's phone for dietary profile access."""
    # In production: generate random OTP, send via Twilio/WhatsApp
    _otp_store[payload.phone] = "123456" # Hardcoded for demo, random in prod
    return {"message": "OTP sent successfully", "phone": payload.phone}


@router.post("/customer/otp/verify", response_model=dict)
async def verify_otp(payload: OTPVerifyRequest):
    """Verify customer OTP and return session."""
    expected = _otp_store.get(payload.phone)
    if not expected or expected != payload.otp:
        raise HTTPException(status_code=401, detail="Invalid OTP")
            
    customer = await get_or_create_customer(payload.phone)
    token = create_access_token({"sub": customer["id"], "type": "customer"})
    return {
        "verified": True,
        "customer_id": customer["id"],
        "session_token": token,
    }
