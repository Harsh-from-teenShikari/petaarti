"""
petaarti — Menu Router
Menu sync, retrieval, and metadata management
"""
from fastapi import APIRouter, HTTPException, status
from app.models.menu import (
    MenuItemResponse,
    MenuMetadataUpdate,
    MenuSyncRequest,
)
from typing import List

router = APIRouter()


@router.post("/sync", response_model=dict)
async def sync_menu(payload: MenuSyncRequest):
    """Pull and sync the full menu from Petpooja API."""
    # TODO: Fetch menu from Petpooja, upsert into Supabase
    return {
        "message": "Menu sync initiated",
        "merchant_id": payload.merchant_id,
        "items_synced": 0,
    }


@router.get("/{merchant_id}", response_model=List[dict])
async def get_menu(merchant_id: str):
    """Get the live menu with stock status for a merchant."""
    # TODO: Fetch from Supabase with current stock
    return []


@router.patch("/items/{item_id}/metadata", response_model=dict)
async def update_item_metadata(item_id: str, payload: MenuMetadataUpdate):
    """Update ingredient tags, mood mappings, and other metadata on a menu item."""
    # TODO: Update in Supabase
    return {"message": "Metadata updated", "item_id": item_id}


@router.get("/{merchant_id}/contextual", response_model=List[dict])
async def get_contextual_menu(merchant_id: str, lat: float = 0, lon: float = 0):
    """Get weather + time-adjusted menu with dynamic promotions."""
    # TODO: Fetch weather, apply context rules, return reordered menu
    return []
