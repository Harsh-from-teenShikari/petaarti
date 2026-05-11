"""
petaarti — AI Concierge Service
Uses LLMs to turn customer moods into menu recommendations.
Supports Gemini, or falls back to keyword matching in demo mode.
"""
import json
import re
from app.config import settings
from typing import List, Dict, Optional


# ─── Keyword Fallback Engine (no API key needed) ───

MOOD_MAP = {
    "spicy": ["spicy", "hot", "chili", "masala"],
    "comfort": ["comfort", "warm", "cozy", "homely"],
    "light": ["light", "fresh", "healthy", "salad", "refreshing"],
    "indulgent": ["indulgent", "rich", "decadent", "chocolate", "creamy"],
    "energizing": ["energizing", "coffee", "matcha", "protein"],
    "adventurous": ["adventurous", "exotic", "thai", "fusion"],
    "sweet": ["sweet", "dessert", "cake", "sugar"],
    "calm": ["calm", "soothing", "tea", "herbal"],
}


def _keyword_match(query: str, menu_items: List[Dict]) -> List[Dict]:
    """Score items by mood keyword overlap — zero-API fallback."""
    query_lower = query.lower()
    scored = []

    for item in menu_items:
        score = 0
        tags = item.get("taste_tags", []) + item.get("mood_tags", [])
        name = item.get("name", "").lower()

        for mood, keywords in MOOD_MAP.items():
            if any(kw in query_lower for kw in keywords):
                if mood in [t.lower() for t in tags]:
                    score += 3
                if any(kw in name for kw in keywords):
                    score += 2

        # Boost items matching direct word overlap
        for word in query_lower.split():
            if len(word) > 3:
                if word in name:
                    score += 4
                if word in " ".join(tags).lower():
                    score += 2

        if score > 0:
            scored.append((score, item))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [item for _, item in scored[:2]] if scored else menu_items[:2]


def _build_reasoning(query: str, items: List[Dict]) -> str:
    """Generate a human-readable explanation."""
    names = " and ".join([i.get("name", "item") for i in items])
    return f"Based on your mood — \"{query}\" — I'd suggest {names}. A perfect pairing for right now."


# ─── LLM Engine (when API key is available) ───

async def _llm_recommend(query: str, menu_items: List[Dict], dietary: Optional[Dict]) -> Dict:
    """Use Gemini to get smart recommendations."""
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.LLM_API_KEY)

        menu_summary = [
            {
                "id": item.get("id", i),
                "name": item["name"],
                "category": item.get("category", ""),
                "taste_tags": item.get("taste_tags", []),
                "mood_tags": item.get("mood_tags", []),
                "price": item.get("price", 0),
            }
            for i, item in enumerate(menu_items)
        ]

        system_instruction = (
            "You are a premium AI food sommelier for a luxury cafe. "
            "Given the customer's mood and the menu, recommend exactly 2 items. "
            "Respond ONLY with valid JSON: {\"item_ids\": [id1, id2], \"reasoning\": \"...\"}"
            "Do not include markdown blocks like ```json around the response."
        )

        user_prompt = f"Customer mood: \"{query}\"\n\nMenu:\n{json.dumps(menu_summary, indent=2)}"
        if dietary:
            user_prompt += f"\n\nDietary restrictions: {json.dumps(dietary)}"

        # Default model if not specified, though settings.LLM_MODEL is preferred
        model_name = settings.LLM_MODEL if "gemini" in settings.LLM_MODEL else "gemini-1.5-flash"
        model = genai.GenerativeModel(model_name=model_name, system_instruction=system_instruction)
        
        response = model.generate_content(
            user_prompt,
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json",
            )
        )

        # Clean the response in case it has markdown wrapping
        text_content = response.text.strip()
        if text_content.startswith("```json"):
            text_content = re.sub(r"^```json|```$", "", text_content).strip()

        result = json.loads(text_content)
        rec_ids = [str(rid) for rid in result.get("item_ids", [])]
        rec_items = [item for item in menu_items if str(item.get("id", "")) in rec_ids]

        return {
            "recommendations": rec_items or menu_items[:2],
            "reasoning": result.get("reasoning", _build_reasoning(query, rec_items)),
        }

    except Exception as e:
        print(f"LLM fallback triggered: {e}")
        matches = _keyword_match(query, menu_items)
        return {
            "recommendations": matches,
            "reasoning": _build_reasoning(query, matches),
        }


# ─── Public API ───

async def get_recommendations(
    query: str,
    menu_items: List[Dict],
    customer_dietary: Optional[Dict] = None,
) -> Dict:
    """
    Main entry point — uses LLM if available, else keyword matching.
    """
    if not menu_items:
        return {"recommendations": [], "reasoning": "The menu appears to be empty."}

    if settings.LLM_API_KEY:
        return await _llm_recommend(query, menu_items, customer_dietary)

    # Demo mode — keyword matching
    matches = _keyword_match(query, menu_items)
    return {
        "recommendations": matches,
        "reasoning": _build_reasoning(query, matches),
    }
