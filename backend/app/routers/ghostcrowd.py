"""
petaarti — GhostCrowd Router
Influencer vetting and application management
"""
from fastapi import APIRouter, HTTPException, status, BackgroundTasks
from app.models.influencer import (
    InfluencerApplication,
    InfluencerResponse,
    DecisionRequest,
    ApplicationStatus
)
from app.services.database import (
    create_influencer_app,
    get_influencer_apps,
    get_influencer_app_by_id,
    update_influencer_app
)
from app.services.ghostcrowd_audit import audit_influencer
from app.utils.security import get_current_merchant
from typing import List
from fastapi import Depends

router = APIRouter()


async def background_audit_runner(application_id: str, handle: str):
    try:
        report = await audit_influencer(handle)
        await update_influencer_app(application_id, {"audit_report": report})
    except Exception as e:
        print(f"GhostCrowd audit failed for {application_id}: {e}")


@router.post("/apply", response_model=dict, status_code=status.HTTP_201_CREATED)
async def submit_application(payload: InfluencerApplication, background_tasks: BackgroundTasks):
    """Submit an influencer collaboration application."""
    try:
        app_data = payload.model_dump()
        app_data["status"] = ApplicationStatus.PENDING.value
        record = await create_influencer_app(app_data)
        application_id = record.get("id", "demo-uuid")
    except Exception as e:
        print(f"Failed to submit application: {e}")
        application_id = "demo-uuid"
        
    # Trigger audit asynchronously
    if application_id != "demo-uuid":
        background_tasks.add_task(background_audit_runner, application_id, payload.instagram_handle)
    else:
        # Also run it for demo mode so we can see the audit service working
        background_tasks.add_task(background_audit_runner, "demo-uuid", payload.instagram_handle)
        
    return {
        "message": "Application submitted and audit initiated",
        "application_id": application_id,
    }


@router.post("/audit/{application_id}", response_model=dict)
async def trigger_audit(application_id: str):
    """Trigger GhostCrowd audit on an influencer application manually."""
    try:
        app_record = await get_influencer_app_by_id(application_id)
        if not app_record:
            raise HTTPException(status_code=404, detail="Application not found")
            
        report = await audit_influencer(app_record["instagram_handle"])
        await update_influencer_app(application_id, {"audit_report": report})
        
        return {
            "message": "Audit completed",
            "application_id": application_id,
            "report": report
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Failed to run audit manually: {e}")
        raise HTTPException(status_code=500, detail="Failed to run audit")


@router.get("/{merchant_id}/applications", response_model=List[dict])
async def list_applications(merchant_id: str, status_filter: str = None, current_merchant: str = Depends(get_current_merchant)):
    """List all influencer applications for a merchant."""
    if merchant_id != current_merchant:
        raise HTTPException(status_code=403, detail="Not authorized for this merchant")
    try:
        return await get_influencer_apps(merchant_id, status_filter)
    except Exception:
        return []


@router.patch("/{application_id}/decision", response_model=dict)
async def make_decision(application_id: str, payload: DecisionRequest, current_merchant: str = Depends(get_current_merchant)):
    """Approve or reject an influencer application."""
    try:
        await update_influencer_app(application_id, {
            "status": payload.status.value,
        })
        return {
            "message": f"Application {payload.status.value}",
            "application_id": application_id,
        }
    except Exception as e:
        print(f"Failed to record decision: {e}")
        raise HTTPException(status_code=500, detail="Failed to record decision")
