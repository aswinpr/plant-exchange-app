import os
import re
import sys
import django
import requests
import time

sys.path.insert(0, '/app')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from plants.models import Plant

API_KEY = os.getenv("PERENUAL_API_KEY")

def clean_query(name):
    # remove text inside brackets like (Holy Basil)
    name = re.sub(r"\(.*?\)", "", name)
    return name.strip()

def fetch_from_perenual(query):
    url = "https://perenual.com/api/species-list"
    params = {
        "key": API_KEY,
        "q": query
    }

    try:
        res = requests.get(url, params=params, timeout=10)
        data = res.json()

        if data.get("data"):
            plant = data["data"][0]

            return {
                "perenual_id": str(plant.get("id")),
                "image_url": plant.get("default_image", {}).get("medium_url")
            }
    except Exception as e:
        print(f"Error fetching {query}: {e}")

    return None


def update_images():
    plants = Plant.objects()

    updated = 0
    skipped = 0

    for plant in plants:
        # skip if already has image
        if plant.image_url:
            print(f"SKIP (has image) — {plant.name}")
            skipped += 1
            continue

        queries = [
            plant.scientific_name,
            clean_query(plant.name),
            plant.name
        ]

        result = None

        for q in queries:
            if not q:
                continue
            result = fetch_from_perenual(q)
            if result:
                break

        result = fetch_from_perenual(queries)

        if result:
            plant.image_url = result["image_url"]
            plant.perenual_id = result["perenual_id"]
            plant.save()

            print(f"UPDATED — {plant.name}")
            updated += 1
        else:
            print(f"NOT FOUND — {plant.name}")

        time.sleep(1)  # avoid rate limit

    print(f"\nDone! Updated: {updated}, Skipped: {skipped}")


if __name__ == "__main__":
    update_images()