# IncidentMind AI

### Resolve Faster. Learn Continuously.

A memory-powered IT incident response agent that learns from previously resolved incidents and generates context-aware troubleshooting recommendations using Hindsight and Groq.

## Problem Statement

IT teams frequently encounter recurring technical incidents. Traditional AI assistants provide generic troubleshooting recommendations without remembering previously successful solutions, resulting in repeated investigations and unnecessary effort.

## Proposed Solution

IncidentMind AI integrates persistent memory with large language model reasoning to retrieve historical incident knowledge, recommend relevant solutions, and continuously learn from engineer-confirmed feedback.

## Key Features

- AI-powered incident analysis
- Incident severity assessment
- Root cause hypotheses
- Intelligent troubleshooting recommendations
- Persistent memory using Hindsight
- Continuous learning from engineer feedback
- Incident history and resolution tracking
- Memory insights dashboard
- With-memory versus without-memory AI comparison
- Professional responsive interface

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Python, FastAPI |
| AI Model | GPT OSS 120B through Groq |
| Persistent Memory | Hindsight Cloud |
| Development Agent | Band AI Desktop |
| Agent Runtime | OpenCode |
| Version Control | Git and GitHub |

## System Architecture

```mermaid
flowchart TD
    A[IT Engineer] --> B[React Dashboard]
    B --> C[FastAPI Backend]
    C --> D[Hindsight Recall]
    D --> E[Groq AI Agent]
    C --> E
    E --> F[Incident Analysis]
    F --> B
    B --> G[Engineer Feedback]
    G --> C
    C --> H[Hindsight Retain]
    H --> D
```

## Hindsight Integration

IncidentMind AI uses two core Hindsight operations:

- **Retain:** Stores incident descriptions, confirmed root causes, and successful resolutions.
- **Recall:** Retrieves relevant historical experiences when analyzing a new incident.

The stored memories remain available even after the application restarts.

## Band AI Integration

Band AI Desktop was used with the OpenCode runtime to improve the backend agent's reasoning instructions.

The development agent improved:

- Factual accuracy
- Separation of historical memories and current hypotheses
- Severity assessment instructions
- Actionable troubleshooting recommendations
- Handling of unknown incident details

The changes were reviewed using Git, checked for Python syntax errors, tested through the frontend, and committed.

## Installation and Execution

### Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
HINDSIGHT_API_URL=https://api.hindsight.ai
HINDSIGHT_API_KEY=your_hindsight_api_key
HINDSIGHT_BANK_ID=incidentmind
GROQ_API_KEY=your_groq_api_key
```

Create the corresponding memory bank in Hindsight Cloud.

Start the backend:

```bash
python -m uvicorn main:app --reload --port 8000
```

API documentation: http://localhost:8000/docs

### Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Application URL: http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Backend status |
| GET | /api/health | Service information |
| POST | /api/analyze | Analyze an incident |
| POST | /api/resolve | Store confirmed resolutions |
| GET | /api/incidents | Retrieve session incident history |

## Demonstration Workflow

1. Report an IT incident.
2. Retrieve relevant experiences from Hindsight.
3. Generate memory-enhanced AI recommendations.
4. Submit engineer-confirmed resolution feedback.
5. Store the successful resolution in Hindsight.
6. Report a similar incident.
7. Observe how previous experiences influence recommendations.
8. Compare AI responses with and without memory.
9. Restart the backend and verify persistent memory retrieval.

## Testing Results

- Hindsight memory storage: Passed
- Hindsight memory retrieval: Passed
- Groq AI integration: Passed
- Backend API execution: Passed
- Frontend integration: Passed
- Resolution feedback: Passed
- AI comparison: Passed
- Band AI development workflow: Passed
- Persistent memory after backend restart: Passed
- Cloud backend deployment (Render): Passed
- Cloud frontend deployment (Vercel): Passed
- Demo authentication: Passed
- End-to-end cloud integration: Passed
- Newly learned memory retrieval: Passed

## Current Limitations

- Incident history is stored in temporary backend memory.
- Demonstration incidents and resolution feedback use simulated scenarios.
- AI recommendations require engineer verification.
- Basic demo authentication is implemented.
- Production-grade authentication and role-based access
  control are planned as future enhancements.
- Retrieved memory counts represent memory entries rather than unique incidents.

## Future Enhancements

- Persistent incident database
- Automated log ingestion
- Real-time infrastructure monitoring
- Integration with Jira and ServiceNow
- Role-based access control
- Automated incident escalation
- Advanced memory reasoning and reflection

## Conclusion

IncidentMind AI transforms previously resolved IT incidents into reusable operational intelligence. By combining Hindsight's persistent memory with AI and human feedback, it demonstrates how memory-enabled agents can provide increasingly context-aware incident response recommendations.

**IncidentMind AI — Persistent Intelligence for IT Operations.**

## Live Deployment

- **Live Application:** https://incidentmind-ai-mu.vercel.app
- **Backend API:** https://incidentmind-backend-k4en.onrender.com
- **API Documentation:** https://incidentmind-backend-k4en.onrender.com/docs

### Cloud Infrastructure

- Frontend: Vercel
- Backend: Render
- AI Reasoning: Groq
- Persistent Memory: Hindsight Cloud
- AI-Assisted Development: Band and OpenCode

### Demo Access

The application is protected by authentication.
Demo credentials are available from the project team.

### Deployment Limitations

- Incident history is session-based.
- Learned experiences persist in Hindsight Cloud.
- The free backend may experience cold-start delays.
- Demo incidents are simulated IT failure scenarios.