from mongoengine import (
    Document, StringField, ReferenceField,
    DateTimeField, BooleanField, ListField
)
from datetime import datetime
from users.models import User


class Conversation(Document):
    """
    Represents a chat conversation between two users.
    """
    participants = ListField(ReferenceField(User), required=True)
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)
    last_message = StringField(default='')

    meta = {
        'collection': 'conversations',
        'indexes': ['participants'],
        'ordering': ['-updated_at'],
    }

    def __str__(self):
        return str(self.id)


class Message(Document):
    """
    A single chat message inside a conversation.
    """
    conversation = ReferenceField(Conversation, required=True)
    sender = ReferenceField(User, required=True)
    content = StringField(required=True, max_length=2000)
    is_read = BooleanField(default=False)
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'messages',
        'indexes': ['conversation', 'sender', '-created_at'],
        'ordering': ['-created_at'],
    }

    def __str__(self):
        return f"{self.sender.username}: {self.content[:50]}"