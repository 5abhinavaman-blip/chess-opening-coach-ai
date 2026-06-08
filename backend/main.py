from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import uuid
from datetime import datetime
import re
import os

from models import (
    AnalysisRequest, ELI5Request, TrainingPlanRequest,
    FlashcardRequest, CompareRequest, HistoryItem
)
from prompts import (
    SYSTEM_ROLE, opening_recommendation_prompt, eli5_prompt,
    training_plan_prompt, flashcard_prompt, comparison_prompt
)
from gemini_service import call_gemini

app = FastAPI(title="Chess Opening Coach AI", version="1.0.0")

# CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory history store
history_store: list[dict] = []

# ─── Input Validation ──────────────────────────────────────────────────────────

VALID_MOVE_PATTERN = re.compile(
    r'^([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?'
    r'|O-O(-O)?[+#]?'
    r'|\d+\.+\s*)'
    r'(\s+([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?'
    r'|O-O(-O)?[+#]?))*$',
    re.IGNORECASE
)

def validate_moves(moves: str) -> tuple[bool, str]:
    """Validate chess move notation."""
    moves = moves.strip()

    if not moves:
        return False, "Please enter at least one move (e.g., e4 or e4 e5 Nf3)"

    if len(moves) > 500:
        return False, "Input too long. Please enter a maximum of 500 characters."

    # Basic sanity check: must contain chess-like tokens
    tokens = moves.split()
    valid_token = re.compile(
        r'^(\d+\.+|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?|O-O(-O)?[+#]?)$',
        re.IGNORECASE
    )
    for token in tokens:
        if not valid_token.match(token):
            return False, f"Invalid chess notation detected: '{token}'. Use standard algebraic notation (e.g., e4, Nf3, O-O)."

    return True, ""


# ─── API Routes ────────────────────────────────────────────────────────────────

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "Chess Opening Coach AI is running"}


@app.post("/api/analyze")
async def analyze_opening(req: AnalysisRequest):
    """Main endpoint: analyze moves and recommend openings."""
    is_valid, error_msg = validate_moves(req.moves)
    if not is_valid:
        raise HTTPException(status_code=400, detail=error_msg)

    prompt = opening_recommendation_prompt(req.moves, req.style.value)

    try:
        result = await call_gemini(SYSTEM_ROLE, prompt)
    except ValueError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

    # Save to history
    history_item = {
        "id": str(uuid.uuid4()),
        "moves": req.moves,
        "style": req.style.value,
        "timestamp": datetime.now().isoformat(),
        "result_summary": result.get("position_description", "Analysis complete")[:80]
    }
    history_store.insert(0, history_item)
    if len(history_store) > 20:  # keep last 20
        history_store.pop()

    return {"success": True, "data": result, "history_id": history_item["id"]}


@app.post("/api/eli5")
async def explain_like_five(req: ELI5Request):
    """Explain an opening in very simple terms."""
    is_valid, error_msg = validate_moves(req.moves)
    if not is_valid:
        raise HTTPException(status_code=400, detail=error_msg)

    prompt = eli5_prompt(req.opening_name, req.moves)

    try:
        result = await call_gemini(SYSTEM_ROLE, prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return {"success": True, "data": result}


@app.post("/api/training-plan")
async def generate_training_plan(req: TrainingPlanRequest):
    """Generate a 7-day training plan for an opening."""
    prompt = training_plan_prompt(req.opening_name, req.style.value)

    try:
        result = await call_gemini(SYSTEM_ROLE, prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return {"success": True, "data": result}


@app.post("/api/flashcards")
async def generate_flashcards(req: FlashcardRequest):
    """Generate study flashcards for an opening."""
    is_valid, error_msg = validate_moves(req.moves)
    if not is_valid:
        raise HTTPException(status_code=400, detail=error_msg)

    prompt = flashcard_prompt(req.opening_name, req.moves)

    try:
        result = await call_gemini(SYSTEM_ROLE, prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return {"success": True, "data": result}


@app.post("/api/compare")
async def compare_openings(req: CompareRequest):
    """Compare two chess openings side by side."""
    prompt = comparison_prompt(req.opening_a, req.opening_b, req.moves)

    try:
        result = await call_gemini(SYSTEM_ROLE, prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return {"success": True, "data": result}


@app.get("/api/history")
async def get_history():
    """Return analysis history."""
    return {"success": True, "data": history_store}


@app.get("/api/history/{history_id}")
async def get_history_item(history_id: str):
    """Get a specific history item by ID."""
    item = next((h for h in history_store if h["id"] == history_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="History item not found")
    return {"success": True, "data": item}


# ─── Serve Frontend ────────────────────────────────────────────────────────────

frontend_path = os.path.join(os.path.dirname(__file__), "..", "frontend")

if os.path.exists(frontend_path):
    app.mount("/static", StaticFiles(directory=frontend_path), name="static")

    @app.get("/")
    async def serve_index():
        return FileResponse(os.path.join(frontend_path, "index.html"))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
