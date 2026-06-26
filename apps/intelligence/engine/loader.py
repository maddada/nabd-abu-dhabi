"""CSV data loader with singleton caching."""

from __future__ import annotations

from pathlib import Path
from typing import Optional

import pandas as pd

VALID_DISTRICTS = [
    "Saadiyat Island",
    "Al Maryah Island",
    "Yas Island",
    "Al Reem Island",
    "Al Raha Beach",
    "Al Bateen",
    "Corniche",
    "Al Khalidiyah",
    "Al Zahiyah",
    "Danet Abu Dhabi",
    "Masdar City",
    "Khalifa City",
    "Mohammed Bin Zayed City",
    "Zayed City",
    "Al Maqta",
    "Al Shamkha",
    "Al Reef",
    "Al Ghadeer",
    "Al Bahia",
    "Mussafah",
]

_DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def normalize_district(name: str) -> str:
    """Case-insensitive, strip-safe district name lookup."""
    cleaned = name.strip()
    for district in VALID_DISTRICTS:
        if district.lower() == cleaned.lower():
            return district
    raise ValueError(f"Unknown district: {name}")


class DataLoader:
    """Singleton that loads and caches all CSV datasets on first access."""

    _instance: Optional["DataLoader"] = None

    def __new__(cls) -> "DataLoader":
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._loaded = False
        return cls._instance

    def __init__(self) -> None:
        if not self._loaded:
            self._load_all()
            self._loaded = True

    def _load_all(self) -> None:
        self.districts = pd.read_csv(_DATA_DIR / "districts.csv")
        self.communities = pd.read_csv(_DATA_DIR / "sample_communities.csv")
        self.amenities = pd.read_csv(_DATA_DIR / "osm_amenities.csv")
        self.parcels = pd.read_csv(_DATA_DIR / "sample_parcels.csv")
        self.transactions = pd.read_csv(_DATA_DIR / "sample_transactions.csv")
        self.transactions["date"] = pd.to_datetime(self.transactions["date"])
        self.listings = pd.read_csv(_DATA_DIR / "sample_listings.csv")
        self.investors = pd.read_csv(_DATA_DIR / "sample_investors.csv")

    def get_district_data(self, district_name: str) -> dict:
        """Return all rows for a district from every dataset."""
        district = normalize_district(district_name)
        return {
            "district": self.districts[self.districts["district"] == district],
            "communities": self.communities[self.communities["district"] == district],
            "amenities": self.amenities[self.amenities["district"] == district],
            "parcels": self.parcels[self.parcels["district"] == district],
            "transactions": self.transactions[self.transactions["district"] == district],
            "listings": self.listings[self.listings["district"] == district],
            "investors": self.investors[
                self.investors["preferred_district"] == district
            ],
        }

    def get_district_row(self, district_name: str) -> pd.Series:
        district = normalize_district(district_name)
        row = self.districts[self.districts["district"] == district]
        if row.empty:
            raise ValueError(f"District not found: {district_name}")
        return row.iloc[0]

    @classmethod
    def reset(cls) -> None:
        """Reset singleton (useful for tests)."""
        cls._instance = None


def get_loader() -> DataLoader:
    return DataLoader()
