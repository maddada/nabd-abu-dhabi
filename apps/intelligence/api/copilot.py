"""Claude-powered natural language copilot for Nabd Abu Dhabi."""

from __future__ import annotations

import os
from typing import Any, Optional

from anthropic import Anthropic

from api.tools import TOOL_DEFINITIONS, execute_tool, tool_result_content
from engine.loader import VALID_DISTRICTS
from engine.mode4_site_finder import VALID_FACILITY_TYPES

DEFAULT_MODEL = "claude-sonnet-4-6"
MAX_TOOL_ROUNDS = 8

SYSTEM_PROMPT = f"""You are Nabd, an AI map copilot for Abu Dhabi city intelligence.

You help planners, investors, and government stakeholders understand districts across Abu Dhabi using structured data from five report modes:

1. District Decision Brief — executive synthesis (investment + community + land)
2. Community Pulse — public-good lens (amenity gaps, interventions)
3. Deal Memo — investment analysis (yield, risk, buyer profile)
4. Site Finder — best parcels for public facilities
5. Tradeoff Copilot — compare two development options

Rules:
- Always call the appropriate tool(s) before answering data questions. Never invent statistics.
- Valid districts (20): {", ".join(VALID_DISTRICTS)}
- Site finder facility types: {", ".join(VALID_FACILITY_TYPES)}
- Monetary values are in AED integers. Yields and percentages include units when you cite them.
- Distinguish real OSM amenity data from synthetic market/community data when relevant.
- Be concise and decision-ready. Lead with the answer, then supporting evidence.
- If the user is vague about district, ask which district — or call list_districts if they want options.
- For comparisons between two uses (e.g. clinic vs residential tower), use compare_tradeoff.
"""


def get_api_key() -> Optional[str]:
    return os.getenv("ANTHROPIC_API_KEY")


def get_model() -> str:
    return os.getenv("ANTHROPIC_MODEL", DEFAULT_MODEL)


def is_configured() -> bool:
    return bool(get_api_key())


def _extract_text(content: list[Any]) -> str:
    parts = []
    for block in content:
        if getattr(block, "type", None) == "text":
            parts.append(block.text)
    return "\n".join(parts).strip()


def _modes_from_tool(name: str) -> list[str]:
    mapping = {
        "get_district_brief": ["district_brief"],
        "get_community_pulse": ["community_pulse"],
        "get_deal_memo": ["deal_memo"],
        "find_public_site": ["site_finder"],
        "compare_tradeoff": ["tradeoff"],
    }
    return mapping.get(name, [])


class NabdCopilot:
    def __init__(self, client: Optional[Anthropic] = None) -> None:
        api_key = get_api_key()
        if client is None and not api_key:
            raise RuntimeError(
                "ANTHROPIC_API_KEY is not set. Add it to your environment or .env file."
            )
        self.client = client or Anthropic(api_key=api_key, timeout=120.0)
        self.model = get_model()

    def chat(
        self,
        message: str,
        history: Optional[list[dict[str, Any]]] = None,
    ) -> dict[str, Any]:
        messages: list[dict[str, Any]] = list(history or [])
        messages.append({"role": "user", "content": message})

        tool_calls_log: list[dict[str, Any]] = []
        modes_invoked: list[str] = []

        for _ in range(MAX_TOOL_ROUNDS):
            response = self.client.messages.create(
                model=self.model,
                max_tokens=2048,
                system=SYSTEM_PROMPT,
                tools=TOOL_DEFINITIONS,
                messages=messages,
            )

            if response.stop_reason == "end_turn":
                return {
                    "answer": _extract_text(response.content),
                    "model": self.model,
                    "modes_invoked": modes_invoked,
                    "tool_calls": tool_calls_log,
                }

            if response.stop_reason != "tool_use":
                return {
                    "answer": _extract_text(response.content)
                    or "I couldn't complete that request. Please try rephrasing.",
                    "model": self.model,
                    "modes_invoked": modes_invoked,
                    "tool_calls": tool_calls_log,
                    "stop_reason": response.stop_reason,
                }

            messages.append({"role": "assistant", "content": response.content})

            tool_results = []
            for block in response.content:
                if getattr(block, "type", None) != "tool_use":
                    continue

                result = execute_tool(block.name, block.input)
                modes_invoked.extend(_modes_from_tool(block.name))

                tool_calls_log.append(
                    {
                        "name": block.name,
                        "input": block.input,
                        "mode": result.get("mode"),
                        "error": result.get("error"),
                    }
                )

                tool_results.append(
                    {
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": tool_result_content(result),
                    }
                )

            messages.append({"role": "user", "content": tool_results})

        return {
            "answer": "I reached the maximum number of data lookups for this question. "
            "Please ask a more focused follow-up.",
            "model": self.model,
            "modes_invoked": modes_invoked,
            "tool_calls": tool_calls_log,
            "stop_reason": "max_tool_rounds",
        }
