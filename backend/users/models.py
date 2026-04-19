from mongoengine import Document, StringField, EmailField, BooleanField, DateTimeField, ListField
from datetime import datetime


class User(Document):
    username = StringField(required=True, unique=True, max_length=50)
    email = EmailField(required=True, unique=True)
    password = StringField(required=True)
    full_name = StringField(max_length=100)
    bio = StringField(max_length=500, default='')
    profile_image = StringField(default='')
    location = StringField(default='')
    is_active = BooleanField(default=True)
    is_verified = BooleanField(default=False)
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'users',
        'indexes': ['email', 'username'],
        'ordering': ['-created_at'],
    }

    def __str__(self):
        return self.email