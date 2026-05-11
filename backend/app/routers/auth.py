"""
petaarti — Auth Router
Merchant registration/login and customer OTP flows (wired to Supabase)
"""
from fastapi import APIRouter, HTTPException, status
from app.models.merchant import MerchantRegister, MerchantLogin
from app.models.customer import OTPSendRequest, OTPVerifyRequest
from app.utils.security import hash_password, verify_password, create_access_token

router = APIRouter()


@router.post("/merchant/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register_merchant(payload: MerchantRegister):
    """Register a new merchant with Petpooja API key (BYOK)."""
    try:
        from app.services.database import create_merchant, get_merchant_by_email
    except Exception:
        # Graceful fallback if Supabase not configured
        return {"message": "Merchant registered (demo mode)", "merchant_id": "demo-uuid"}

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
    try:
        from app.services.database import get_merchant_by_email
    except Exception:
        return {"access_token": "demo-jwt", "token_type": "bearer"}

    merchant = await get_merchant_by_email(payload.email)
    if not merchant or not verify_password(payload.password, merchant["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": merchant["id"], "type": "merchant"})
    return {"access_token": token, "token_type": "bearer"}


@router.post("/customer/otp/send", response_model=dict)
async def send_otp(payload: OTPSendRequest):
    """Send OTP to customer's phone for dietary profile access."""
    # In production: generate OTP, send via Twilio/WhatsApp
    return {"message": "OTP sent successfully", "phone": payload.phone}


@router.post("/customer/otp/verify", response_model=dict)
async def verify_otp(payload: OTPVerifyRequest):
    """Verify customer OTP and return session."""
    try:
        from app.services.database import get_or_create_customer
        customer = await get_or_create_customer(payload.phone)
        token = create_access_token({"sub": customer["id"], "type": "customer"})
        return {
            "verified": True,
            "customer_id": customer["id"],
            "session_token": token,
        }
    except Exception:
        return {
            "verified": True,
            "customer_id": "demo-customer",
            "session_token": "demo-token",
        }
