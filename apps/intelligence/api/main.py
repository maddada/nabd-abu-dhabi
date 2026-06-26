"""FastAPI routes for Nabd Abu Dhabi intelligence engine."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from api.copilot import NabdCopilot, is_configured
from engine.loader import get_loader, normalize_district
from engine.mode1_district_brief import generate_district_brief
from engine.mode2_community_pulse import generate_community_pulse
from engine.mode3_deal_memo import generate_deal_memo
from engine.mode4_site_finder import VALID_FACILITY_TYPES, generate_site_finder
from engine.mode5_tradeoff import generate_tradeoff

_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(_ENV_PATH)

app = FastAPI(title="Nabd Abu Dhabi", version="1.0.0")

get_loader()

class DistrictRequest(BaseModel):
    district: str


class DealMemoRequest(BaseModel):
    district: str
    asset_type: Optional[str] = None
    investor_type: Optional[str] = None


class SiteFinderRequest(BaseModel):
    district: str
    facility_type: str


class TradeoffRequest(BaseModel):
    district: str
    option_a: str
    option_b: str


class ChatMessage(BaseModel):
    role: str = Field(description="user or assistant")
    content: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, description="Natural language question for Nabd")
    history: Optional[list[ChatMessage]] = None


def _validate_district(district: str) -> str:
    try:
        return normalize_district(district)
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail={"error": str(exc), "district": district},
        ) from exc


@app.get("/health")
def health():
    return {
        "status": "ok",
        "llm_configured": is_configured(),
        "llm_model": os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-6"),
    }


@app.get("/chat/status")
def chat_status():
    return {
        "configured": is_configured(),
        "provider": "anthropic",
        "model": os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-6"),
    }


@app.post("/chat")
def chat(body: ChatRequest):
    if not is_configured():
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ANTHROPIC_API_KEY is not configured",
                "hint": "Copy .env.example to .env and set your Claude API key",
            },
        )

    history: list[dict[str, Any]] = [
        {"role": msg.role, "content": msg.content} for msg in (body.history or [])
    ]

    try:
        copilot = NabdCopilot()
        return copilot.chat(body.message, history=history)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail={"error": str(exc)}) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail={"error": f"Claude API error: {exc}"},
        ) from exc


@app.get("/districts")
def list_districts():
    loader = get_loader()
    districts = []
    for _, row in loader.districts.iterrows():
        districts.append(
            {
                "district": row["district"],
                "latitude": float(row["latitude"]),
                "longitude": float(row["longitude"]),
                "profile": row["profile"],
            }
        )
    return {"districts": districts, "count": len(districts)}


@app.get("/districts/{district}/summary")
def district_summary(district: str):
    normalized = _validate_district(district)
    loader = get_loader()
    row = loader.get_district_row(normalized)
    return {
        "district": normalized,
        "snapshot": {
            "area_type": row["area_type"],
            "profile": row["profile"],
            "infrastructure_score": int(row["infrastructure_score"]),
            "gross_yield_pct": float(row["gross_yield_pct"]),
            "base_sale_aed_sqm": int(row["base_sale_aed_sqm"]),
            "established_year": int(row["established_year"]),
            "latitude": float(row["latitude"]),
            "longitude": float(row["longitude"]),
        },
    }


@app.post("/mode1/district-brief")
def mode1_district_brief(body: DistrictRequest):
    _validate_district(body.district)
    try:
        return generate_district_brief(body.district)
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail={"error": str(exc), "district": body.district},
        ) from exc


@app.post("/mode2/community-pulse")
def mode2_community_pulse(body: DistrictRequest):
    _validate_district(body.district)
    try:
        return generate_community_pulse(body.district)
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail={"error": str(exc), "district": body.district},
        ) from exc


@app.post("/mode3/deal-memo")
def mode3_deal_memo(body: DealMemoRequest):
    _validate_district(body.district)
    try:
        return generate_deal_memo(body.district, body.asset_type, body.investor_type)
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail={"error": str(exc), "district": body.district},
        ) from exc


@app.post("/mode4/site-finder")
def mode4_site_finder(body: SiteFinderRequest):
    _validate_district(body.district)
    if body.facility_type not in VALID_FACILITY_TYPES:
        raise HTTPException(
            status_code=422,
            detail={
                "error": f"Invalid facility_type: {body.facility_type}",
                "district": body.district,
            },
        )
    try:
        return generate_site_finder(body.district, body.facility_type)
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail={"error": str(exc), "district": body.district},
        ) from exc


@app.post("/mode5/tradeoff")
def mode5_tradeoff(body: TradeoffRequest):
    _validate_district(body.district)
    try:
        return generate_tradeoff(body.district, body.option_a, body.option_b)
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail={"error": str(exc), "district": body.district},
        ) from exc
