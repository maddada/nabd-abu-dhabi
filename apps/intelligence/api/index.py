"""Vercel serverless entrypoint for the Nabd intelligence FastAPI app."""

import sys
from pathlib import Path

# Ensure the intelligence project root (parent of /api) is importable so that
# `api.*` and `engine.*` packages resolve when running on Vercel's Python runtime.
_PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(_PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(_PROJECT_ROOT))

from api.main import app  # noqa: E402

__all__ = ["app"]
