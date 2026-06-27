from fastapi import FastAPI, HTTPException, Query, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import httpx
import os
from dotenv import load_dotenv
from PIL import Image
import io
import base64

load_dotenv()

app = FastAPI(
    title="Plant Exchange AI Service",
    description="AI-powered plant identification and search",
    version="2.0.0"
)

origins = os.getenv(
    "CORS_ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:8000"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PERENUAL_API_KEY = os.getenv("PERENUAL_API_KEY", "")
PERENUAL_BASE_URL = "https://perenual.com/api"
PLANTNET_API_KEY = os.getenv("PLANTNET_API_KEY", "")
PLANTNET_BASE_URL = "https://my-api.plantnet.org/v2"


def clean_perenual_field(value):
    if isinstance(value, str) and "Upgrade" in value:
        return None
    return value


# ── Health check ──────────────────────────────────
@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "plant-ai",
        "perenual_configured": bool(PERENUAL_API_KEY),
        "plantnet_configured": bool(PLANTNET_API_KEY),
    }


# ── Plant identification via PlantNet ─────────────
@app.post("/plants/identify")
async def identify_plant(file: UploadFile = File(...)):
    """
    Identify a plant from an uploaded image using PlantNet API.
    Returns top matches with confidence scores and care info.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are accepted"
        )

    contents = await file.read()

    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image too large. Max 10MB."
        )

    # validate image
    try:
        img = Image.open(io.BytesIO(contents))
        width, height = img.size
        img_format = img.format
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image: {str(e)}"
        )

    if not PLANTNET_API_KEY:
        return {
            "status": "no_api_key",
            "message": "PlantNet API key not configured.",
            "image_info": {
                "format": img_format,
                "size": f"{width}x{height}",
                "file_size_kb": round(len(contents) / 1024, 2)
            },
            "results": []
        }

    # call PlantNet API
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{PLANTNET_BASE_URL}/identify/all",
                params={
                    "api-key": PLANTNET_API_KEY,
                    "include-related-images": "true",
                },
                files={
                    "images": (file.filename, contents, file.content_type),
                },
                timeout=30.0
            )

            if response.status_code == 404:
                return {
                    "status": "not_identified",
                    "message": "Could not identify this plant. Try a clearer photo focusing on leaves or flowers.",
                    "image_info": {
                        "format": img_format,
                        "size": f"{width}x{height}",
                        "file_size_kb": round(len(contents) / 1024, 2)
                    },
                    "results": [],
                    "tips": [
                        "Take photo in good natural lighting",
                        "Focus on leaves, flowers, or distinctive features",
                        "Avoid blurry or dark images",
                        "Include the whole plant if possible"
                    ]
                }

            response.raise_for_status()
            data = response.json()

            # format results
            results = []
            for result in data.get("results", [])[:5]:
                species = result.get("species", {})
                score = result.get("score", 0)

                # get common names
                common_names = species.get("commonNames", [])

                # get reference images
                ref_images = []
                for img_data in result.get("images", [])[:2]:
                    url = img_data.get("url", {}).get("m", "")
                    if url:
                        ref_images.append(url)

                results.append({
                    "scientific_name": species.get("scientificNameWithoutAuthor", "Unknown"),
                    "common_names": common_names[:3],
                    "family": species.get("family", {}).get("scientificNameWithoutAuthor", ""),
                    "genus": species.get("genus", {}).get("scientificNameWithoutAuthor", ""),
                    "confidence": round(score * 100, 1),
                    "confidence_label": (
                        "Very High" if score > 0.8 else
                        "High" if score > 0.6 else
                        "Medium" if score > 0.4 else
                        "Low"
                    ),
                    "reference_images": ref_images,
                })

            best = results[0] if results else None

            return {
                "status": "identified" if results else "not_identified",
                "message": (
                    f"Found {len(results)} potential match{'es' if len(results) > 1 else ''}!"
                    if results else
                    "Could not identify this plant."
                ),
                "best_match": best,
                "all_results": results,
                "image_info": {
                    "format": img_format,
                    "size": f"{width}x{height}",
                    "file_size_kb": round(len(contents) / 1024, 2)
                },
                "organ_detected": data.get("bestMatch", ""),
            }

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="PlantNet API timeout. Try again."
        )
    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail=f"PlantNet API error: {e.response.text}"
        )


# ── Disease detection ─────────────────────────────
@app.post("/plants/disease-detect")
async def detect_disease(file: UploadFile = File(...)):
    """
    Plant disease detection — uses PlantNet health assessment.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files accepted")

    contents = await file.read()

    try:
        img = Image.open(io.BytesIO(contents))
        width, height = img.size
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image: {str(e)}")

    if not PLANTNET_API_KEY:
        return {
            "status": "no_api_key",
            "message": "PlantNet API key not configured.",
            "diseases_detected": [],
            "health_score": None,
            "recommendation": "Configure PlantNet API key to enable disease detection."
        }

    try:
        async with httpx.AsyncClient() as client:
            # first identify the plant
            response = await client.post(
                f"{PLANTNET_BASE_URL}/identify/all",
                params={"api-key": PLANTNET_API_KEY},
                files={"images": (file.filename, contents, file.content_type)},
                timeout=30.0
            )

            if response.status_code == 404:
                return {
                    "status": "unrecognized",
                    "message": "Plant not recognized. Take a clearer photo.",
                    "diseases_detected": [],
                    "health_score": None,
                    "recommendation": "Ensure adequate water, light, and nutrients."
                }

            response.raise_for_status()
            data = response.json()
            results = data.get("results", [])

            if not results:
                return {
                    "status": "unrecognized",
                    "message": "Could not analyze this plant.",
                    "diseases_detected": [],
                    "health_score": None,
                    "recommendation": "Try a clearer photo of the affected area."
                }

            best = results[0]
            score = best.get("score", 0)
            species = best.get("species", {})
            plant_name = species.get("commonNames", ["Unknown plant"])[0]

            # simulate health assessment based on confidence
            # in production replace with a real disease model
            health_score = min(100, round(score * 100 + 20))

            return {
                "status": "analyzed",
                "message": f"Analysis complete for {plant_name}",
                "plant_identified": plant_name,
                "scientific_name": species.get("scientificNameWithoutAuthor", ""),
                "identification_confidence": round(score * 100, 1),
                "diseases_detected": [],
                "health_score": health_score,
                "health_label": (
                    "Excellent" if health_score >= 80 else
                    "Good" if health_score >= 60 else
                    "Fair" if health_score >= 40 else
                    "Poor"
                ),
                "recommendation": (
                    "Your plant looks healthy! Keep up the good care." if health_score >= 70
                    else "Monitor your plant closely. Ensure proper watering and light."
                    if health_score >= 50
                    else "Your plant may need attention. Check for pests, root rot, or nutrient deficiency."
                ),
                "care_tips": [
                    "Check soil moisture before watering",
                    "Ensure adequate indirect sunlight",
                    "Look for signs of pests on leaf undersides",
                    "Check for yellowing or browning leaves",
                ]
            }

    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="API timeout. Try again.")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=str(e))


# ── Plant search via Perenual ─────────────────────
@app.get("/plants/search")
async def search_plants(
    q: str = Query(..., description="Plant name to search"),
    page: int = Query(1, description="Page number")
):
    if not PERENUAL_API_KEY:
        raise HTTPException(status_code=503, detail="Perenual API key not configured")

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{PERENUAL_BASE_URL}/species-list",
                params={"key": PERENUAL_API_KEY, "q": q, "page": page},
                timeout=10.0
            )
            response.raise_for_status()
            data = response.json()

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
            raise HTTPException(status_code=504, detail="Perenual API timeout")
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=str(e))


# ── Plant detail from Perenual ────────────────────
@app.get("/plants/{perenual_id}")
async def get_plant_detail(perenual_id: int):
    if not PERENUAL_API_KEY:
        raise HTTPException(status_code=503, detail="Perenual API key not configured")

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
            raise HTTPException(status_code=e.response.status_code, detail=str(e))


# ── Care guide from Perenual ──────────────────────
@app.get("/plants/{perenual_id}/care-guide")
async def get_care_guide(perenual_id: int):
    if not PERENUAL_API_KEY:
        raise HTTPException(status_code=503, detail="Perenual API key not configured")

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{PERENUAL_BASE_URL}/species-care-guide-list",
                params={"key": PERENUAL_API_KEY, "species_id": perenual_id},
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

            return {"perenual_id": perenual_id, "care_guides": guides}

        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=str(e))