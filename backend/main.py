from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from agent import analyze_incident
from memory import learn_from_incident
from datetime import datetime, timezone
import uuid

app = FastAPI(
    title="IncidentMind AI",
    description="Self-learning IT Incident Response Agent",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Temporary incident storage
incidents = {}


class IncidentRequest(BaseModel):
    description: str = Field(min_length=10)
    use_memory: bool = True


class ResolutionRequest(BaseModel):
    incident_id: str
    root_cause: str = Field(min_length=1)
    resolution: str = Field(min_length=1)


@app.get("/")
def home():
    return {
        "message": "IncidentMind AI Backend is running",
        "status": "online"
    }


@app.get("/api/health")
def health():
    return {
        "backend": "online",
        "memory_provider": "Hindsight",
        "ai_provider": "Groq"
    }


@app.post("/api/analyze")
def analyze(request: IncidentRequest):

    try:
        result = analyze_incident(
            request.description,
            request.use_memory
        )

        incident_id = "INC-" + uuid.uuid4().hex[:8].upper()

        incident = {
            "incident_id": incident_id,
            "description": request.description,
            "analysis": result["analysis"],
            "memories": result["memories"],
            "memory_count": result["memory_count"],
            "memory_enabled": request.use_memory,
            "status": "Open",
            "created_at": datetime.now(
                timezone.utc
            ).isoformat()
        }

        incidents[incident_id] = incident

        return incident

    except Exception as e:
        print("Analysis error:", type(e).__name__)
        raise HTTPException(
            status_code=502,
            detail="Incident analysis failed. Check backend logs."
        )


@app.post("/api/resolve")
def resolve(request: ResolutionRequest):

    if request.incident_id not in incidents:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    incident = incidents[request.incident_id]

    if incident["status"] == "Resolved":
        raise HTTPException(
            status_code=409,
            detail="Incident already resolved"
        )

    try:
        learn_from_incident(
            request.incident_id,
            incident["description"],
            request.root_cause,
            request.resolution
        )

        incident["status"] = "Resolved"
        incident["root_cause"] = request.root_cause
        incident["resolution"] = request.resolution

        return {
            "message": "Incident resolved and stored in Hindsight memory",
            "incident_id": request.incident_id,
            "memory_updated": True
        }

    except Exception as e:
        print("Memory error:", type(e).__name__)
        raise HTTPException(
            status_code=502,
            detail="Failed to update Hindsight memory."
        )


@app.get("/api/incidents")
def get_incidents():
    return list(reversed(list(incidents.values())))