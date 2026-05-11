"""
petaarti — Weather Service
Fetches real-time weather data for Dynamic Context Menus
"""
import httpx
from typing import Dict, Any, Optional
from app.config import settings


# Weather-to-menu mapping rules
WEATHER_RULES: Dict[str, Dict[str, Any]] = {
    "hot": {
        "boost_categories": ["Cold Beverages", "Ice Cream", "Smoothies", "Salads"],
        "demote_categories": ["Hot Beverages", "Soup"],
        "boost_tags": ["refreshing", "cold", "iced", "light"],
    },
    "cold": {
        "boost_categories": ["Hot Beverages", "Soup", "Hot Snacks"],
        "demote_categories": ["Ice Cream", "Cold Beverages"],
        "boost_tags": ["warm", "comfort", "hot", "spicy"],
    },
    "rainy": {
        "boost_categories": ["Hot Beverages", "Soup", "Fried Snacks", "Chai"],
        "demote_categories": ["Ice Cream", "Cold Beverages"],
        "boost_tags": ["comfort", "warm", "crispy", "indulgent"],
    },
    "pleasant": {
        "boost_categories": [],
        "demote_categories": [],
        "boost_tags": [],
    },
}

# Time-of-day rules
TIME_RULES: Dict[str, Dict[str, Any]] = {
    "morning": {  # 6 AM - 11 AM
        "boost_categories": ["Breakfast", "Hot Beverages", "Juice", "Smoothies"],
        "boost_tags": ["energizing", "light", "fresh"],
    },
    "afternoon": {  # 11 AM - 4 PM
        "boost_categories": ["Lunch", "Main Course", "Thali", "Rice Bowls"],
        "boost_tags": ["filling", "hearty", "satisfying"],
    },
    "evening": {  # 4 PM - 8 PM
        "boost_categories": ["Snacks", "Chai", "Coffee", "Light Bites"],
        "boost_tags": ["light", "crunchy", "refreshing"],
    },
    "night": {  # 8 PM - 6 AM
        "boost_categories": ["Dinner", "Main Course", "Desserts"],
        "boost_tags": ["comfort", "indulgent", "warm"],
    },
}


async def get_weather(lat: float, lon: float) -> Optional[Dict[str, Any]]:
    """Fetch current weather from OpenWeatherMap API."""
    if not settings.WEATHER_API_KEY:
        return None

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{settings.WEATHER_API_URL}/weather",
                params={
                    "lat": lat,
                    "lon": lon,
                    "appid": settings.WEATHER_API_KEY,
                    "units": "metric",
                },
                timeout=5.0,
            )
            response.raise_for_status()
            return response.json()
    except httpx.RequestError:
        return None


def classify_weather(weather_data: Optional[Dict[str, Any]]) -> str:
    """Classify weather into a simple category."""
    if not weather_data:
        return "pleasant"

    temp = weather_data.get("main", {}).get("temp", 25)
    weather_id = weather_data.get("weather", [{}])[0].get("id", 800)

    # Rain/drizzle/thunderstorm
    if 200 <= weather_id < 600:
        return "rainy"
    # Temperature-based
    if temp > 32:
        return "hot"
    if temp < 18:
        return "cold"
    return "pleasant"


def get_time_period(hour: int) -> str:
    """Get the time period from hour of day."""
    if 6 <= hour < 11:
        return "morning"
    elif 11 <= hour < 16:
        return "afternoon"
    elif 16 <= hour < 20:
        return "evening"
    else:
        return "night"
