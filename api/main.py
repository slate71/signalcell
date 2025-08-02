from fastapi import FastAPI
from pydantic import BaseModel
from typing import Any, Dict
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

app = FastAPI(title="SignalCell API", version="0.1.0")

class GitHubEvent(BaseModel):
    event_type: str
    payload: Dict[str, Any]
    timestamp: str

@app.get("/")
async def root():
    return {"message": "SignalCell API"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/api/interpret")
async def interpret_event(event: GitHubEvent):
    logging.info(f"Received GitHub event: {event.event_type} at {event.timestamp}")
    logging.info(f"Payload: {event.payload}")
    return {"message": "Event received", "event_type": event.event_type}
