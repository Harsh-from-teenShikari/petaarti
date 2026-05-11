"""
petaarti — Customer Models
Pydantic schemas for customer profiles
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class OTPSendRequest(BaseModel):
    """Request to send OTP to a phone number."""
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{9,14}$")


class OTPVerifyRequest(BaseModel):
    """Request to verify OTP."""
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{9,14}$")
    otp: str = Field(..., min_length=4, max_length=6)


class CustomerProfile(BaseModel):
    """Customer dietary profile."""
    name: Optional[str] = None
    phone: str
    allergies: List[str] = Field(default_factory=list)
    preferences: List[str] = Field(default_factory=list)


class CustomerProfileUpdate(BaseModel):
    """Update customer dietary information."""
    name: Optional[str] = None
    allergies: Optional[List[str]] = None
    preferences: Optional[List[str]] = None


class CustomerResponse(BaseModel):
    """Customer data returned to the client."""
    id: str
    phone: str
    name: Optional[str]
    allergies: List[str]
    preferences: List[str]
    created_at: datetime
