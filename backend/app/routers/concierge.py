"""
petaarti — AI Concierge Router
Natural language food recommendations
"""
from fastapi import APIRouter, HTTPException
from app.models.menu import ConciergeQuery
from app.services.ai_concierge import get_recommendations
from app.services.database import get_menu_items, get_customer_by_id

router = APIRouter()

# Fallback demo menu if DB is empty
DEMO_MENU = [
    {"id": "1", "name": "Classic Margherita", "category": "Pizza", "price": 349, "taste_tags": ["cheesy", "herby"], "mood_tags": ["comfort"]},
    {"id": "2", "name": "Truffle Mushroom Pasta", "category": "Pasta", "price": 429, "taste_tags": ["creamy", "earthy"], "mood_tags": ["indulgent"]},
    {"id": "3", "name": "Avocado Poke Bowl", "category": "Bowls", "price": 389, "taste_tags": ["fresh", "light"], "mood_tags": ["refreshing", "healthy"]},
    {"id": "4", "name": "Spicy Thai Curry", "category": "Main Course", "price": 399, "taste_tags": ["spicy", "aromatic"], "mood_tags": ["adventurous", "warm"]},
    {"id": "5", "name": "Cold Brew Coffee", "category": "Beverages", "price": 199, "taste_tags": ["bitter", "smooth"], "mood_tags": ["energizing"]},
    {"id": "6", "name": "Matcha Latte", "category": "Beverages", "price": 249, "taste_tags": ["earthy", "sweet"], "mood_tags": ["calm"]},
    {"id": "7", "name": "Chocolate Lava Cake", "category": "Desserts", "price": 299, "taste_tags": ["rich", "sweet"], "mood_tags": ["indulgent"]},
    {"id": "8", "name": "Grilled Chicken Wrap", "category": "Wraps", "price": 329, "taste_tags": ["savory", "smoky"], "mood_tags": ["filling"]},
    {"id": "9", "name": "Paneer Tikka", "category": "Starters", "price": 279, "taste_tags": ["spicy", "smoky"], "mood_tags": ["comfort"]},
    {"id": "10", "name": "Fresh Lime Soda", "category": "Beverages", "price": 129, "taste_tags": ["tangy", "refreshing"], "mood_tags": ["refreshing"]},
]

@router.post("/query", response_model=dict)
async def query_concierge(payload: ConciergeQuery):
    """
    Process a natural language food query.
    Returns exactly 2 dish recommendations from the live, in-stock menu.
    """
    try:
        # 1. Fetch menu for merchant
        menu = await get_menu_items(payload.merchant_id, active_only=True)
        if not menu:
            menu = DEMO_MENU

        # 2. Fetch dietary constraints if customer is authenticated
        customer_dietary = None
        if payload.customer_id:
            customer = await get_customer_by_id(payload.customer_id)
            if customer:
                customer_dietary = {
                    "allergies": customer.get("allergies", []),
                    "preferences": customer.get("preferences", [])
                }

        # 3. Get recommendations from Gemini (or fallback)
        result = await get_recommendations(
            query=payload.query,
            menu_items=menu,
            customer_dietary=customer_dietary
        )
        
        return {
            "recommendations": result.get("recommendations", []),
            "reasoning": result.get("reasoning", "A perfect match for your vibe."),
            "query": payload.query,
        }
    except Exception as e:
        print(f"Concierge Error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get recommendations")
