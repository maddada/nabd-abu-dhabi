"""Tests for the Claude copilot layer (mocked — no API key required)."""

from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from api.copilot import NabdCopilot
from api.main import app
from api.tools import execute_tool


def _text_block(text: str):
    block = MagicMock()
    block.type = "text"
    block.text = text
    return block


def _tool_use_block(name: str, tool_input: dict, block_id: str = "toolu_1"):
    block = MagicMock()
    block.type = "tool_use"
    block.name = name
    block.input = tool_input
    block.id = block_id
    return block


def test_execute_tool_district_brief():
    result = execute_tool("get_district_brief", {"district": "Al Reem Island"})
    assert result["mode"] == "district_brief"
    assert result["district"] == "Al Reem Island"


def test_execute_tool_invalid_district():
    result = execute_tool("get_district_brief", {"district": "Nowhere"})
    assert "error" in result
    assert "valid_districts" in result


@patch.dict("os.environ", {"ANTHROPIC_API_KEY": "test-key"})
def test_copilot_single_turn():
    mock_client = MagicMock()
    mock_response = MagicMock()
    mock_response.stop_reason = "end_turn"
    mock_response.content = [
        _text_block("Al Reem Island shows strong fundamentals with 7.5% gross yield.")
    ]
    mock_client.messages.create.return_value = mock_response

    copilot = NabdCopilot(client=mock_client)
    result = copilot.chat("Tell me about Al Reem Island investment outlook")

    assert "Al Reem Island" in result["answer"]
    assert result["tool_calls"] == []
    mock_client.messages.create.assert_called_once()


@patch.dict("os.environ", {"ANTHROPIC_API_KEY": "test-key"})
def test_copilot_tool_use_then_answer():
    mock_client = MagicMock()

    tool_response = MagicMock()
    tool_response.stop_reason = "tool_use"
    tool_response.content = [
        _tool_use_block("get_district_brief", {"district": "Al Reem Island"}),
    ]

    final_response = MagicMock()
    final_response.stop_reason = "end_turn"
    final_response.content = [
        _text_block(
            "Al Reem Island has downward price momentum but attractive yield near 8%."
        )
    ]

    mock_client.messages.create.side_effect = [tool_response, final_response]

    copilot = NabdCopilot(client=mock_client)
    result = copilot.chat("What is the investment outlook for Al Reem Island?")

    assert result["modes_invoked"] == ["district_brief"]
    assert len(result["tool_calls"]) == 1
    assert result["tool_calls"][0]["name"] == "get_district_brief"
    assert "yield" in result["answer"].lower()
    assert mock_client.messages.create.call_count == 2


@patch.dict("os.environ", {}, clear=True)
def test_chat_endpoint_requires_api_key():
    client = TestClient(app)
    response = client.post("/chat", json={"message": "Hello"})
    assert response.status_code == 503
    assert "ANTHROPIC_API_KEY" in response.json()["detail"]["error"]


@patch.dict("os.environ", {"ANTHROPIC_API_KEY": "test-key"})
def test_chat_endpoint_success():
    mock_response = {
        "answer": "Test answer about Yas Island.",
        "model": "claude-sonnet-4-6",
        "modes_invoked": [],
        "tool_calls": [],
    }

    with patch("api.main.NabdCopilot") as mock_copilot_cls:
        mock_copilot_cls.return_value.chat.return_value = mock_response
        client = TestClient(app)
        response = client.post(
            "/chat",
            json={"message": "What do you know about Yas Island?"},
        )

    assert response.status_code == 200
    assert response.json()["answer"] == mock_response["answer"]