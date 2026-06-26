"""Mode 3 — Deal Memo Copilot."""

from __future__ import annotations

from typing import Optional

from engine.loader import get_loader, normalize_district
from engine.utils import (
    dominant_buyer_type,
    listing_yield_estimate,
    transaction_trend,
)


def _transaction_velocity(count: int) -> str:
    if count > 200:
        return "high"
    if count >= 50:
        return "medium"
    return "low"


def _yield_vs_city(estimated: float, city_avg: float) -> str:
    if estimated > city_avg + 0.5:
        return "above"
    if estimated < city_avg - 0.5:
        return "below"
    return "at"


def _investor_match(district: str, dominant_land_use: str) -> dict:
    loader = get_loader()
    investors = loader.investors
    matched = investors[
        (investors["preferred_district"] == district)
        | (investors["preferred_sector"] == dominant_land_use)
    ]
    if matched.empty:
        return {
            "matched_investor_count": 0,
            "top_investor_types": [],
            "avg_strategic_fit_score": 0.0,
        }
    top_types = matched["investor_type"].value_counts().head(3).index.tolist()
    return {
        "matched_investor_count": len(matched),
        "top_investor_types": top_types,
        "avg_strategic_fit_score": round(float(matched["strategic_fit_score"].mean()), 1),
    }


def _risk_flags(
    velocity: str,
    price_vs_base: float,
    dominant_buyer: str,
    txn_count: int,
    yield_pct: float,
    infra_score: int,
) -> list[str]:
    flags = []
    if velocity == "low":
        flags.append(
            "Low transaction velocity — monitor 6-month absorption before committing"
        )
    if price_vs_base < -10:
        flags.append("Market price below base benchmark — potential distress signal")
    if price_vs_base > 25:
        flags.append("Market price significantly above base — entry cost risk")
    if dominant_buyer == "developer" and txn_count > 100:
        flags.append("High developer concentration — oversupply risk")
    if yield_pct < 5:
        flags.append("Yield below 5% threshold — limited income return")
    if infra_score < 65:
        flags.append("Below-average infrastructure — higher development cost risk")
    return flags


def generate_deal_memo(
    district_name: str,
    asset_type: Optional[str] = None,
    investor_type: Optional[str] = None,
) -> dict:
    district = normalize_district(district_name)
    loader = get_loader()
    row = loader.get_district_row(district)
    parcels = loader.parcels[loader.parcels["district"] == district]

    dominant_land_use = (
        parcels["land_use"].mode().iloc[0] if not parcels.empty else "residential"
    )

    txn = transaction_trend(district, asset_type)
    yield_data = listing_yield_estimate(district)
    dominant_buyer = dominant_buyer_type(txn["buyer_type_breakdown"])

    base_sale = int(row["base_sale_aed_sqm"])
    avg_txn = txn["avg_price_per_sqm"]
    price_vs_base = (
        round(((avg_txn - base_sale) / base_sale) * 100, 1) if base_sale > 0 else 0.0
    )
    velocity = _transaction_velocity(txn["transaction_count"])

    city_yields = []
    for d in loader.districts["district"]:
        city_yields.append(listing_yield_estimate(d)["estimated_yield_pct"])
    city_avg_yield = sum(city_yields) / len(city_yields) if city_yields else 0.0

    investor_match = _investor_match(district, dominant_land_use)
    if investor_type:
        filtered = loader.investors[
            (loader.investors["investor_type"] == investor_type)
            & (
                (loader.investors["preferred_district"] == district)
                | (loader.investors["preferred_sector"] == dominant_land_use)
            )
        ]
        investor_match = {
            "matched_investor_count": len(filtered),
            "top_investor_types": [investor_type] if len(filtered) > 0 else [],
            "avg_strategic_fit_score": (
                round(float(filtered["strategic_fit_score"].mean()), 1)
                if not filtered.empty
                else 0.0
            ),
        }

    infra_score = int(row["infrastructure_score"])
    risk_flags = _risk_flags(
        velocity,
        price_vs_base,
        dominant_buyer,
        txn["transaction_count"],
        yield_data["estimated_yield_pct"],
        infra_score,
    )

    investment_thesis = (
        f"{district} presents a {txn['trend_direction']}-trending market with "
        f"{txn['transaction_count']} transactions in the last 12 months at "
        f"{avg_txn} AED/sqm ({price_vs_base:+.1f}% vs base benchmark). "
        f"Estimated gross yield of {yield_data['estimated_yield_pct']}% is "
        f"{_yield_vs_city(yield_data['estimated_yield_pct'], city_avg_yield)} city average, "
        f"with {investor_match['matched_investor_count']} matched investors showing "
        f"avg strategic fit of {investor_match['avg_strategic_fit_score']}. "
        f"Key risks include: {risk_flags[0] if risk_flags else 'no major flags identified'}."
    )

    if yield_data["estimated_yield_pct"] >= 6 and txn["trend_direction"] == "up":
        verdict = (
            f"Buy — {district} shows upward momentum with attractive "
            f"{yield_data['estimated_yield_pct']}% yield and strong transaction activity."
        )
    elif risk_flags and len(risk_flags) >= 3:
        verdict = (
            f"Watch — multiple risk flags ({len(risk_flags)}) suggest caution before "
            f"committing capital in {district}."
        )
    else:
        verdict = (
            f"Hold — {district} offers balanced fundamentals; monitor "
            f"{txn['trend_direction']} price trend before scaling exposure."
        )

    return {
        "mode": "deal_memo",
        "district": district,
        "asset_type_filter": asset_type,
        "data_confidence": "synthetic",
        "market_snapshot": {
            "base_sale_aed_sqm": base_sale,
            "avg_transaction_price_sqm_12m": avg_txn,
            "price_vs_base_pct": price_vs_base,
            "trend_direction": txn["trend_direction"],
            "transaction_count_12m": txn["transaction_count"],
            "transaction_velocity": velocity,
        },
        "yield_analysis": {
            "estimated_gross_yield_pct": yield_data["estimated_yield_pct"],
            "rent_median_aed": yield_data["rent_median_aed"],
            "sale_median_aed": yield_data["sale_median_aed"],
            "yield_vs_city_avg": _yield_vs_city(
                yield_data["estimated_yield_pct"], city_avg_yield
            ),
        },
        "buyer_profile": {
            "dominant_buyer_type": dominant_buyer,
            "buyer_type_breakdown": txn["buyer_type_breakdown"],
        },
        "investor_match": investor_match,
        "risk_flags": risk_flags,
        "investment_thesis": investment_thesis,
        "nabd_verdict": verdict,
    }
