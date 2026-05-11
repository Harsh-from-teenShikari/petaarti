"""
petaarti — Petpooja API Integration Service
Handles all communication with the Petpooja Merchant APIs (BYOK model)
"""
import httpx
from typing import Dict, List, Any, Optional
from app.config import settings


class PetpoojaService:
    """Service for interacting with Petpooja Merchant APIs."""

    def __init__(self, api_key: str, restaurant_id: str):
        self.api_key = api_key
        self.restaurant_id = restaurant_id
        self.base_url = settings.PETPOOJA_BASE_URL
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }

    async def validate_key(self) -> bool:
        """Validate the merchant's Petpooja API key."""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/v2/restaurants/{self.restaurant_id}",
                    headers=self.headers,
                    timeout=10.0,
                )
                return response.status_code == 200
        except httpx.RequestError:
            return False

    async def fetch_menu(self) -> List[Dict[str, Any]]:
        """Fetch the full menu from Petpooja."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/v2/restaurants/{self.restaurant_id}/menu",
                headers=self.headers,
                timeout=30.0,
            )
            response.raise_for_status()
            data = response.json()
            return data.get("items", [])

    async def fetch_inventory(self) -> List[Dict[str, Any]]:
        """Fetch current inventory/stock levels from Petpooja."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/v2/restaurants/{self.restaurant_id}/inventory",
                headers=self.headers,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json().get("inventory", [])

    async def submit_order(
        self, order_payload: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Submit an order to Petpooja with dietary modifiers injected."""
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/v2/restaurants/{self.restaurant_id}/orders",
                headers=self.headers,
                json=order_payload,
                timeout=15.0,
            )
            response.raise_for_status()
            return response.json()

    async def fetch_bill(self, table_number: int) -> Optional[Dict[str, Any]]:
        """Fetch the current bill for a table (for instant checkout)."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/v2/restaurants/{self.restaurant_id}/tables/{table_number}/bill",
                headers=self.headers,
                timeout=10.0,
            )
            if response.status_code == 404:
                return None
            response.raise_for_status()
            return response.json()
