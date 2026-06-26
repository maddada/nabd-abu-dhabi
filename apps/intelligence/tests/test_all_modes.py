"""Integration tests for all five Nabd intelligence modes."""

import pytest

from engine.mode1_district_brief import generate_district_brief
from engine.mode2_community_pulse import generate_community_pulse
from engine.mode3_deal_memo import generate_deal_memo
from engine.mode4_site_finder import generate_site_finder
from engine.mode5_tradeoff import generate_tradeoff

TEST_DISTRICT = "Al Reem Island"


MODE1_REQUIRED_KEYS = {
    "mode",
    "district",
    "generated_at",
    "data_confidence",
    "snapshot",
    "community_signal",
    "investment_signal",
    "land_signal",
    "top_3_actions",
    "nabd_summary",
}

MODE2_REQUIRED_KEYS = {
    "mode",
    "district",
    "data_confidence",
    "population",
    "occupancy_rate",
    "resident_experience_score",
    "mobility_score",
    "service_demand_index",
    "amenity_coverage",
    "optimization_opportunities",
    "priority_interventions",
    "nabd_summary",
}

MODE3_REQUIRED_KEYS = {
    "mode",
    "district",
    "asset_type_filter",
    "data_confidence",
    "market_snapshot",
    "yield_analysis",
    "buyer_profile",
    "investor_match",
    "risk_flags",
    "investment_thesis",
    "nabd_verdict",
}

MODE4_REQUIRED_KEYS = {
    "mode",
    "district",
    "facility_type",
    "data_confidence",
    "current_coverage",
    "recommended_sites",
    "nabd_recommendation",
}

MODE5_REQUIRED_KEYS = {
    "mode",
    "district",
    "option_a",
    "option_b",
    "data_confidence",
    "dimension_weights",
    "scores",
    "dimension_winner",
    "winner",
    "margin",
    "tradeoff_insight",
    "sensitivity_note",
    "nabd_recommendation",
}


def test_mode1_district_brief():
    result = generate_district_brief(TEST_DISTRICT)
    assert MODE1_REQUIRED_KEYS.issubset(result.keys())
    assert result["mode"] == "district_brief"
    assert result["district"] == TEST_DISTRICT
    assert result["data_confidence"] == "mixed_real_synthetic"
    assert isinstance(result["nabd_summary"], str) and len(result["nabd_summary"]) > 0
    assert len(result["top_3_actions"]) == 3
    for action in result["top_3_actions"]:
        assert {"rank", "action", "rationale", "urgency", "audience"}.issubset(action.keys())


def test_mode2_community_pulse():
    result = generate_community_pulse(TEST_DISTRICT)
    assert MODE2_REQUIRED_KEYS.issubset(result.keys())
    assert result["mode"] == "community_pulse"
    assert result["data_confidence"] == "mixed_real_synthetic"
    assert isinstance(result["nabd_summary"], str) and len(result["nabd_summary"]) > 0
    for category in ("healthcare", "education", "community", "retail", "mobility"):
        assert category in result["amenity_coverage"]
        assert "gap_flag" in result["amenity_coverage"][category]
        assert "per_10k_residents" in result["amenity_coverage"][category]


def test_mode3_deal_memo():
    result = generate_deal_memo(TEST_DISTRICT)
    assert MODE3_REQUIRED_KEYS.issubset(result.keys())
    assert result["mode"] == "deal_memo"
    assert result["data_confidence"] == "synthetic"
    assert isinstance(result["investment_thesis"], str) and len(result["investment_thesis"]) > 0
    assert isinstance(result["nabd_verdict"], str) and len(result["nabd_verdict"]) > 0


def test_mode4_site_finder():
    result = generate_site_finder(TEST_DISTRICT, "clinic")
    assert MODE4_REQUIRED_KEYS.issubset(result.keys())
    assert result["mode"] == "site_finder"
    assert result["data_confidence"] == "mixed_real_synthetic"
    assert isinstance(result["nabd_recommendation"], str) and len(result["nabd_recommendation"]) > 0
    assert 1 <= len(result["recommended_sites"]) <= 5
    for site in result["recommended_sites"]:
        assert "score_breakdown" in site
        assert "rationale" in site


def test_mode5_tradeoff():
    result = generate_tradeoff(TEST_DISTRICT, "clinic", "high_rise_residential")
    assert MODE5_REQUIRED_KEYS.issubset(result.keys())
    assert result["mode"] == "tradeoff"
    assert result["data_confidence"] == "synthetic"
    assert result["winner"] in ("option_a", "option_b", "tie")
    assert isinstance(result["nabd_recommendation"], str) and len(result["nabd_recommendation"]) > 0
    assert result["option_a"] == "clinic"
    assert result["option_b"] == "high_rise_residential"
    for dim in ("roi_potential", "resident_impact", "infrastructure_readiness", "risk_level", "delivery_confidence"):
        assert dim in result["scores"]["option_a"]
        assert dim in result["scores"]["option_b"]
        assert result["dimension_winner"][dim] in ("option_a", "option_b", "tie")


def test_invalid_district_raises():
    from engine.loader import normalize_district

    with pytest.raises(ValueError):
        normalize_district("Invalid District")
