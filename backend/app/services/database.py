"""
petaarti — Supabase Database Client
Central database operations for all backend services
"""
from supabase import create_client, Client
from app.config import settings
from typing import Optional

_client: Optional[Client] = None


def get_db() -> Client:
    """Get or create the Supabase client singleton."""
    global _client
    if _client is None:
        if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_KEY:
            raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_KEY must be set")
        _client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
    return _client


# ─── Merchant Operations ───

async def create_merchant(data: dict) -> dict:
    db = get_db()
    result = db.table("merchants").insert(data).execute()
    return result.data[0] if result.data else {}


async def get_merchant_by_email(email: str) -> Optional[dict]:
    db = get_db()
    result = db.table("merchants").select("*").eq("email", email).maybe_single().execute()
    return result.data


async def get_merchant_by_id(merchant_id: str) -> Optional[dict]:
    db = get_db()
    result = db.table("merchants").select("*").eq("id", merchant_id).maybe_single().execute()
    return result.data


# ─── Customer Operations ───

async def get_or_create_customer(phone: str) -> dict:
    db = get_db()
    existing = db.table("customers").select("*").eq("phone", phone).maybe_single().execute()
    if existing.data:
        return existing.data
    result = db.table("customers").insert({"phone": phone}).execute()
    return result.data[0] if result.data else {}


async def update_customer_profile(customer_id: str, data: dict) -> dict:
    db = get_db()
    result = db.table("customers").update(data).eq("id", customer_id).execute()
    return result.data[0] if result.data else {}


async def get_customer_by_id(customer_id: str) -> Optional[dict]:
    db = get_db()
    result = db.table("customers").select("*").eq("id", customer_id).maybe_single().execute()
    return result.data


# ─── Menu Operations ───

async def upsert_menu_items(merchant_id: str, items: list) -> int:
    db = get_db()
    for item in items:
        item["merchant_id"] = merchant_id
    result = db.table("menu_items").upsert(items, on_conflict="merchant_id,petpooja_item_id").execute()
    return len(result.data) if result.data else 0


async def get_menu_items(merchant_id: str, active_only: bool = True) -> list:
    db = get_db()
    query = db.table("menu_items").select("*").eq("merchant_id", merchant_id)
    if active_only:
        query = query.eq("is_active", True)
    result = query.order("category").execute()
    return result.data or []


async def update_menu_item(item_id: str, data: dict) -> dict:
    db = get_db()
    result = db.table("menu_items").update(data).eq("id", item_id).execute()
    return result.data[0] if result.data else {}


# ─── Influencer Operations ───

async def create_influencer_app(data: dict) -> dict:
    db = get_db()
    result = db.table("influencer_applications").insert(data).execute()
    return result.data[0] if result.data else {}


async def get_influencer_apps(merchant_id: str, status_filter: str = None) -> list:
    db = get_db()
    query = db.table("influencer_applications").select("*").eq("merchant_id", merchant_id)
    if status_filter:
        query = query.eq("status", status_filter)
    result = query.order("created_at", desc=True).execute()
    return result.data or []


async def get_influencer_app_by_id(app_id: str) -> Optional[dict]:
    db = get_db()
    result = db.table("influencer_applications").select("*").eq("id", app_id).maybe_single().execute()
    return result.data


async def update_influencer_app(app_id: str, data: dict) -> dict:
    db = get_db()
    result = db.table("influencer_applications").update(data).eq("id", app_id).execute()
    return result.data[0] if result.data else {}


# ─── Table Requests ───

async def create_table_request(data: dict) -> dict:
    db = get_db()
    result = db.table("table_requests").insert(data).execute()
    return result.data[0] if result.data else {}


async def get_active_table_requests(merchant_id: str) -> list:
    db = get_db()
    result = (
        db.table("table_requests").select("*")
        .eq("merchant_id", merchant_id)
        .in_("status", ["pending", "acknowledged"])
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


async def update_table_request(request_id: str, data: dict) -> dict:
    db = get_db()
    result = db.table("table_requests").update(data).eq("id", request_id).execute()
    return result.data[0] if result.data else {}
