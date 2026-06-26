"""Shared scoring and aggregation helpers."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Optional

import pandas as pd

from engine.loader import get_loader, normalize_district


def _district_population(district: str) -> int:
    loader = get_loader()
    communities = loader.communities[loader.communities["district"] == district]
    if communities.empty:
        city_pop = loader.communities.groupby("district")["population_estimate"].sum()
        return int(city_pop.mean())
    return int(communities["population_estimate"].sum())


def _city_avg_ratio_per_capita(subtype: str) -> float:
    loader = get_loader()
    total_count = len(loader.amenities[loader.amenities["subtype"] == subtype])
    total_pop = loader.communities.groupby("district")["population_estimate"].sum().sum()
    if total_pop == 0:
        return 0.0
    return total_count / total_pop


def amenity_density(district: str, subtype: str, population: int) -> dict:
    """
    Returns count of amenity subtype in district, per-capita ratio,
    and a gap_flag (True if ratio is below Abu Dhabi average for that subtype).
    Uses osm_amenities.csv — real data.
    """
    district = normalize_district(district)
    loader = get_loader()
    count = len(
        loader.amenities[
            (loader.amenities["district"] == district)
            & (loader.amenities["subtype"] == subtype)
        ]
    )
    if population <= 0:
        population = _district_population(district)
    ratio = count / population if population > 0 else 0.0
    city_avg = _city_avg_ratio_per_capita(subtype)
    gap_flag = ratio < city_avg if city_avg > 0 else False
    return {
        "count": count,
        "ratio_per_capita": round(ratio, 8),
        "gap_flag": gap_flag,
    }


def transaction_trend(district: str, asset_type: Optional[str] = None) -> dict:
    """
    Returns: avg_price_per_sqm (last 12 months), trend_direction ('up'/'flat'/'down'),
    transaction_count, buyer_type_breakdown (dict of buyer_type -> pct).
    trend_direction = compare last 6 months vs prior 6 months.
    """
    district = normalize_district(district)
    loader = get_loader()
    txns = loader.transactions[loader.transactions["district"] == district].copy()
    if asset_type:
        txns = txns[txns["asset_type"] == asset_type]

    if txns.empty:
        return {
            "avg_price_per_sqm": 0,
            "trend_direction": "flat",
            "transaction_count": 0,
            "buyer_type_breakdown": {},
        }

    max_date = txns["date"].max()
    last_12m = txns[txns["date"] >= max_date - timedelta(days=365)]
    last_6m = txns[txns["date"] >= max_date - timedelta(days=182)]
    prior_6m = txns[
        (txns["date"] >= max_date - timedelta(days=365))
        & (txns["date"] < max_date - timedelta(days=182))
    ]

    avg_price = int(round(last_12m["price_per_sqm"].mean())) if not last_12m.empty else 0

    if last_6m.empty or prior_6m.empty:
        trend = "flat"
    else:
        recent_avg = last_6m["price_per_sqm"].mean()
        prior_avg = prior_6m["price_per_sqm"].mean()
        if prior_avg == 0:
            trend = "flat"
        elif recent_avg > prior_avg * 1.02:
            trend = "up"
        elif recent_avg < prior_avg * 0.98:
            trend = "down"
        else:
            trend = "flat"

    breakdown: dict[str, float] = {}
    if not last_12m.empty:
        counts = last_12m["buyer_type"].value_counts(normalize=True)
        breakdown = {k: round(v * 100, 1) for k, v in counts.items()}

    return {
        "avg_price_per_sqm": avg_price,
        "trend_direction": trend,
        "transaction_count": len(last_12m),
        "buyer_type_breakdown": breakdown,
    }


def listing_yield_estimate(district: str) -> dict:
    """
    Estimate gross yield: (median annual rent / median sale price) * 100.
    Uses listings where listing_type='rent' and listing_type='sale'.
    """
    district = normalize_district(district)
    loader = get_loader()
    listings = loader.listings[loader.listings["district"] == district]
    rents = listings[listings["listing_type"] == "rent"]["price_aed"]
    sales = listings[listings["listing_type"] == "sale"]["price_aed"]

    rent_median = int(rents.median()) if not rents.empty else 0
    sale_median = int(sales.median()) if not sales.empty else 0
    sample_size = len(rents) + len(sales)

    if sale_median > 0 and rent_median > 0:
        estimated_yield = round((rent_median / sale_median) * 100, 2)
    else:
        estimated_yield = 0.0

    return {
        "estimated_yield_pct": estimated_yield,
        "rent_median_aed": rent_median,
        "sale_median_aed": sale_median,
        "sample_size": sample_size,
    }


def infrastructure_gap(district: str) -> str:
    """Compare district infrastructure_score to mean across all districts."""
    district = normalize_district(district)
    loader = get_loader()
    row = loader.get_district_row(district)
    mean_score = loader.districts["infrastructure_score"].mean()
    score = row["infrastructure_score"]
    if score > mean_score + 3:
        return "above_average"
    if score < mean_score - 3:
        return "below_average"
    return "average"


def service_pressure_index(district: str) -> dict:
    """
    Aggregates from communities in district:
    - mean service_demand_index
    - mean mobility_score
    - mean resident_experience_score
    - most common optimization_opportunity (mode)
    """
    district = normalize_district(district)
    loader = get_loader()
    communities = loader.communities[loader.communities["district"] == district]

    if communities.empty:
        return {
            "mean_service_demand_index": 0.0,
            "mean_mobility_score": 0.0,
            "mean_resident_experience_score": 0.0,
            "top_optimization_opportunity": "expand_retail_offering",
        }

    mode_opp = communities["optimization_opportunity"].mode()
    top_opp = mode_opp.iloc[0] if not mode_opp.empty else "expand_retail_offering"

    return {
        "mean_service_demand_index": round(float(communities["service_demand_index"].mean()), 1),
        "mean_mobility_score": round(float(communities["mobility_score"].mean()), 1),
        "mean_resident_experience_score": round(
            float(communities["resident_experience_score"].mean()), 1
        ),
        "top_optimization_opportunity": top_opp,
    }


def get_district_population(district: str) -> int:
    return _district_population(normalize_district(district))


def city_avg_per_10k(subtypes: list[str]) -> float:
    """City-wide average amenities per 10k residents for given subtypes."""
    loader = get_loader()
    total_count = len(loader.amenities[loader.amenities["subtype"].isin(subtypes)])
    total_pop = loader.communities.groupby("district")["population_estimate"].sum().sum()
    if total_pop == 0:
        return 0.0
    return round((total_count / total_pop) * 10000, 2)


def district_per_10k(district: str, subtypes: list[str], population: int) -> float:
    loader = get_loader()
    district = normalize_district(district)
    count = len(
        loader.amenities[
            (loader.amenities["district"] == district)
            & (loader.amenities["subtype"].isin(subtypes))
        ]
    )
    if population <= 0:
        population = _district_population(district)
    if population == 0:
        return 0.0
    return round((count / population) * 10000, 2)


def gap_flag_for_subtypes(district: str, subtypes: list[str], population: int) -> bool:
    """True if district ratio is more than 20% below city average."""
    district_ratio = district_per_10k(district, subtypes, population)
    city_ratio = city_avg_per_10k(subtypes)
    if city_ratio == 0:
        return False
    return district_ratio < city_ratio * 0.8


def dominant_buyer_type(breakdown: dict) -> str:
    if not breakdown:
        return "individual"
    return max(breakdown, key=breakdown.get)
