"""Mode 5 — Tradeoff Copilot."""

from __future__ import annotations

from engine.loader import get_loader, normalize_district
from engine.mode4_site_finder import FACILITY_SUBTYPE_MAP, VALID_FACILITY_TYPES
from engine.utils import service_pressure_index, transaction_trend

DIMENSION_WEIGHTS = {
    "roi_potential": 0.25,
    "resident_impact": 0.25,
    "infrastructure_readiness": 0.20,
    "risk_level": 0.15,
    "delivery_confidence": 0.15,
}

PUBLIC_FACILITY_TYPES = set(VALID_FACILITY_TYPES)

FACILITY_TO_OPTIMIZATION = {
    "clinic": "add_clinic_capacity",
    "school": "expand_school_capacity",
    "nursery": "add_nursery_capacity",
    "park": "improve_park_access",
    "community_centre": "add_community_events",
    "grocery": "add_grocery_retail",
}

USE_TO_OPTIMIZATION = {
    "high_rise_residential": "expand_school_capacity",
    "mid_rise_residential": "expand_school_capacity",
    "low_rise_residential": "expand_school_capacity",
    "cultural_mixed_use": "expand_retail_offering",
    "commercial_retail": "expand_retail_offering",
    "hospitality_resort": "accelerate_transit_link",
    "logistics_hub": "improve_bus_coverage",
    "community_facility": "add_clinic_capacity",
}


def _option_category(option: str) -> str:
    if option in PUBLIC_FACILITY_TYPES:
        return "public"
    if "residential" in option or option in ("commercial_retail", "hospitality_resort"):
        return "commercial"
    if "mixed" in option:
        return "mixed_use"
    if option in ("logistics_hub", "industrial"):
        return "industrial"
    return "other"


class OptionScorer:
    def __init__(self, district: str) -> None:
        self.district = normalize_district(district)
        self.loader = get_loader()
        self.row = self.loader.get_district_row(self.district)
        self.parcels = self.loader.parcels[self.loader.parcels["district"] == self.district]
        self.pressure = service_pressure_index(self.district)
        self.txn = transaction_trend(self.district)
        self.top_opp = self.pressure["top_optimization_opportunity"]

    def _matching_parcels(self, option: str):
        if option in PUBLIC_FACILITY_TYPES:
            return self.parcels
        matched = self.parcels[self.parcels["recommended_use"] == option]
        if matched.empty:
            matched = self.parcels[
                self.parcels["land_use"].str.contains(option.split("_")[0], case=False, na=False)
            ]
        return matched

    def _related_optimization(self, option: str) -> str:
        if option in FACILITY_TO_OPTIMIZATION:
            return FACILITY_TO_OPTIMIZATION[option]
        return USE_TO_OPTIMIZATION.get(option, "")

    def roi_potential(self, option: str) -> int:
        category = _option_category(option)
        base_sale = int(self.row["base_sale_aed_sqm"])
        avg_txn = self.txn["avg_price_per_sqm"]

        if category == "public":
            return 30
        if category == "mixed_use":
            if base_sale > 0:
                ratio = avg_txn / base_sale
                return int(min(70, max(50, ratio * 60)))
            return 60
        if category in ("commercial", "other"):
            if base_sale > 0:
                ratio = avg_txn / base_sale
                return int(min(100, max(40, ratio * 80)))
            return 50
        return 35

    def resident_impact(self, option: str) -> int:
        related = self._related_optimization(option)
        if related == self.top_opp:
            return 90
        if related and related in self.loader.communities[
            self.loader.communities["district"] == self.district
        ]["optimization_opportunity"].values:
            return 75
        if _option_category(option) == "public":
            return 70
        return 30

    def infrastructure_readiness(self, option: str) -> int:
        score = int(self.row["infrastructure_score"])
        category = _option_category(option)
        if category == "industrial" or "hospitality" in option:
            score = max(0, score - 10)
        return score

    def risk_level(self, option: str) -> int:
        score = 40
        parcels = self._matching_parcels(option)
        vacant = parcels[parcels["current_status"] == "vacant"]
        if not vacant.empty:
            score += 20

        txn_count = self.txn["transaction_count"]
        if txn_count > 50:
            score += 20

        if int(self.row["infrastructure_score"]) > 75:
            score += 20

        breakdown = self.txn["buyer_type_breakdown"]
        dev_pct = breakdown.get("developer", 0)
        if dev_pct > 50:
            score -= 20

        return max(0, min(100, score))

    def delivery_confidence(self, option: str) -> int:
        parcels = self._matching_parcels(option)
        if parcels.empty:
            parcels = self.parcels
        score = int(parcels["development_potential_score"].mean()) if not parcels.empty else 50
        reserved_pct = (
            len(parcels[parcels["current_status"] == "reserved"]) / len(parcels)
            if len(parcels) > 0
            else 0
        )
        if reserved_pct > 0.5:
            score = max(0, score - 20)
        return score

    def score_option(self, option: str) -> dict:
        dims = {
            "roi_potential": self.roi_potential(option),
            "resident_impact": self.resident_impact(option),
            "infrastructure_readiness": self.infrastructure_readiness(option),
            "risk_level": self.risk_level(option),
            "delivery_confidence": self.delivery_confidence(option),
        }
        weighted = sum(dims[k] * DIMENSION_WEIGHTS[k] for k in dims)
        dims["weighted_total"] = round(weighted, 2)
        return dims


def _dimension_winner(a: float, b: float) -> str:
    if abs(a - b) < 2:
        return "tie"
    return "option_a" if a > b else "option_b"


def generate_tradeoff(district_name: str, option_a: str, option_b: str) -> dict:
    district = normalize_district(district_name)
    scorer = OptionScorer(district)

    scores_a = scorer.score_option(option_a)
    scores_b = scorer.score_option(option_b)

    dimension_winner = {}
    for dim in DIMENSION_WEIGHTS:
        dimension_winner[dim] = _dimension_winner(scores_a[dim], scores_b[dim])

    total_a = scores_a["weighted_total"]
    total_b = scores_b["weighted_total"]
    margin = round(abs(total_a - total_b), 2)

    if abs(total_a - total_b) < 1:
        winner = "tie"
    elif total_a > total_b:
        winner = "option_a"
    else:
        winner = "option_b"

    a_wins = [d for d, w in dimension_winner.items() if w == "option_a"]
    b_wins = [d for d, w in dimension_winner.items() if w == "option_b"]

    tradeoff_insight = (
        f"{option_a} leads on {', '.join(a_wins) or 'no dimensions'} while "
        f"{option_b} leads on {', '.join(b_wins) or 'no dimensions'}. "
        f"The final call favours {winner} with a weighted margin of {margin} points, "
        f"driven primarily by resident impact and ROI weighting."
    )

    if winner == "tie":
        sensitivity = (
            f"If infrastructure investment increases above "
            f"{int(scorer.row['infrastructure_score'])}, the result may reverse."
        )
        recommendation = (
            f"Either {option_a} or {option_b} is viable in {district} — "
            f"decision should hinge on stakeholder priority between ROI and resident impact."
        )
    else:
        winning_option = option_a if winner == "option_a" else option_b
        losing_option = option_b if winner == "option_a" else option_a
        sensitivity = (
            f"If {losing_option} receives accelerated infrastructure funding, "
            f"the result may reverse."
        )
        recommendation = (
            f"Proceed with {winning_option} in {district} — it outscores "
            f"{losing_option} by {margin} weighted points across five decision dimensions."
        )

    return {
        "mode": "tradeoff",
        "district": district,
        "option_a": option_a,
        "option_b": option_b,
        "data_confidence": "synthetic",
        "dimension_weights": DIMENSION_WEIGHTS,
        "scores": {
            "option_a": scores_a,
            "option_b": scores_b,
        },
        "dimension_winner": dimension_winner,
        "winner": winner,
        "margin": margin,
        "tradeoff_insight": tradeoff_insight,
        "sensitivity_note": sensitivity,
        "nabd_recommendation": recommendation,
    }
