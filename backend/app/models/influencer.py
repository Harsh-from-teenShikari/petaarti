"""
petaarti — Influencer Models
Pydantic schemas for GhostCrowd influencer vetting
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, Any
from datetime import datetime
from enum import Enum


class ApplicationStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class InfluencerApplication(BaseModel):
    """Influencer collaboration application."""
    merchant_id: str
    name: str = Field(..., min_length=2)
    email: EmailStr
    instagram_handle: str = Field(..., pattern=r"^@?[\w.]{1,30}$")
    youtube_handle: Optional[str] = None
    message: Optional[str] = None


class AuditReport(BaseModel):
    """GhostCrowd audit results."""
    follower_count: int
    engagement_rate: float
    audience_geo: Dict[str, float]
    ghost_score: float = Field(..., ge=0, le=100)
    fake_follower_pct: float
    avg_likes: float
    avg_comments: float
    suspicious_patterns: list[str] = Field(default_factory=list)


class InfluencerResponse(BaseModel):
    """Influencer application with audit data."""
    id: str
    merchant_id: str
    name: str
    email: str
    instagram_handle: str
    youtube_handle: Optional[str]
    follower_count: Optional[int]
    engagement_rate: Optional[float]
    ghost_score: Optional[float]
    status: ApplicationStatus
    audit_report: Optional[Dict[str, Any]]
    created_at: datetime


class DecisionRequest(BaseModel):
    """Merchant decision on an influencer application."""
    status: ApplicationStatus
    note: Optional[str] = None
