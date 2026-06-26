"""Mode 4 — Public Benefit Site Finder."""

from __future__ import annotations

from engine.loader import get_loader, normalize_district
from engine.utils import city_avg_per_10k, get_district_population

FACILITY_SUBTYPE_MAP = {
    "clinic": ["clinic", "doctors"],
    "school": ["school"],
    "nursery": ["kindergarten"],
    "park": ["park", "playground"],
    "community_centre": ["community_centre"],
    "grocery": ["supermarket", "marketplace"],
}

VALID_FACILITY_TYPES = list(FACILITY_SUBTYPE_MAP.keys())

GAP_COVERAGE_SCORES = {
    "critical": 100,
    "moderate": 60,
    "adequate": 20,
}

STATUS_SCORES = {
    "vacant": 100,
    "under_development": 60,
}


def _gap_severity(ratio: float, city_avg: float) -> str:
    if city_avg == 0:
        return "adequate"
    if ratio < city_avg * 0.6:
        return "critical"
    if ratio < city_avg * 0.85:
        return "moderate"
    return "adequate"


def _score_parcel(parcel, gap_severity: str) -> dict:
    potential = float(parcel["development_potential_score"])
    infra = float(parcel["infrastructure_score"])
    gap_score = GAP_COVERAGE_SCORES[gap_severity]
    status_score = STATUS_SCORES.get(parcel["current_status"], 0)

    composite = (
        potential * 0.35
        + infra * 0.25
        + gap_score * 0.25
        + status_score * 0.15
    )

    return {
        "score": round(composite, 2),
        "score_breakdown": {
            "potential_score": round(potential * 0.35, 2),
            "infrastructure_score": round(infra * 0.25, 2),
            "gap_coverage_score": round(gap_score * 0.25, 2),
            "status_score": round(status_score * 0.15, 2),
        },
    }


def generate_site_finder(district_name: str, facility_type: str) -> dict:
    if facility_type not in VALID_FACILITY_TYPES:
        raise ValueError(
            f"Invalid facility_type: {facility_type}. "
            f"Must be one of: {', '.join(VALID_FACILITY_TYPES)}"
        )

    district = normalize_district(district_name)
    loader = get_loader()
    subtypes = FACILITY_SUBTYPE_MAP[facility_type]

    population = get_district_population(district)
    existing = len(
        loader.amenities[
            (loader.amenities["district"] == district)
            & (loader.amenities["subtype"].isin(subtypes))
        ]
    )
    ratio = round((existing / population) * 10000, 2) if population > 0 else 0.0
    city_avg = city_avg_per_10k(subtypes)
    gap_severity = _gap_severity(ratio, city_avg)

    parcels = loader.parcels[
        (loader.parcels["district"] == district)
        & (loader.parcels["current_status"].isin(["vacant", "under_development"]))
    ]

    scored = []
    for _, parcel in parcels.iterrows():
        scoring = _score_parcel(parcel, gap_severity)
        scored.append((parcel, scoring))

    scored.sort(key=lambda x: x[1]["score"], reverse=True)
    top = scored[:5]

    if len(top) < 3 and len(scored) >= 3:
        top = scored[:3]
    elif not top:
        top = scored

    recommended = []
    for rank, (parcel, scoring) in enumerate(top, start=1):
        rationale = (
            f"Parcel {parcel['parcel_id']} ranks #{rank} for a {facility_type}. "
            f"It is {parcel['current_status']} with a development potential of "
            f"{int(parcel['development_potential_score'])}/100 and infrastructure score of "
            f"{int(parcel['infrastructure_score'])}/100. This area currently has "
            f"{existing} {facility_type}s serving {population} residents — "
            f"{gap_severity} coverage gap."
        )
        recommended.append(
            {
                "rank": rank,
                "parcel_id": parcel["parcel_id"],
                "district": parcel["district"],
                "land_use": parcel["land_use"],
                "parcel_size_sqm": int(parcel["parcel_size_sqm"]),
                "current_status": parcel["current_status"],
                "development_potential_score": int(parcel["development_potential_score"]),
                "infrastructure_score": int(parcel["infrastructure_score"]),
                "estimated_value_aed": int(parcel["estimated_value_aed"]),
                "score": scoring["score"],
                "score_breakdown": scoring["score_breakdown"],
                "rationale": rationale,
            }
        )

    nabd_recommendation = (
        f"For {facility_type} placement in {district}, prioritise "
        f"{recommended[0]['parcel_id'] if recommended else 'N/A'} — "
        f"{gap_severity} coverage gap with {existing} existing facilities "
        f"serving {population:,} residents ({ratio} per 10k vs city avg {city_avg})."
    )

    return {
        "mode": "site_finder",
        "district": district,
        "facility_type": facility_type,
        "data_confidence": "mixed_real_synthetic",
        "current_coverage": {
            "existing_facilities": existing,
            "population": population,
            "ratio_per_10k": ratio,
            "city_avg_per_10k": city_avg,
            "gap_severity": gap_severity,
        },
        "recommended_sites": recommended,
        "nabd_recommendation": nabd_recommendation,
    }
