
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from agent import analyze_incident
from memory import learn_from_incident
from datetime import datetime, timezone
import uuid
import os
import secrets

load_dotenv()

app = FastAPI(
    title="IncidentMind AI",
    description="Self-learning IT Incident Response Agent",
    version="1.0.0"
)

# Frontend access configuration
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

frontend_url = os.getenv("FRONTEND_URL", "").strip()

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Deployment access protection
security = HTTPBasic(auto_error=False)

DEMO_USERNAME = os.getenv("DEMO_USERNAME", "")
DEMO_PASSWORD = os.getenv("DEMO_PASSWORD", "")
REQUIRE_AUTH = os.getenv("REQUIRE_AUTH", "false").lower() == "true"


def verify_access(
    credentials: HTTPBasicCredentials = Depends(security)
):
    if not REQUIRE_AUTH:
        return

    if not DEMO_USERNAME or not DEMO_PASSWORD:
        raise HTTPException(
            status_code=503,
            detail="Authentication is not configured."
        )

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Basic"}
        )

    username_valid = secrets.compare_digest(
        credentials.username.encode("utf-8"),
        DEMO_USERNAME.encode("utf-8")
    )

    password_valid = secrets.compare_digest(
        credentials.password.encode("utf-8"),
        DEMO_PASSWORD.encode("utf-8")
    )

    if not (username_valid and password_valid):
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Basic"}
        )


# Temporary incident storage
incidents = {}


class IncidentRequest(BaseModel):
    description: str = Field(
        min_length=10,
        max_length=5000
    )
    use_memory: bool = True


class ResolutionRequest(BaseModel):
    incident_id: str
    root_cause: str = Field(
        min_length=1,
        max_length=3000
    )
    resolution: str = Field(
        min_length=1,
        max_length=5000
    )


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
def analyze(
    request: IncidentRequest,
    access=Depends(verify_access)
):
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
def resolve(
    request: ResolutionRequest,
    access=Depends(verify_access)
):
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
def get_incidents(access=Depends(verify_access)):
    return list(reversed(list(incidents.values())))
