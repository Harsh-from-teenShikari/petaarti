"""
petaarti — FastAPI Backend
Main application entry point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import auth, menu, dietary, concierge, ghostcrowd, table
from app.utils.rate_limit import limiter
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

app = FastAPI(
    title="petaarti API",
    description="Layer-two Micro-SaaS API for Petpooja POS — AI-driven cafe intelligence",
    version="0.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(menu.router, prefix="/api/menu", tags=["Menu"])
app.include_router(dietary.router, prefix="/api/dietary", tags=["Dietary Guardian"])
app.include_router(concierge.router, prefix="/api/concierge", tags=["AI Concierge"])
app.include_router(ghostcrowd.router, prefix="/api/ghostcrowd", tags=["GhostCrowd"])
app.include_router(table.router, prefix="/api/table", tags=["Table Calling"])


@app.get("/api/health", tags=["System"])
async def health_check():
    return {
        "status": "healthy",
        "service": "petaarti-api",
        "version": "0.1.0",
    }
