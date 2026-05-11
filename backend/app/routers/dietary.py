"""
petaarti — Dietary Guardian Router
Allergy-safe menu filtering and KOT injection
"""
from fastapi import APIRouter, HTTPException
from typing import List

router = APIRouter()


@router.get("/filter/{merchant_id}", response_model=List[dict])
async def filter_menu_by_dietary(merchant_id: str, customer_id: str):
    """Return menu filtered by customer's dietary profile (allergies/preferences)."""
    # TODO: Fetch customer allergies, cross-reference with menu ingredients
    return []


@router.post("/kot-inject", response_model=dict)
async def inject_kot_alerts(
    merchant_id: str,
    customer_id: str,
    order_items: List[dict],
):
    """
    Append dietary modifiers to the Petpooja KOT payload.
    e.g., *** ALLERGY ALERT: NO DAIRY ***
    """
    # TODO: Check customer profile, generate alerts, inject into order
    return {
        "message": "KOT alerts injected",
        "alerts": [],
        "modified_items": [],
    }
