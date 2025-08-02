---
description: Use FastAPI for Python API development
globs: "*.py, requirements.txt, pyproject.toml"
alwaysApply: false
---

Default to using FastAPI for Python API development.

## Framework & Tools

- Use FastAPI instead of Flask or Django
- Use Pydantic for data validation and serialization
- Use `uvicorn` for development server
- Use `python -m pip` for package management
- Use `python -m uvicorn main:app --reload` for development

## Project Structure

```
api/
├── main.py          # FastAPI app entry point
├── requirements.txt # Python dependencies
├── models/          # Pydantic models
├── routers/         # API route handlers
└── services/        # Business logic
```

## Basic FastAPI Setup

```python#main.py
from fastapi import FastAPI

app = FastAPI(title="SignalCell API", version="1.0.0")

@app.get("/")
async def root():
    return {"message": "Hello SignalCell"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
```

## Running the API

```bash
# Install dependencies
python -m pip install -r requirements.txt

# Run development server
python -m uvicorn main:app --reload --host 0.0.0.0 --port 3000
```

## Common Patterns

- Use async/await for handlers
- Use Pydantic models for request/response schemas
- Use dependency injection for database connections
- Use APIRouter for organizing routes
- Use middleware for cross-cutting concerns