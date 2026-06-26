"""Mode 1 — District Decision Brief."""

from __future__ import annotations

from datetime import datetime, timezone

from engine.loader import get_loader, normalize_district
from engine.utils import (
    amenity_density,
    dominant_buyer_type,
    get_district_population,
    listing_yield_estimate,
    service_pressure_index,
    transaction_trend,
)

OPTIMIZATION_ACTIONS = {
    "add_community_events": {
        "action": "Launch community engagement programme",
        "rationale": "Residents signal need for stronger community cohesion and local events.",
        "urgency": "medium",
        "audience": "planner",
    },
    "improve_cycle_paths": {
        "action": "Expand cycling infrastructure",
        "rationale": "Active mobility gaps reduce resident experience scores.",
        "urgency": "medium",
        "audience": "government",
    },
    "expand_retail_offering": {
        "action": "Incentivise neighbourhood retail infill",
        "rationale": "Retail amenity coverage is below resident demand levels.",
        "urgency": "medium",
        "audience": "investor",
    },
    "accelerate_transit_link": {
        "action": "Accelerate transit corridor delivery",
        "rationale": "Mobility scores lag service demand across communities.",
        "urgency": "high",
        "audience": "government",
    },
    "add_nursery_capacity": {
        "action": "Add early-years education capacity",
        "rationale": "Kindergarten coverage per capita is below city average.",
        "urgency": "high",
        "audience": "government",
    },
    "reduce_parking_pressure": {
        "action": "Implement parking demand management",
        "rationale": "Parking pressure is the top community optimisation signal.",
        "urgency": "medium",
        "audience": "planner",
    },
    "improve_bus_coverage": {
        "action": "Extend bus network coverage",
        "rationale": "Bus stop density is insufficient for current population.",
        "urgency": "high",
        "audience": "government",
    },
    "improve_last_mile_transit": {
        "action": "Deploy last-mile transit solutions",
        "rationale": "Last-mile connectivity gaps limit mobility scores.",
        "urgency": "medium",
        "audience": "planner",
    },
    "add_clinic_capacity": {
        "action": "Address healthcare facility gap",
        "rationale": "Clinic density per capita is below Abu Dhabi average.",
        "urgency": "high",
        "audience": "government",
    },
    "expand_school_capacity": {
        "action": "Expand school capacity",
        "rationale": "School amenity ratio trails city-wide benchmarks.",
        "urgency": "high",
        "audience": "government",
    },
    "improve_park_access": {
        "action": "Improve park and open-space access",
        "rationale": "Park coverage per resident is below city average.",
        "urgency": "medium",
        "audience": "planner",
    },
    "add_grocery_retail": {
        "action": "Add grocery retail capacity",
        "rationale": "Supermarket coverage does not meet resident demand.",
        "urgency": "medium",
        "audience": "investor",
    },
}


def _build_actions(
    service_demand: float,
    clinic_gap: bool,
    school_gap: bool,
    trend: str,
    yield_pct: float,
    vacant_count: int,
    infra_score: int,
    top_opp: str,
    dominant_buyer: str,
    communities,
) -> list[dict]:
    candidates: list[dict] = []
    seen_actions: set[str] = set()

    def add(entry: dict) -> None:
        key = entry["action"]
        if key not in seen_actions:
            seen_actions.add(key)
            candidates.append(entry)

    if service_demand > 70 and (clinic_gap or school_gap):
        add(
            {
                "action": "Prioritise public facility infill",
                "rationale": (
                    f"Service demand index ({service_demand}) is elevated while "
                    "healthcare or education amenity density trails the city average."
                ),
                "urgency": "high",
                "audience": "government",
            }
        )

    if trend == "up" and yield_pct > 6:
        add(
            {
                "action": "Accelerate residential investment",
                "rationale": (
                    f"Prices are trending {trend} with an estimated yield of "
                    f"{yield_pct}% — favourable entry conditions for residential capital."
                ),
                "urgency": "high",
                "audience": "investor",
            }
        )

    if vacant_count > 5 and infra_score < 70:
        add(
            {
                "action": "Infrastructure upgrade before development",
                "rationale": (
                    f"{vacant_count} vacant parcels exist but infrastructure score "
                    f"({infra_score}) is below the 70 threshold for ready development."
                ),
                "urgency": "high",
                "audience": "planner",
            }
        )

    if top_opp == "add_clinic_capacity":
        add(
            {
                "action": "Address healthcare facility gap",
                "rationale": "Community optimisation data flags clinic capacity as the primary gap.",
                "urgency": "high",
                "audience": "government",
            }
        )

    if dominant_buyer == "developer":
        add(
            {
                "action": "Monitor oversupply risk",
                "rationale": "Developers dominate recent transactions — watch pipeline absorption.",
                "urgency": "medium",
                "audience": "investor",
            }
        )

    opp_counts = communities["optimization_opportunity"].value_counts()
    for opp in opp_counts.index:
        if len(candidates) >= 3:
            break
        template = OPTIMIZATION_ACTIONS.get(opp)
        if template:
            add(dict(template))

    rank = 1
    result = []
    for item in candidates[:3]:
        result.append({"rank": rank, **item})
        rank += 1

    while len(result) < 3:
        fallback_opp = "expand_retail_offering"
        template = OPTIMIZATION_ACTIONS[fallback_opp]
        result.append({"rank": len(result) + 1, **template})

    return result[:3]


def generate_district_brief(district_name: str) -> dict:
    district = normalize_district(district_name)
    loader = get_loader()
    row = loader.get_district_row(district)
    ctx = loader.get_district_data(district)
    communities = ctx["communities"]
    parcels = ctx["parcels"]

    population = int(communities["population_estimate"].sum()) if not communities.empty else 0
    if population == 0:
        from engine.utils import get_district_population

        population = get_district_population(district)

    pressure = service_pressure_index(district)
    clinic_density = amenity_density(district, "clinic", population)
    school_density = amenity_density(district, "school", population)
    txn = transaction_trend(district)
    yield_data = listing_yield_estimate(district)
    dominant = dominant_buyer_type(txn["buyer_type_breakdown"])

    vacant = parcels[parcels["current_status"] == "vacant"]
    vacant_count = len(vacant)
    avg_potential = (
        round(float(parcels["development_potential_score"].mean()), 1)
        if not parcels.empty
        else 0.0
    )
    top_use = (
        parcels["recommended_use"].mode().iloc[0]
        if not parcels.empty and not parcels["recommended_use"].mode().empty
        else "residential"
    )

    actions = _build_actions(
        service_demand=pressure["mean_service_demand_index"],
        clinic_gap=clinic_density["gap_flag"],
        school_gap=school_density["gap_flag"],
        trend=txn["trend_direction"],
        yield_pct=yield_data["estimated_yield_pct"],
        vacant_count=vacant_count,
        infra_score=int(row["infrastructure_score"]),
        top_opp=pressure["top_optimization_opportunity"],
        dominant_buyer=dominant,
        communities=communities,
    )

    community_services = "above" if not clinic_density["gap_flag"] and not school_density["gap_flag"] else "below"

    nabd_summary = (
        f"{district} shows {txn['trend_direction']} investment momentum at "
        f"{txn['avg_price_per_sqm']} AED/sqm with an estimated yield of "
        f"{yield_data['estimated_yield_pct']}%. Community services are "
        f"{community_services} average with {pressure['top_optimization_opportunity']} "
        f"as the primary gap. Recommended priority: {actions[0]['action']}."
    )

    return {
        "mode": "district_brief",
        "district": district,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "data_confidence": "mixed_real_synthetic",
        "snapshot": {
            "area_type": row["area_type"],
            "profile": row["profile"],
            "infrastructure_score": int(row["infrastructure_score"]),
            "gross_yield_pct": float(row["gross_yield_pct"]),
            "base_sale_aed_sqm": int(row["base_sale_aed_sqm"]),
            "established_year": int(row["established_year"]),
        },
        "community_signal": {
            "population_estimate": population,
            "service_demand_index": pressure["mean_service_demand_index"],
            "resident_experience_score": pressure["mean_resident_experience_score"],
            "top_optimization_opportunity": pressure["top_optimization_opportunity"],
        },
        "investment_signal": {
            "avg_price_per_sqm_12m": txn["avg_price_per_sqm"],
            "trend_direction": txn["trend_direction"],
            "estimated_yield_pct": yield_data["estimated_yield_pct"],
            "dominant_buyer_type": dominant,
        },
        "land_signal": {
            "vacant_parcel_count": vacant_count,
            "avg_development_potential_score": avg_potential,
            "top_recommended_use": top_use,
        },
        "top_3_actions": actions,
        "nabd_summary": nabd_summary,
    }
