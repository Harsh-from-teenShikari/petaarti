"""
petaarti — GhostCrowd Audit Service
Mocks a smart Instagram scraper to calculate ghost scores
"""
import asyncio
import hashlib
import random
from typing import Dict, Any


async def audit_influencer(handle: str) -> Dict[str, Any]:
    """
    Mock an Instagram API scrape.
    Generates deterministic but realistic-looking data based on the handle string.
    """
    # Simulate network delay for scraping
    await asyncio.sleep(1.5)

    # Use the handle to seed our random deterministic generation
    # so the same handle always gets the same score
    seed = int(hashlib.md5(handle.encode("utf-8")).hexdigest()[:8], 16)
    random.seed(seed)

    # Generate follower count (10k to 500k)
    follower_count = random.randint(10000, 500000)

    # Engagement rate (0.5% to 8%)
    engagement_rate = round(random.uniform(0.005, 0.08), 4)

    # Fake follower percentage (5% to 60%)
    fake_follower_pct = round(random.uniform(0.05, 0.60), 4)

    # Calculate Ghost Score (0 to 100)
    # High fake followers + low engagement = high ghost score (bad)
    # Low fake followers + high engagement = low ghost score (good)
    base_score = (fake_follower_pct * 100)
    engagement_penalty = max(0, 5 - (engagement_rate * 100)) * 10 
    
    ghost_score = min(100, max(0, round(base_score + engagement_penalty, 1)))

    avg_likes = int(follower_count * engagement_rate * 0.95)
    avg_comments = int(follower_count * engagement_rate * 0.05)

    # Suspicious patterns logic
    suspicious_patterns = []
    if fake_follower_pct > 0.3:
        suspicious_patterns.append("High percentage of bot-like followers detected.")
    if engagement_rate < 0.015:
        suspicious_patterns.append("Unusually low engagement rate for this tier.")
    if ghost_score > 70:
        suspicious_patterns.append("Significant likelihood of purchased engagement.")

    return {
        "follower_count": follower_count,
        "engagement_rate": engagement_rate,
        "audience_geo": {
            "US": round(random.uniform(0.1, 0.4), 2),
            "IN": round(random.uniform(0.3, 0.7), 2),
            "UK": round(random.uniform(0.05, 0.15), 2)
        },
        "ghost_score": ghost_score,
        "fake_follower_pct": fake_follower_pct,
        "avg_likes": avg_likes,
        "avg_comments": avg_comments,
        "suspicious_patterns": suspicious_patterns
    }
