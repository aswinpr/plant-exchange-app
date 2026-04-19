import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from datetime import datetime


class ChatConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time chat.
    Each conversation has its own room group.
    """

    async def connect(self):
        """Called when a WebSocket connection is opened."""
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        self.room_group_name = f'chat_{self.conversation_id}'

        # join the room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()
        await self.send(text_data=json.dumps({
            'type': 'connection_established',
            'message': f'Connected to conversation {self.conversation_id}'
        }))

    async def disconnect(self, close_code):
        """Called when WebSocket is closed."""
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        """Called when a message is received from WebSocket."""
        try:
            data = json.loads(text_data)
            message_content = data.get('message', '')
            sender_id = data.get('sender_id', '')

            if not message_content or not sender_id:
                return

            # save message to MongoDB
            saved_message = await self.save_message(
                conversation_id=self.conversation_id,
                sender_id=sender_id,
                content=message_content
            )

            # broadcast to all users in the room
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'chat_message',
                    'message': message_content,
                    'sender_id': sender_id,
                    'message_id': saved_message,
                    'timestamp': datetime.utcnow().isoformat(),
                }
            )
        except Exception as e:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': str(e)
            }))

    async def chat_message(self, event):
        """Called when a message is broadcast to the room group."""
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'message': event['message'],
            'sender_id': event['sender_id'],
            'message_id': event['message_id'],
            'timestamp': event['timestamp'],
        }))

    @database_sync_to_async
    def save_message(self, conversation_id, sender_id, content):
        """Save message to MongoDB — runs in thread pool."""
        from .models import Conversation, Message
        from users.models import User

        conversation = Conversation.objects.get(id=conversation_id)
        sender = User.objects.get(id=sender_id)

        message = Message(
            conversation=conversation,
            sender=sender,
            content=content,
        )
        message.save()

        # update conversation last message
        conversation.last_message = content
        conversation.updated_at = datetime.utcnow()
        conversation.save()

        return str(message.id)