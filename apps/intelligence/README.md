# Nabd Abu Dhabi — City Intelligence Engine

AI map copilot for Abu Dhabi district intelligence. Python backend with five structured report modes and a Claude-powered natural language copilot layer.

## Features

- **5 report modes** — district brief, community pulse, deal memo, site finder, tradeoff analysis
- **Deterministic JSON engine** — all scoring from CSV data (real OSM amenities + synthetic market data)
- **Claude copilot** — natural language queries via `/chat` with tool-calling into the engine
- **FastAPI** — REST endpoints for each mode + district lookup

## Quick start

```powershell
cd e:\Nabd
pip install -r requirements.txt
copy .env.example .env
# Set ANTHROPIC_API_KEY in .env for /chat

$env:PYTHONPATH = "e:\Nabd"
python -m pytest tests/ -v
python -m uvicorn api.main:app --reload --app-dir e:\Nabd
```

API docs: http://127.0.0.1:8000/docs

## Run inside this monorepo (macOS / Linux)

This backend powers the chat box in `apps/web`. The web app talks to it through
the `apps/web/app/api/chat/route.ts` proxy, configured via `NABD_API_URL`
(defaults to `http://127.0.0.1:8000`).

```bash
cd apps/intelligence
python3 -m venv .venv
./.venv/bin/pip install -r requirements.txt

cp .env.example .env
# Set ANTHROPIC_API_KEY in .env so /chat works

PYTHONPATH=. ./.venv/bin/python -m uvicorn api.main:app --reload
```

Then run the web app from the repo root with `pnpm dev` (or `pnpm --filter web dev`)
and chat with Nabd from the UI.

## Project structure

```
nabd/
├── data/           # 7 CSV datasets
├── engine/         # Data loader, utils, modes 1–5
├── api/            # FastAPI routes + Claude copilot
└── tests/
```

## Environment

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | For `/chat` only | Claude API key |
| `ANTHROPIC_MODEL` | No | Defaults to `claude-sonnet-4-6` |
| `PYTHONPATH` | Yes | Set to project root |

## License

MIT
