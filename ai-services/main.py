from fastapi import FastAPI, HTTPException, Query, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import httpx
import os
from dotenv import load_dotenv
from PIL import Image
import io

load_dotenv()

app = FastAPI(
    title="Plant Exchange AI Service",
    description="AI-powered plant identification and search",
    version="1.0.0"
)

# ── CORS ──────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PERENUAL_API_KEY = os.getenv("PERENUAL_API_KEY", "")
PERENUAL_BASE_URL = "https://perenual.com/api"


# ── Health check ──────────────────────────────────
@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "plant-ai",
        "perenual_configured": bool(PERENUAL_API_KEY)
    }


# ── Plant search via Perenual ─────────────────────
@app.get("/plants/search")
async def search_plants(
    q: str = Query(..., description="Plant name to search"),
    page: int = Query(1, description="Page number")
):
    """
    Search plants from Perenual API.
    Called by Django backend when plant not found in local catalog.
    """
    if not PERENUAL_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Perenual API key not configured"
        )

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{PERENUAL_BASE_URL}/species-list",
                params={
                    "key": PERENUAL_API_KEY,
                    "q": q,
                    "page": page,
                },
                timeout=10.0
            )
            response.raise_for_status()
            data = response.json()

            # format response
            plants = []
            for plant in data.get("data", []):
                plants.append({
                    "perenual_id": str(plant.get("id")),
                    "name": plant.get("common_name", "Unknown"),
                    "scientific_name": (
                        plant.get("scientific_name", [None])[0]
                        if plant.get("scientific_name") else "Unknown"
                    ),
                    "cycle": clean_perenual_field(plant.get("cycle", "")),
                    "watering": clean_perenual_field(plant.get("watering", "")),
                    "sunlight": clean_perenual_field(
                        plant.get("sunlight", [None])[0]
                        if plant.get("sunlight") else ""
                    ),
                    "image_url": (
                        plant.get("default_image", {}).get("medium_url", "")
                        if plant.get("default_image") else ""
                    ),
                    "source": "perenual"
                })

            return {
                "total": data.get("total", 0),
                "page": data.get("current_page", 1),
                "results": plants
            }

        except httpx.TimeoutException:
            raise HTTPException(
                status_code=504,
                detail="Perenual API timeout"
            )
        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=e.response.status_code,
                detail=f"Perenual API error: {e.response.text}"
            )


# ── Plant detail from Perenual ────────────────────
@app.get("/plants/{perenual_id}")
async def get_plant_detail(perenual_id: int):
    """
    Get detailed plant info from Perenual API.
    Includes care guides, description, images.
    """
    if not PERENUAL_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Perenual API key not configured"
        )

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{PERENUAL_BASE_URL}/species/details/{perenual_id}",
                params={"key": PERENUAL_API_KEY},
                timeout=10.0
            )
            response.raise_for_status()
            plant = response.json()

            return {
                "perenual_id": str(plant.get("id")),
                "name": plant.get("common_name", "Unknown"),
                "scientific_name": (
                    plant.get("scientific_name", [None])[0]
                    if plant.get("scientific_name") else "Unknown"
                ),
                "description": plant.get("description", ""),
                "cycle": plant.get("cycle", ""),
                "watering": plant.get("watering", ""),
                "sunlight": plant.get("sunlight", []),
                "maintenance": plant.get("maintenance", ""),
                "care_level": plant.get("care_level", ""),
                "flowers": plant.get("flowers", False),
                "indoor": plant.get("indoor", False),
                "toxic_to_pets": (
                    plant.get("poisonous_to_pets", False) or
                    plant.get("poisonous_to_humans", False)
                ),
                "image_url": (
                    plant.get("default_image", {}).get("medium_url", "")
                    if plant.get("default_image") else ""
                ),
                "source": "perenual"
            }

        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=e.response.status_code,
                detail=f"Perenual API error: {e.response.text}"
            )


# ── Plant identification from image ───────────────
@app.post("/plants/identify")
async def identify_plant(file: UploadFile = File(...)):
    """
    Basic plant identification from uploaded image.
    Currently returns image analysis metadata.
    Can be extended with a real ML model later.
    """
    # validate file type
    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are accepted"
        )

    # read and validate image
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:  # 5MB limit
        raise HTTPException(
            status_code=400,
            detail="Image too large. Max 5MB."
        )

    try:
        img = Image.open(io.BytesIO(contents))
        width, height = img.size
        format = img.format
        mode = img.mode

        return {
            "status": "received",
            "message": "Image received successfully. ML identification coming in next phase.",
            "image_info": {
                "format": format,
                "size": f"{width}x{height}",
                "mode": mode,
                "file_size_kb": round(len(contents) / 1024, 2)
            },
            "suggestion": "Try searching by plant name in our catalog for now."
        }
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image file: {str(e)}"
        )


# ── Disease detection placeholder ─────────────────
@app.post("/plants/disease-detect")
async def detect_disease(file: UploadFile = File(...)):
    """
    Plant disease detection from image.
    Placeholder — will be extended with ML model.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are accepted"
        )

    contents = await file.read()

    try:
        img = Image.open(io.BytesIO(contents))
        width, height = img.size

        return {
            "status": "received",
            "message": "Disease detection model coming soon.",
            "image_info": {
                "size": f"{width}x{height}",
                "file_size_kb": round(len(contents) / 1024, 2)
            },
            "diseases_detected": [],
            "health_score": None,
            "recommendation": "Ensure adequate water, light, and nutrients for your plant."
        }
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image file: {str(e)}"
        )


# ── Care guide from Perenual ──────────────────────
@app.get("/plants/{perenual_id}/care-guide")
async def get_care_guide(perenual_id: int):
    """Get detailed care guide for a plant from Perenual."""
    if not PERENUAL_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Perenual API key not configured"
        )

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{PERENUAL_BASE_URL}/species-care-guide-list",
                params={
                    "key": PERENUAL_API_KEY,
                    "species_id": perenual_id,
                },
                timeout=10.0
            )
            response.raise_for_status()
            data = response.json()

            guides = []
            for guide in data.get("data", []):
                for section in guide.get("section", []):
                    guides.append({
                        "type": section.get("type", ""),
                        "description": section.get("description", "")
                    })

            return {
                "perenual_id": perenual_id,
                "care_guides": guides
            }

        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=e.response.status_code,
                detail=f"Perenual API error: {e.response.text}"
            )

def clean_perenual_field(value):
    """Remove Perenual upgrade messages from field values."""
    if isinstance(value, str) and "Upgrade" in value:
        return None
    return value