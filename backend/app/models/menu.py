"""
petaarti — Menu Models
Pydantic schemas for menu items and metadata
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class StockStatus(str, Enum):
    IN_STOCK = "in_stock"
    LOW_STOCK = "low_stock"
    OUT_OF_STOCK = "out_of_stock"


class MarginTier(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class MenuItemBase(BaseModel):
    """Base menu item fields."""
    name: str
    category: str
    price: float = Field(..., gt=0)
    ingredients: List[str] = Field(default_factory=list)
    allergens: List[str] = Field(default_factory=list)
    taste_tags: List[str] = Field(default_factory=list)
    mood_tags: List[str] = Field(default_factory=list)
    margin_tier: MarginTier = MarginTier.MEDIUM
    image_url: Optional[str] = None


class MenuItemCreate(MenuItemBase):
    """Create a new menu item."""
    petpooja_item_id: str
    merchant_id: str


class MenuItemResponse(MenuItemBase):
    """Menu item returned to the client."""
    id: str
    merchant_id: str
    petpooja_item_id: str
    stock_status: StockStatus
    expiry_proximity: Optional[int] = None
    is_active: bool
    last_synced_at: Optional[datetime] = None


class MenuMetadataUpdate(BaseModel):
    """Update metadata tags on a menu item."""
    ingredients: Optional[List[str]] = None
    allergens: Optional[List[str]] = None
    taste_tags: Optional[List[str]] = None
    mood_tags: Optional[List[str]] = None
    margin_tier: Optional[MarginTier] = None
    image_url: Optional[str] = None


class MenuSyncRequest(BaseModel):
    """Request to sync menu from Petpooja."""
    merchant_id: str


class ConciergeQuery(BaseModel):
    """Natural language food query."""
    merchant_id: str
    customer_id: Optional[str] = None
    query: str = Field(..., min_length=3, max_length=500)


class ConciergeResponse(BaseModel):
    """AI concierge recommendation."""
    recommendations: List[MenuItemResponse]
    reasoning: str
