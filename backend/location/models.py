from mongoengine import Document, StringField, FloatField, ReferenceField, DateTimeField
from datetime import datetime
from users.models import User


class UserLocation(Document):
    """Stores the last known location of a user."""
    user = ReferenceField(User, required=True, unique=True)
    city = StringField(max_length=100, default='')
    state = StringField(max_length=100, default='')
    country = StringField(max_length=100, default='India')
    latitude = FloatField(required=True)
    longitude = FloatField(required=True)
    updated_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'locations',
        'indexes': ['user', 'city', 'state'],
    }

    def __str__(self):
        return f"{self.user.username} — {self.city}"