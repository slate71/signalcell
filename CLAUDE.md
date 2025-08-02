---
description: SignalCell project-wide instructions
globs: "*"
alwaysApply: false
---

# SignalCell

A multi-component system for processing GitHub events and API services.

## Project Structure

- `worker/` - TypeScript/Bun GitHub event ingest worker
- `api/` - Python/FastAPI REST API server
- Root - Project documentation and configuration

## Components

### Worker (TypeScript/Bun)
- Polls GitHub events API
- Filters for relevant event types
- Forwards events to API layer
- See `worker/CLAUDE.md` for Bun-specific instructions

### API (Python/FastAPI)
- Receives events from worker
- Processes and stores event data
- Provides REST API endpoints
- See `api/CLAUDE.md` for FastAPI-specific instructions

## Development

Each component can be developed and run independently:

```bash
# Worker
cd worker && bun run dev

# API  
cd api && python -m uvicorn main:app --reload
```

## Environment Variables

- `GITHUB_TOKEN` - GitHub personal access token (in worker/.env)