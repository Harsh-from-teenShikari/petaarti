"""
petaarti — Influencer Audit Service
Automated social media auditing for GhostCrowd
"""
from typing import Dict, Any, List, Optional
import httpx
import math


def calculate_engagement_rate(
    followers: int, avg_likes: float, avg_comments: float
) -> float:
    """Calculate the engagement rate as a percentage."""
    if followers == 0:
        return 0.0
    return round(((avg_likes + avg_comments) / followers) * 100, 2)


def calculate_ghost_score(
    engagement_rate: float,
    follower_count: int,
    avg_likes: float,
    avg_comments: float,
    audience_local_pct: float,
) -> float:
    """
    Calculate GhostCrowd score (0-100, higher = more genuine).

    Factors:
    - Engagement rate vs follower count (expected decline with scale)
    - Like-to-comment ratio (bots tend to only like)
    - Local audience percentage (food bloggers need local reach)
    """
    score = 50.0  # Start at neutral

    # Engagement rate scoring
    if follower_count < 10000:
        expected_er = 4.0
    elif follower_count < 50000:
        expected_er = 2.5
    elif follower_count < 100000:
        expected_er = 1.5
    else:
        expected_er = 1.0

    er_ratio = engagement_rate / expected_er if expected_er > 0 else 0
    if er_ratio > 0.8:
        score += 15
    elif er_ratio > 0.5:
        score += 8
    elif er_ratio < 0.2:
        score -= 20  # Suspiciously low
    elif er_ratio > 3.0:
        score -= 10  # Suspiciously high (bought engagement)

    # Like-to-comment ratio
    if avg_likes > 0:
        lcr = avg_comments / avg_likes
        if 0.02 < lcr < 0.15:
            score += 10  # Healthy ratio
        elif lcr < 0.005:
            score -= 15  # Likely bot likes
        elif lcr > 0.5:
            score -= 5  # Unusual, possibly engagement pods

    # Local audience
    if audience_local_pct > 40:
        score += 15
    elif audience_local_pct > 20:
        score += 8
    elif audience_local_pct < 5:
        score -= 20  # Food blogger with no local audience = useless

    # Follower count sanity
    if follower_count > 1000000:
        score -= 5  # Mega-influencers rarely benefit local cafes

    return max(0, min(100, round(score, 1)))


def detect_suspicious_patterns(
    engagement_rate: float,
    follower_count: int,
    avg_likes: float,
    avg_comments: float,
) -> List[str]:
    """Detect suspicious patterns that indicate fake influence."""
    patterns = []

    # Perfect engagement (likely bought)
    if engagement_rate > 15:
        patterns.append("Abnormally high engagement rate — possible bought engagement")

    # Very low engagement with high followers
    if follower_count > 50000 and engagement_rate < 0.3:
        patterns.append("Very low engagement for follower count — possible fake followers")

    # Almost no comments (bot-like)
    if avg_likes > 100 and avg_comments < 2:
        patterns.append("Extremely low comment-to-like ratio — possible bot activity")

    # Suspiciously round numbers
    if follower_count > 0 and follower_count % 1000 == 0:
        patterns.append("Suspiciously round follower count")

    return patterns


async def audit_influencer(
    instagram_handle: str,
    follower_count: int,
    avg_likes: float,
    avg_comments: float,
    audience_geo: Dict[str, float],
) -> Dict[str, Any]:
    """
    Run a full GhostCrowd audit on an influencer.
    Returns the complete audit report.
    """
    engagement_rate = calculate_engagement_rate(
        follower_count, avg_likes, avg_comments
    )

    local_pct = max(audience_geo.values()) if audience_geo else 0

    ghost_score = calculate_ghost_score(
        engagement_rate, follower_count, avg_likes, avg_comments, local_pct
    )

    suspicious = detect_suspicious_patterns(
        engagement_rate, follower_count, avg_likes, avg_comments
    )

    fake_pct = max(0, min(100, round(100 - ghost_score, 1)))

    return {
        "follower_count": follower_count,
        "engagement_rate": engagement_rate,
        "audience_geo": audience_geo,
        "ghost_score": ghost_score,
        "fake_follower_pct": fake_pct,
        "avg_likes": avg_likes,
        "avg_comments": avg_comments,
        "suspicious_patterns": suspicious,
        "recommendation": "approve" if ghost_score >= 60 else "reject",
    }
