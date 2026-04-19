from mongoengine import (
    Document, StringField, ListField,
    BooleanField, DateTimeField, FloatField
)
from datetime import datetime


class Plant(Document):
    # ── Core Info ─────────────────────────────────
    name = StringField(required=True, max_length=200)
    scientific_name = StringField(max_length=200, default='')
    family = StringField(max_length=100, default='')
    plant_type = StringField(max_length=100, default='')

    # ── Care Info ─────────────────────────────────
    care_level = StringField(
        choices=['Easy', 'Moderate', 'Hard'],
        default='Easy'
    )
    sunlight = StringField(max_length=200, default='')
    water_frequency = StringField(max_length=200, default='')
    temperature = StringField(max_length=100, default='')
    humidity = StringField(max_length=100, default='')

    # ── Extra Info ────────────────────────────────
    description = StringField(max_length=2000, default='')
    toxic_to_pets = BooleanField(default=False)
    indoor = BooleanField(default=True)
    image_url = StringField(default='')

    # ── Tags for search ───────────────────────────
    tags = ListField(StringField(), default=[])

    # ── Source ────────────────────────────────────
    source = StringField(
        choices=['manual', 'perenual'],
        default='manual'
    )
    perenual_id = StringField(default='')

    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'plants',
        'indexes': [
            'name',
            'plant_type',
            'care_level',
            'indoor',
        ],
        'ordering': ['name'],
    }

    def __str__(self):
        return self.name