"""
petaarti — Table Calling Router
No-app QR-based table service requests
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum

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


@router.post("/request", response_model=dict, status_code=201)
async def create_table_request(payload: TableRequest):
    """Customer sends a table service request (waiter, water, bill)."""
    # TODO: Store in Supabase, trigger n8n webhook for staff notification
    return {
        "message": "Request sent",
        "request_id": "placeholder-uuid",
        "table_number": payload.table_number,
        "type": payload.request_type.value,
    }


@router.get("/{merchant_id}/active", response_model=List[dict])
async def get_active_requests(merchant_id: str):
    """Get all active (pending/acknowledged) table requests for staff view."""
    # TODO: Fetch from Supabase
    return []


@router.patch("/request/{request_id}/status", response_model=dict)
async def update_request_status(request_id: str, payload: StatusUpdate):
    """Update the status of a table request (acknowledge/resolve)."""
    # TODO: Update in Supabase, notify customer
    return {
        "message": f"Request {payload.status.value}",
        "request_id": request_id,
    }
