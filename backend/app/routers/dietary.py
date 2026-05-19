"""
petaarti — Dietary Guardian Router
Allergy-safe menu filtering and KOT injection
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any
from pydantic import BaseModel
from app.services.database import get_customer_by_id, get_menu_items
from app.utils.security import get_current_customer

router = APIRouter()

class KotInjectPayload(BaseModel):
    merchant_id: str
    customer_id: str
    order_items: List[Dict[str, Any]]


@router.get("/filter/{merchant_id}", response_model=List[dict])
async def filter_menu_by_dietary(merchant_id: str, customer_id: str, current_customer: str = Depends(get_current_customer)):
    """Return menu filtered by customer's dietary profile (allergies/preferences)."""
    if customer_id != current_customer:
        raise HTTPException(status_code=403, detail="Not authorized to view this profile")
        
    try:
        customer = await get_customer_by_id(customer_id)
        menu = await get_menu_items(merchant_id, active_only=True)
        
        if not customer or not customer.get("allergies"):
            return menu # No allergies, return full menu
            
        customer_allergies = [a.lower() for a in customer.get("allergies", [])]
        
        safe_menu = []
        for item in menu:
            item_allergens = [a.lower() for a in item.get("allergens", [])]
            # Check for intersection
            if not any(allergy in item_allergens for allergy in customer_allergies):
                safe_menu.append(item)
                
        return safe_menu
    except Exception as e:
        print(f"Failed to filter menu: {e}")
        raise HTTPException(status_code=500, detail="Failed to filter menu by dietary profile")


@router.post("/kot-inject", response_model=dict)
async def inject_kot_alerts(payload: KotInjectPayload):
    """
    Append dietary modifiers to the Petpooja KOT payload.
    e.g., *** ALLERGY ALERT: CONTAINS DAIRY ***
    """
    try:
        try:
            customer = await get_customer_by_id(payload.customer_id)
        except Exception:
            customer = None
            
        if not customer or not customer.get("allergies"):
            return {
                "message": "No allergies found, items unchanged",
                "alerts": [],
                "modified_items": payload.order_items,
            }
            
        customer_allergies = [a.lower() for a in customer.get("allergies", [])]
        try:
            menu = await get_menu_items(payload.merchant_id, active_only=True)
        except Exception:
            menu = []
            
        menu_dict = {str(item.get("id")): item for item in menu}
        
        alerts_generated = []
        modified_items = []
        
        for order_item in payload.order_items:
            # We assume order_item contains an "id" matching a menu_item id. 
            # If not, it could use "petpooja_item_id".
            item_id = str(order_item.get("id", order_item.get("petpooja_item_id", "")))
            
            # Using petpooja_item_id lookup as fallback
            menu_item = menu_dict.get(item_id)
            if not menu_item:
                for mi in menu:
                    if str(mi.get("petpooja_item_id")) == item_id:
                        menu_item = mi
                        break
            
            modified_item = order_item.copy()
            
            if menu_item:
                item_allergens = [a.lower() for a in menu_item.get("allergens", [])]
                intersecting_allergens = [a for a in customer_allergies if a in item_allergens]
                
                if intersecting_allergens:
                    allergen_str = ", ".join(intersecting_allergens).upper()
                    alert_msg = f"*** ALLERGY ALERT: CONTAINS {allergen_str} ***"
                    
                    alerts_generated.append(f"Alert on {menu_item.get('name', 'Item')}: {allergen_str}")
                    
                    # Inject into a dietary_notes field
                    existing_notes = modified_item.get("dietary_notes", "")
                    modified_item["dietary_notes"] = f"{existing_notes} {alert_msg}".strip()
            
            modified_items.append(modified_item)
            
        return {
            "message": "KOT alerts injected" if alerts_generated else "No conflicting allergens found",
            "alerts": alerts_generated,
            "modified_items": modified_items,
        }
    except Exception as e:
        print(f"Failed to inject KOT alerts: {e}")
        raise HTTPException(status_code=500, detail="Failed to process KOT payload")
