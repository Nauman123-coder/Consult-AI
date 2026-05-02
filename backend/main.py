"""
Consultant Agent - FastAPI Backend
University matching AI consultant for high school graduates.
"""

import os
import json
import sqlite3
import asyncio
import tempfile
import hashlib
from pathlib import Path
from datetime import datetime
from typing import Optional, List
import logging

from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel
import anthropic
import aiosqlite

from university_db import get_all_universities, search_universities

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ─── App Setup ────────────────────────────────────────────────────────────────
app = FastAPI(title="Consultant Agent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Database Setup ────────────────────────────────────────────────────────────
DB_DIR = Path.home() / ".consultant_agent"
DB_DIR.mkdir(exist_ok=True)
DB_PATH = DB_DIR / "profile.db"
UPLOADS_DIR = DB_DIR / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.executescript("""
            CREATE TABLE IF NOT EXISTS profile (
                id INTEGER PRIMARY KEY,
                name TEXT,
                email TEXT,
                phone TEXT,
                nationality TEXT,
                date_of_birth TEXT,
                gpa REAL,
                gpa_scale TEXT DEFAULT '4.0',
                sat_score INTEGER,
                act_score INTEGER,
                ielts_score REAL,
                toefl_score INTEGER,
                ap_courses TEXT,
                ib_score INTEGER,
                target_fields TEXT,
                target_countries TEXT,
                target_degree TEXT DEFAULT 'Undergraduate',
                budget_min INTEGER,
                budget_max INTEGER,
                scholarship_required INTEGER DEFAULT 0,
                extracurriculars TEXT,
                leadership TEXT,
                sports TEXT,
                volunteer_work TEXT,
                research_experience TEXT,
                work_experience TEXT,
                languages TEXT,
                skills TEXT,
                awards TEXT,
                projects TEXT,
                essay_themes TEXT,
                personality_notes TEXT,
                last_updated TEXT
            );

            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT,
                original_name TEXT,
                file_type TEXT,
                file_hash TEXT UNIQUE,
                extracted_text TEXT,
                document_type TEXT,
                ai_summary TEXT,
                uploaded_at TEXT
            );

            CREATE TABLE IF NOT EXISTS chat_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                role TEXT,
                content TEXT,
                timestamp TEXT,
                message_type TEXT DEFAULT 'chat'
            );

            CREATE TABLE IF NOT EXISTS university_matches (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                university_id TEXT,
                match_score REAL,
                match_reasons TEXT,
                category TEXT,
                generated_at TEXT
            );

            CREATE TABLE IF NOT EXISTS preferences (
                key TEXT PRIMARY KEY,
                value TEXT
            );
        """)
        await db.commit()
        # Ensure default profile row exists
        cursor = await db.execute("SELECT COUNT(*) FROM profile")
        count = (await cursor.fetchone())[0]
        if count == 0:
            await db.execute("INSERT INTO profile (id, last_updated) VALUES (1, ?)", [datetime.now().isoformat()])
            await db.commit()

@app.on_event("startup")
async def startup():
    await init_db()
    logger.info(f"Database initialized at {DB_PATH}")

# ─── Models ───────────────────────────────────────────────────────────────────
class ChatMessage(BaseModel):
    message: str
    api_key: str

class UpdateProfile(BaseModel):
    api_key: str
    field: str
    value: str

class MatchRequest(BaseModel):
    api_key: str
    filters: Optional[dict] = None

class ApiKeyModel(BaseModel):
    api_key: str

# ─── Helpers ──────────────────────────────────────────────────────────────────
async def get_profile() -> dict:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT * FROM profile WHERE id=1")
        row = await cursor.fetchone()
        return dict(row) if row else {}

async def get_documents() -> list:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT * FROM documents ORDER BY uploaded_at DESC")
        rows = await cursor.fetchall()
        return [dict(r) for r in rows]

async def get_chat_history(limit=30) -> list:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "SELECT role, content FROM chat_history ORDER BY id DESC LIMIT ?", [limit]
        )
        rows = await cursor.fetchall()
        return list(reversed([dict(r) for r in rows]))

def build_profile_context(profile: dict, documents: list) -> str:
    parts = ["## STUDENT PROFILE\n"]
    fields_map = {
        "name": "Name", "nationality": "Nationality", "gpa": "GPA",
        "gpa_scale": "GPA Scale", "sat_score": "SAT Score", "act_score": "ACT Score",
        "ielts_score": "IELTS", "toefl_score": "TOEFL", "ap_courses": "AP Courses",
        "ib_score": "IB Score", "target_fields": "Target Fields",
        "target_countries": "Preferred Countries", "target_degree": "Target Degree",
        "budget_min": "Min Budget (USD)", "budget_max": "Max Budget (USD)",
        "scholarship_required": "Scholarship Required",
        "extracurriculars": "Extracurriculars", "leadership": "Leadership",
        "sports": "Sports", "volunteer_work": "Volunteer Work",
        "research_experience": "Research Experience", "work_experience": "Work Experience",
        "languages": "Languages", "skills": "Skills", "awards": "Awards",
        "projects": "Projects", "essay_themes": "Essay Themes",
    }
    for key, label in fields_map.items():
        val = profile.get(key)
        if val and val not in [None, "", "null", 0]:
            parts.append(f"- **{label}**: {val}")

    if documents:
        parts.append("\n## UPLOADED DOCUMENTS\n")
        for doc in documents:
            parts.append(f"### {doc['document_type']} — {doc['original_name']}")
            if doc.get('ai_summary'):
                parts.append(f"**Summary**: {doc['ai_summary']}")
            if doc.get('extracted_text'):
                parts.append(f"**Content**:\n{doc['extracted_text'][:2000]}")
    return "\n".join(parts)

def extract_text_from_file(filepath: str, filename: str) -> str:
    """Extract text from PDF, DOCX, or TXT files."""
    ext = Path(filename).suffix.lower()
    try:
        if ext == ".pdf":
            import PyPDF2
            with open(filepath, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                text = ""
                for page in reader.pages:
                    text += page.extract_text() + "\n"
            return text.strip()
        elif ext in [".docx", ".doc"]:
            from docx import Document
            doc = Document(filepath)
            return "\n".join([para.text for para in doc.paragraphs])
        elif ext in [".txt", ".md"]:
            with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                return f.read()
        elif ext in [".jpg", ".jpeg", ".png", ".webp"]:
            return f"[Image file: {filename} — visual content processed]"
        else:
            return f"[File: {filename}]"
    except Exception as e:
        logger.error(f"Text extraction error: {e}")
        return f"[Could not extract text from {filename}: {str(e)}]"

async def classify_and_summarize_document(client: anthropic.Anthropic, text: str, filename: str) -> dict:
    """Use Claude to classify document type and create a summary."""
    try:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=500,
            messages=[{
                "role": "user",
                "content": f"""Analyze this document from a high school student's application portfolio.

Filename: {filename}
Content (first 1500 chars): {text[:1500]}

Respond with ONLY a JSON object:
{{
  "document_type": "one of: Transcript, Test Scores, Certificate, Award, Essay, Resume/CV, Recommendation Letter, Project Description, Achievement, Research Paper, Other",
  "summary": "2-3 sentence summary of key information relevant for university applications",
  "key_metrics": "any important numbers/scores/grades found",
  "relevance": "why this matters for college applications"
}}"""
            }]
        )
        content = response.content[0].text
        # Strip JSON fences
        content = content.replace("```json", "").replace("```", "").strip()
        return json.loads(content)
    except Exception as e:
        logger.error(f"Classification error: {e}")
        return {"document_type": "Other", "summary": f"Document: {filename}", "key_metrics": "", "relevance": ""}

# ─── API Endpoints ────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "db": str(DB_PATH)}

@app.get("/profile")
async def get_profile_endpoint():
    profile = await get_profile()
    documents = await get_documents()
    return {"profile": profile, "documents": documents}

@app.post("/profile/update")
async def update_profile_field(data: UpdateProfile):
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            f"UPDATE profile SET {data.field}=?, last_updated=? WHERE id=1",
            [data.value, datetime.now().isoformat()]
        )
        await db.commit()
    return {"success": True}

@app.post("/profile/update-bulk")
async def update_profile_bulk(updates: dict):
    profile_data = updates.get("profile", {})
    if not profile_data:
        return {"success": False, "error": "No profile data"}
    
    allowed_fields = [
        "name", "email", "phone", "nationality", "date_of_birth",
        "gpa", "gpa_scale", "sat_score", "act_score", "ielts_score", "toefl_score",
        "ap_courses", "ib_score", "target_fields", "target_countries", "target_degree",
        "budget_min", "budget_max", "scholarship_required",
        "extracurriculars", "leadership", "sports", "volunteer_work",
        "research_experience", "work_experience", "languages", "skills",
        "awards", "projects", "essay_themes", "personality_notes"
    ]
    
    set_parts = []
    values = []
    for field, val in profile_data.items():
        if field in allowed_fields:
            set_parts.append(f"{field}=?")
            values.append(val)
    
    if set_parts:
        values.append(datetime.now().isoformat())
        async with aiosqlite.connect(DB_PATH) as db:
            await db.execute(
                f"UPDATE profile SET {', '.join(set_parts)}, last_updated=? WHERE id=1",
                values
            )
            await db.commit()
    return {"success": True}

@app.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    api_key: str = Form(...)
):
    if not api_key:
        raise HTTPException(400, "API key required")
    
    # Read file
    content = await file.read()
    file_hash = hashlib.md5(content).hexdigest()
    
    # Check duplicate
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute("SELECT id, original_name FROM documents WHERE file_hash=?", [file_hash])
        existing = await cursor.fetchone()
        if existing:
            return {"success": True, "message": f"Document already uploaded: {existing[1]}", "duplicate": True}
    
    # Save file
    safe_name = f"{file_hash}_{file.filename}"
    filepath = UPLOADS_DIR / safe_name
    with open(filepath, "wb") as f:
        f.write(content)
    
    # Extract text
    extracted_text = extract_text_from_file(str(filepath), file.filename)
    
    # Classify with Claude
    client = anthropic.Anthropic(api_key=api_key)
    classification = await classify_and_summarize_document(client, extracted_text, file.filename)
    
    # Store in DB
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            """INSERT INTO documents 
               (filename, original_name, file_type, file_hash, extracted_text, document_type, ai_summary, uploaded_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            [safe_name, file.filename, Path(file.filename).suffix,
             file_hash, extracted_text,
             classification.get("document_type", "Other"),
             classification.get("summary", ""), datetime.now().isoformat()]
        )
        await db.commit()
    
    # Auto-update profile from document
    await auto_extract_profile_data(client, extracted_text, classification)
    
    return {
        "success": True,
        "document_type": classification.get("document_type"),
        "summary": classification.get("summary"),
        "key_metrics": classification.get("key_metrics"),
    }

async def auto_extract_profile_data(client, text: str, classification: dict):
    """Auto-extract and update profile fields from document."""
    try:
        doc_type = classification.get("document_type", "")
        if doc_type in ["Transcript", "Test Scores", "Resume/CV", "Certificate"]:
            response = client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=400,
                messages=[{
                    "role": "user",
                    "content": f"""Extract student profile data from this {doc_type}.
Content: {text[:2000]}

Return ONLY a JSON with any fields you can find (omit fields not present):
{{
  "gpa": float or null,
  "sat_score": integer or null,
  "act_score": integer or null,
  "ielts_score": float or null,
  "toefl_score": integer or null,
  "ib_score": integer or null,
  "name": "string or null",
  "languages": "comma-separated or null",
  "skills": "comma-separated or null",
  "awards": "description or null"
}}"""
                }]
            )
            content = response.content[0].text.replace("```json", "").replace("```", "").strip()
            data = json.loads(content)
            
            async with aiosqlite.connect(DB_PATH) as db:
                for field, val in data.items():
                    if val and val not in [None, "null", ""]:
                        await db.execute(
                            f"UPDATE profile SET {field}=?, last_updated=? WHERE id=1 AND ({field} IS NULL OR {field}='')",
                            [str(val), datetime.now().isoformat()]
                        )
                await db.commit()
    except Exception as e:
        logger.error(f"Auto-extract error: {e}")

@app.delete("/documents/{doc_id}")
async def delete_document(doc_id: int):
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute("SELECT filename FROM documents WHERE id=?", [doc_id])
        row = await cursor.fetchone()
        if row:
            file_path = UPLOADS_DIR / row[0]
            if file_path.exists():
                file_path.unlink()
        await db.execute("DELETE FROM documents WHERE id=?", [doc_id])
        await db.commit()
    return {"success": True}

@app.get("/chat/history")
async def get_history():
    history = await get_chat_history(50)
    return {"history": history}

@app.post("/chat/clear")
async def clear_chat():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("DELETE FROM chat_history")
        await db.commit()
    return {"success": True}

@app.post("/chat/message")
async def chat_message(data: ChatMessage):
    """Stream chat response from Claude."""
    profile = await get_profile()
    documents = await get_documents()
    history = await get_chat_history(20)
    profile_context = build_profile_context(profile, documents)
    unis_context = json.dumps(get_all_universities(), indent=2)[:8000]

    system_prompt = f"""You are an elite university admissions consultant — the best in the world. You have deep expertise in:
- Global university admissions (US, UK, Canada, Australia, Europe, Asia)
- Scholarship strategy and financial aid
- Application essay coaching
- Academic profile evaluation
- Extracurricular positioning

You have access to the student's complete profile and documents below. Be specific, data-driven, and highly personalized.
When suggesting universities, always explain WHY they're a match based on the student's specific profile.
Be conversational but expert. Ask clarifying questions when needed to give better advice.
Proactively identify gaps in the student's profile and suggest improvements.
When the student asks for university recommendations, use the database provided and be specific.

{profile_context}

## UNIVERSITY DATABASE SAMPLE (200+ universities available):
{unis_context}

Today's date: {datetime.now().strftime('%B %d, %Y')}
"""

    # Save user message
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "INSERT INTO chat_history (role, content, timestamp) VALUES (?, ?, ?)",
            ["user", data.message, datetime.now().isoformat()]
        )
        await db.commit()

    # Build messages for Claude
    messages = history + [{"role": "user", "content": data.message}]

    async def generate():
        client = anthropic.Anthropic(api_key=data.api_key)
        full_response = ""
        try:
            with client.messages.stream(
                model="claude-sonnet-4-20250514",
                max_tokens=2000,
                system=system_prompt,
                messages=messages,
                tools=[{"type": "web_search_20250305", "name": "web_search"}]
            ) as stream:
                for text in stream.text_stream:
                    full_response += text
                    yield f"data: {json.dumps({'text': text})}\n\n"
        except Exception as e:
            # Fallback without web search if unsupported
            try:
                with client.messages.stream(
                    model="claude-sonnet-4-20250514",
                    max_tokens=2000,
                    system=system_prompt,
                    messages=messages
                ) as stream:
                    for text in stream.text_stream:
                        full_response += text
                        yield f"data: {json.dumps({'text': text})}\n\n"
            except Exception as e2:
                yield f"data: {json.dumps({'error': str(e2)})}\n\n"
                return

        # Save assistant response
        async with aiosqlite.connect(DB_PATH) as db:
            await db.execute(
                "INSERT INTO chat_history (role, content, timestamp) VALUES (?, ?, ?)",
                ["assistant", full_response, datetime.now().isoformat()]
            )
            await db.commit()
        
        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")

@app.post("/match/universities")
async def match_universities(data: MatchRequest):
    """Generate AI-powered university matches."""
    profile = await get_profile()
    documents = await get_documents()
    profile_context = build_profile_context(profile, documents)
    
    all_unis = get_all_universities()
    filters = data.filters or {}
    
    # Apply hard filters
    filtered_unis = all_unis
    if filters.get("country"):
        countries = [c.strip() for c in filters["country"].split(",")]
        filtered_unis = [u for u in filtered_unis if any(
            c.lower() in u["country"].lower() for c in countries
        )]
    if filters.get("field"):
        fields = [f.strip() for f in filters["field"].split(",")]
        filtered_unis = [u for u in filtered_unis if any(
            any(f.lower() in uf.lower() for uf in u["fields"]) for f in fields
        )]
    if filters.get("max_tuition"):
        filtered_unis = [u for u in filtered_unis if u["tuition_usd"] <= int(filters["max_tuition"])]
    if filters.get("scholarship_only"):
        filtered_unis = [u for u in filtered_unis if u["scholarships"]]
    
    if not filtered_unis:
        filtered_unis = all_unis[:30]
    
    unis_json = json.dumps(filtered_unis[:40], indent=2)
    
    client = anthropic.Anthropic(api_key=data.api_key)
    
    prompt = f"""You are an expert university admissions consultant. Analyze this student's profile and match them with universities.

{profile_context}

## AVAILABLE UNIVERSITIES:
{unis_json}

## TASK:
Analyze the student's complete profile and return a JSON array of university matches.
For each match, assign a score 0-100 and categorize as "Dream" (score 70-100), "Target" (score 40-69), or "Safety" (score 20-39).

Consider:
- Academic match (GPA, test scores vs. university averages/ranges)
- Field alignment (student's interests vs. university strengths)
- Financial fit (tuition vs. student's budget)
- Geography preferences
- Scholarship opportunities
- Overall profile strength vs. acceptance rate

Return ONLY a JSON array (no markdown):
[
  {{
    "university_id": "id from database",
    "match_score": 85,
    "category": "Dream|Target|Safety",
    "match_reasons": ["specific reason 1", "specific reason 2", "specific reason 3"],
    "strengths": "Why this is a great fit in 1-2 sentences",
    "concerns": "Any challenges or gaps to address",
    "application_tip": "One specific actionable tip for applying to this school"
  }}
]

Return 10-15 universities covering all three categories. Be realistic and data-driven."""

    try:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4000,
            messages=[{"role": "user", "content": prompt}]
        )
        content = response.content[0].text.replace("```json", "").replace("```", "").strip()
        matches = json.loads(content)
        
        # Enrich with university details
        unis_by_id = {u["id"]: u for u in all_unis}
        enriched = []
        for match in matches:
            uid = match.get("university_id")
            if uid and uid in unis_by_id:
                enriched.append({**unis_by_id[uid], **match})
        
        # Save to DB
        async with aiosqlite.connect(DB_PATH) as db:
            await db.execute("DELETE FROM university_matches")
            for m in enriched:
                await db.execute(
                    "INSERT INTO university_matches (university_id, match_score, match_reasons, category, generated_at) VALUES (?,?,?,?,?)",
                    [m.get("university_id"), m.get("match_score"), 
                     json.dumps(m.get("match_reasons", [])),
                     m.get("category"), datetime.now().isoformat()]
                )
            await db.commit()
        
        return {"matches": enriched, "total": len(enriched), "filters_applied": filters}
    except Exception as e:
        logger.error(f"Matching error: {e}")
        raise HTTPException(500, f"Matching failed: {str(e)}")

@app.get("/match/saved")
async def get_saved_matches():
    """Get previously generated matches."""
    all_unis = get_all_universities()
    unis_by_id = {u["id"]: u for u in all_unis}
    
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "SELECT * FROM university_matches ORDER BY match_score DESC"
        )
        rows = await cursor.fetchall()
    
    matches = []
    for row in rows:
        d = dict(row)
        uid = d["university_id"]
        if uid in unis_by_id:
            uni_data = unis_by_id[uid]
            matches.append({
                **uni_data,
                "match_score": d["match_score"],
                "category": d["category"],
                "match_reasons": json.loads(d.get("match_reasons", "[]")),
                "generated_at": d["generated_at"]
            })
    return {"matches": matches}

@app.post("/profile/analyze")
async def analyze_profile(data: ApiKeyModel):
    """Full AI analysis of the student's profile."""
    profile = await get_profile()
    documents = await get_documents()
    profile_context = build_profile_context(profile, documents)
    
    client = anthropic.Anthropic(api_key=data.api_key)
    
    prompt = f"""Analyze this student's university application profile comprehensively.

{profile_context}

Provide a detailed analysis in the following JSON format (return ONLY JSON):
{{
  "overall_score": 0-100,
  "profile_strength": "Exceptional|Strong|Moderate|Developing|Incomplete",
  "academic_assessment": "Assessment of academic credentials",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "improvement_areas": [
    {{"area": "Test Scores", "action": "specific actionable advice", "priority": "High|Medium|Low"}},
    {{"area": "Extracurriculars", "action": "specific actionable advice", "priority": "High|Medium|Low"}}
  ],
  "estimated_range": {{
    "top_reach": "Top universities realistically reachable",
    "solid_target": "Solid target universities",
    "safe_options": "Safe acceptance universities"
  }},
  "unique_value_proposition": "What makes this student stand out in 2-3 sentences",
  "next_steps": ["immediate action 1", "immediate action 2", "immediate action 3"],
  "missing_information": ["what's missing that would help assessment"]
}}"""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=2000,
        messages=[{"role": "user", "content": prompt}]
    )
    content = response.content[0].text.replace("```json", "").replace("```", "").strip()
    analysis = json.loads(content)
    return {"analysis": analysis}

@app.post("/preferences")
async def save_preference(data: dict):
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)",
            [data["key"], data["value"]]
        )
        await db.commit()
    return {"success": True}

@app.get("/preferences/{key}")
async def get_preference(key: str):
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute("SELECT value FROM preferences WHERE key=?", [key])
        row = await cursor.fetchone()
        return {"value": row[0] if row else None}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
