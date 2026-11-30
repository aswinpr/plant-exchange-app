from mongoengine import (
    Document, StringField, ListField,
    ReferenceField, BooleanField,
    DateTimeField, FloatField, IntField
)
from datetime import datetime
from users.models import User


class Post(Document):
    # ── Core fields ───────────────────────────────
    title = StringField(required=True, max_length=200)
    description = StringField(required=True, max_length=2000)
    plant_type = StringField(required=True, max_length=100)

    # ── Exchange details ──────────────────────────
    exchange_type = StringField(
        required=True,
        choices=['free', 'trade', 'sell'],
        default='free'
    )
    price = FloatField(default=0.0)

    # ── Media ─────────────────────────────────────
    images = ListField(StringField(), max_length=5)

    # ── Location ──────────────────────────────────
    city = StringField(max_length=100)
    state = StringField(max_length=100)
    latitude = FloatField()
    longitude = FloatField()

    # ── Owner ─────────────────────────────────────
    owner = ReferenceField(User, required=True)

    # ── Status ────────────────────────────────────
    is_available = BooleanField(default=True)
    views_count = IntField(default=0)
    viewed_by = ListField(StringField(), default=list)

    # ── Timestamps ────────────────────────────────
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'posts',
        'indexes': [
            'owner',
            'plant_type',
            'city',
            'is_available',
            '-created_at',
        ],
        'ordering': ['-created_at'],
    }

    def __str__(self):
        return self.title