from rest_framework import serializers
from .models import Conversation, Message


class MessageSerializer(serializers.Serializer):
    id = serializers.SerializerMethodField()
    conversation_id = serializers.SerializerMethodField()
    sender = serializers.SerializerMethodField()
    content = serializers.CharField()
    is_read = serializers.BooleanField()
    created_at = serializers.DateTimeField()

    def get_id(self, obj):
        return str(obj.id)

    def get_conversation_id(self, obj):
        return str(obj.conversation.id)

    def get_sender(self, obj):
        return {
            'id': str(obj.sender.id),
            'username': obj.sender.username,
            'profile_image': obj.sender.profile_image,
        }


class ConversationSerializer(serializers.Serializer):
    id = serializers.SerializerMethodField()
    participants = serializers.SerializerMethodField()
    last_message = serializers.CharField()
    updated_at = serializers.DateTimeField()
    created_at = serializers.DateTimeField()

    def get_id(self, obj):
        return str(obj.id)

    def get_participants(self, obj):
        return [
            {
                'id': str(p.id),
                'username': p.username,
                'full_name': p.full_name,
                'profile_image': p.profile_image,
            }
            for p in obj.participants
        ]