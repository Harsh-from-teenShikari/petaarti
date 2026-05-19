"""
petaarti — Table Calling Router
No-app QR-based table service requests
"""
from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends, Request
from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum
import httpx

from app.config import settings
from app.services.database import (
    create_table_request as db_create_table_request,
    get_active_table_requests,
    update_table_request as db_update_table_request
)
from app.utils.security import get_current_merchant
from app.utils.rate_limit import limiter

router = APIRouter()


class RequestType(str, Enum):
    WAITER = "waiter"
    WATER = "water"
    BILL = "bill"
    CUSTOM = "custom"


class RequestStatus(str, Enum):
    PENDING = "pending"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"


class TableRequest(BaseModel):
    merchant_id: str
    table_number: int = Field(..., gt=0)
    request_type: RequestType
    message: Optional[str] = None


class StatusUpdate(BaseModel):
    status: RequestStatus
    assigned_staff: Optional[str] = None


async def notify_n8n_webhook(payload: TableRequest):
    if not settings.N8N_WEBHOOK_BASE:
        return
    url = f"{settings.N8N_WEBHOOK_BASE.rstrip('/')}/petaarti-alerts"
    data = {
        "request_type": payload.request_type.value,
        "table_number": payload.table_number,
        "merchant_id": payload.merchant_id,
        "message": payload.message,
    }
    try:
        async with httpx.AsyncClient() as client:
            await client.post(url, json=data, timeout=5.0)
    except Exception as e:
        print(f"Failed to trigger n8n webhook: {e}")


@router.post("/request", response_model=dict, status_code=201)
@limiter.limit("5/minute")
async def create_table_request(request: Request, payload: TableRequest, background_tasks: BackgroundTasks):
    """Customer sends a table service request (waiter, water, bill)."""
    try:
        req_data = payload.model_dump()
        req_data["request_type"] = payload.request_type.value
        record = await db_create_table_request(req_data)
    except Exception as e:
        print(f"Failed to save table request: {e}")
        # In case Supabase isn't configured, we'll still proceed to the webhook for demo purposes
        record = {"id": "demo-uuid"}

    background_tasks.add_task(notify_n8n_webhook, payload)
    
    return {
        "message": "Request sent",
        "request_id": record.get("id", "demo-uuid"),
        "table_number": payload.table_number,
        "type": payload.request_type.value,
    }


@router.get("/{merchant_id}/active", response_model=List[dict])
async def get_active_requests(merchant_id: str, current_merchant: str = Depends(get_current_merchant)):
    """Get all active (pending/acknowledged) table requests for staff view."""
    if merchant_id != current_merchant:
        raise HTTPException(status_code=403, detail="Not authorized for this merchant")
    try:
        return await get_active_table_requests(merchant_id)
    except Exception:
        return []


@router.patch("/request/{request_id}/status", response_model=dict)
async def update_request_status(request_id: str, payload: StatusUpdate, current_merchant: str = Depends(get_current_merchant)):
    """Update the status of a table request (acknowledge/resolve)."""
    try:
        await db_update_table_request(request_id, {
            "status": payload.status.value,
            "assigned_staff": payload.assigned_staff
        })
    except Exception as e:
        print(f"Failed to update request status: {e}")
        # Fallback for demo
        pass

    return {
        "message": f"Request {payload.status.value}",
        "request_id": request_id,
    }
