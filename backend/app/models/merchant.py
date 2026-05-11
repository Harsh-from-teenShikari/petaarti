"""
petaarti — Merchant Models
Pydantic schemas for merchant data
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, Any
from datetime import datetime
from enum import Enum


class SubscriptionTier(str, Enum):
    FREE = "free"
    PRO = "pro"
    ENTERPRISE = "enterprise"


class MerchantRegister(BaseModel):
    """Merchant registration payload."""
    cafe_name: str = Field(..., min_length=2, max_length=100)
    owner_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{9,14}$")
    password: str = Field(..., min_length=8)
    petpooja_api_key: str = Field(..., min_length=10)
    petpooja_restaurant_id: str


class MerchantLogin(BaseModel):
    """Merchant login payload."""
    email: EmailStr
    password: str


class MerchantResponse(BaseModel):
    """Merchant data returned to the client."""
    id: str
    cafe_name: str
    owner_name: str
    email: str
    phone: str
    subscription_tier: SubscriptionTier
    settings: Optional[Dict[str, Any]] = None
    created_at: datetime


class MerchantUpdate(BaseModel):
    """Merchant profile update."""
    cafe_name: Optional[str] = None
    owner_name: Optional[str] = None
    phone: Optional[str] = None
    settings: Optional[Dict[str, Any]] = None
