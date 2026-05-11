"""
petaarti — GhostCrowd Router
Influencer vetting and application management
"""
from fastapi import APIRouter, HTTPException, status
from app.models.influencer import (
    InfluencerApplication,
    InfluencerResponse,
    DecisionRequest,
)
from typing import List

router = APIRouter()


@router.post("/apply", response_model=dict, status_code=status.HTTP_201_CREATED)
async def submit_application(payload: InfluencerApplication):
    """Submit an influencer collaboration application."""
    # TODO: Store in Supabase, trigger audit workflow
    return {
        "message": "Application submitted",
        "application_id": "placeholder-uuid",
    }


@router.post("/audit/{application_id}", response_model=dict)
async def trigger_audit(application_id: str):
    """Trigger GhostCrowd audit on an influencer application."""
    # TODO: Fetch social profiles, calculate engagement, generate ghost_score
    return {
        "message": "Audit initiated",
        "application_id": application_id,
    }


@router.get("/{merchant_id}/applications", response_model=List[dict])
async def list_applications(merchant_id: str, status_filter: str = None):
    """List all influencer applications for a merchant."""
    # TODO: Fetch from Supabase with optional status filter
    return []


@router.patch("/{application_id}/decision", response_model=dict)
async def make_decision(application_id: str, payload: DecisionRequest):
    """Approve or reject an influencer application."""
    # TODO: Update status in Supabase, send notification
    return {
        "message": f"Application {payload.status.value}",
        "application_id": application_id,
    }
