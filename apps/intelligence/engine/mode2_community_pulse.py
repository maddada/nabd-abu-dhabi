"""Mode 2 — Community Pulse."""

from __future__ import annotations

from engine.loader import get_loader, normalize_district
from engine.utils import (
    city_avg_per_10k,
    district_per_10k,
    gap_flag_for_subtypes,
    get_district_population,
    service_pressure_index,
)

CATEGORY_SUBTYPES = {
    "healthcare": ["clinic", "hospital", "pharmacy"],
    "education": ["school", "kindergarten"],
    "community": ["park", "playground", "community_centre"],
    "retail": ["supermarket", "mall"],
    "mobility": ["bus_stop", "bus_station"],
}

INTERVENTION_LABELS = {
    "healthcare": "Expand healthcare access (clinics, hospitals, pharmacies)",
    "education": "Increase education capacity (schools, kindergartens)",
    "community": "Improve community spaces (parks, playgrounds, centres)",
    "retail": "Expand retail and grocery coverage",
    "mobility": "Strengthen public mobility infrastructure",
}


def _amenity_counts(district: str, subtypes: list[str]) -> dict:
    loader = get_loader()
    amenities = loader.amenities[
        (loader.amenities["district"] == district)
        & (loader.amenities["subtype"].isin(subtypes))
    ]
    result = {}
    for st in subtypes:
        result[st + "s" if not st.endswith("s") else st.replace("_", "_") + "s"] = 0

    mapping = {
        "clinic": "clinics",
        "hospital": "hospitals",
        "pharmacy": "pharmacies",
        "school": "schools",
        "kindergarten": "kindergartens",
        "park": "parks",
        "playground": "playgrounds",
        "community_centre": "community_centres",
        "supermarket": "supermarkets",
        "mall": "malls",
        "bus_stop": "bus_stops",
        "bus_station": "bus_stations",
    }
    counts = {mapping[st]: 0 for st in subtypes}
    for st in subtypes:
        counts[mapping[st]] = len(amenities[amenities["subtype"] == st])
    return counts


def _build_coverage(district: str, category: str, subtypes: list[str], population: int) -> dict:
    counts = _amenity_counts(district, subtypes)
    per_10k = district_per_10k(district, subtypes, population)
    gap = gap_flag_for_subtypes(district, subtypes, population)
    return {
        **counts,
        "per_10k_residents": per_10k,
        "gap_flag": gap,
    }


def _gap_severity(gap_flag: bool, service_demand: float) -> str:
    if gap_flag and service_demand > 65:
        return "critical"
    if gap_flag or service_demand > 65:
        return "moderate"
    return "low"


def generate_community_pulse(district_name: str) -> dict:
    district = normalize_district(district_name)
    loader = get_loader()
    communities = loader.communities[loader.communities["district"] == district]
    pressure = service_pressure_index(district)

    population = int(communities["population_estimate"].sum()) if not communities.empty else 0
    if population == 0:
        population = get_district_population(district)

    occupancy = (
        round(float(communities["occupancy_rate"].mean()), 2) if not communities.empty else 0.0
    )

    amenity_coverage = {
        "healthcare": _build_coverage(
            district, "healthcare", ["clinic", "hospital", "pharmacy"], population
        ),
        "education": _build_coverage(district, "education", ["school", "kindergarten"], population),
        "community": _build_coverage(
            district,
            "community",
            ["park", "playground", "community_centre"],
            population,
        ),
        "retail": _build_coverage(district, "retail", ["supermarket", "mall"], population),
        "mobility": _build_coverage(
            district, "mobility", ["bus_stop", "bus_station"], population
        ),
    }

    optimization_opportunities = (
        communities["optimization_opportunity"].value_counts().index.tolist()
        if not communities.empty
        else [pressure["top_optimization_opportunity"]]
    )

    interventions = []
    for category, coverage in amenity_coverage.items():
        severity = _gap_severity(coverage["gap_flag"], pressure["mean_service_demand_index"])
        interventions.append(
            {
                "intervention": INTERVENTION_LABELS[category],
                "affected_population": population,
                "gap_severity": severity,
            }
        )

    severity_order = {"critical": 0, "moderate": 1, "low": 2}
    interventions.sort(key=lambda x: severity_order[x["gap_severity"]])

    gap_categories = [c for c, v in amenity_coverage.items() if v["gap_flag"]]
    gap_text = ", ".join(gap_categories) if gap_categories else "none identified"

    nabd_summary = (
        f"{district} serves an estimated {population:,} residents with an occupancy rate of "
        f"{occupancy:.0%}. Service demand index stands at "
        f"{pressure['mean_service_demand_index']} with amenity gaps in {gap_text}. "
        f"Top priority intervention: {interventions[0]['intervention']} "
        f"({interventions[0]['gap_severity']} severity)."
    )

    return {
        "mode": "community_pulse",
        "district": district,
        "data_confidence": "mixed_real_synthetic",
        "population": population,
        "occupancy_rate": occupancy,
        "resident_experience_score": pressure["mean_resident_experience_score"],
        "mobility_score": pressure["mean_mobility_score"],
        "service_demand_index": pressure["mean_service_demand_index"],
        "amenity_coverage": amenity_coverage,
        "optimization_opportunities": optimization_opportunities,
        "priority_interventions": interventions,
        "nabd_summary": nabd_summary,
    }
