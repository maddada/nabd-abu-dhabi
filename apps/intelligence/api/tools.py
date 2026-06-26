"""Tool definitions and executors for the Nabd Claude copilot layer."""

from __future__ import annotations

import json
from typing import Any

from engine.loader import VALID_DISTRICTS, get_loader, normalize_district
from engine.mode1_district_brief import generate_district_brief
from engine.mode2_community_pulse import generate_community_pulse
from engine.mode3_deal_memo import generate_deal_memo
from engine.mode4_site_finder import VALID_FACILITY_TYPES, generate_site_finder
from engine.mode5_tradeoff import generate_tradeoff

TOOL_DEFINITIONS: list[dict[str, Any]] = [
    {
        "name": "get_district_brief",
        "description": (
            "Mode 1 — Executive district decision brief. Use for overview questions: "
            "investment momentum, yield, top actions, land signals, community gaps."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "district": {
                    "type": "string",
                    "description": "Abu Dhabi district name, e.g. Al Reem Island",
                }
            },
            "required": ["district"],
        },
    },
    {
        "name": "get_community_pulse",
        "description": (
            "Mode 2 — Community and public-good lens. Use for service gaps, amenity "
            "coverage, mobility, resident experience, priority interventions."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "district": {"type": "string", "description": "Abu Dhabi district name"}
            },
            "required": ["district"],
        },
    },
    {
        "name": "get_deal_memo",
        "description": (
            "Mode 3 — Investment deal memo. Use for buy/hold/watch, yield analysis, "
            "risk flags, buyer profile, investor matching."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "district": {"type": "string"},
                "asset_type": {
                    "type": "string",
                    "description": (
                        "Optional filter: apartment, townhouse, villa, retail, office, "
                        "hotel, land, warehouse"
                    ),
                },
                "investor_type": {
                    "type": "string",
                    "description": (
                        "Optional filter: private_equity, hnwi, developer, family_office, "
                        "reit, sovereign_fund, institutional"
                    ),
                },
            },
            "required": ["district"],
        },
    },
    {
        "name": "find_public_site",
        "description": (
            "Mode 4 — Find best parcels for a public facility. Use when asked where "
            "to place clinics, schools, nurseries, parks, community centres, or grocery."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "district": {"type": "string"},
                "facility_type": {
                    "type": "string",
                    "enum": VALID_FACILITY_TYPES,
                    "description": "One of: clinic, school, nursery, park, community_centre, grocery",
                },
            },
            "required": ["district", "facility_type"],
        },
    },
    {
        "name": "compare_tradeoff",
        "description": (
            "Mode 5 — Compare two development options on ROI, resident impact, "
            "infrastructure, risk, and delivery confidence."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "district": {"type": "string"},
                "option_a": {
                    "type": "string",
                    "description": "First option: facility type or parcel recommended_use value",
                },
                "option_b": {
                    "type": "string",
                    "description": "Second option: facility type or parcel recommended_use value",
                },
            },
            "required": ["district", "option_a", "option_b"],
        },
    },
    {
        "name": "list_districts",
        "description": "List all 20 Abu Dhabi districts with coordinates and profile.",
        "input_schema": {"type": "object", "properties": {}},
    },
    {
        "name": "get_district_summary",
        "description": "Quick snapshot from districts.csv for a single district.",
        "input_schema": {
            "type": "object",
            "properties": {"district": {"type": "string"}},
            "required": ["district"],
        },
    },
]


def _district_summary(district: str) -> dict:
    normalized = normalize_district(district)
    row = get_loader().get_district_row(normalized)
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


def _list_districts() -> dict:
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


def execute_tool(name: str, tool_input: dict[str, Any]) -> dict[str, Any]:
    """Run an engine tool and return JSON-serializable data."""
    try:
        if name == "get_district_brief":
            district = normalize_district(tool_input["district"])
            return generate_district_brief(district)

        if name == "get_community_pulse":
            district = normalize_district(tool_input["district"])
            return generate_community_pulse(district)

        if name == "get_deal_memo":
            district = normalize_district(tool_input["district"])
            return generate_deal_memo(
                district,
                tool_input.get("asset_type"),
                tool_input.get("investor_type"),
            )

        if name == "find_public_site":
            district = normalize_district(tool_input["district"])
            facility_type = tool_input["facility_type"]
            if facility_type not in VALID_FACILITY_TYPES:
                return {
                    "error": f"Invalid facility_type: {facility_type}",
                    "valid_values": VALID_FACILITY_TYPES,
                }
            return generate_site_finder(district, facility_type)

        if name == "compare_tradeoff":
            district = normalize_district(tool_input["district"])
            return generate_tradeoff(
                district,
                tool_input["option_a"],
                tool_input["option_b"],
            )

        if name == "list_districts":
            return _list_districts()

        if name == "get_district_summary":
            return _district_summary(tool_input["district"])

        return {"error": f"Unknown tool: {name}"}
    except ValueError as exc:
        return {
            "error": str(exc),
            "valid_districts": VALID_DISTRICTS,
        }
    except Exception as exc:  # pragma: no cover - safety net for tool layer
        return {"error": f"Tool execution failed: {exc}"}


def tool_result_content(result: dict[str, Any]) -> str:
    """Serialize tool output for Claude tool_result blocks."""
    return json.dumps(result, default=str)
