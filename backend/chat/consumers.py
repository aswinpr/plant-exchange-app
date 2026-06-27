import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from datetime import datetime


class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        self.room_group_name = f'chat_{self.conversation_id}'

        print(f"CONNECT -> {self.conversation_id}")

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        print("CONNECTED")

        await self.send(text_data=json.dumps({
            "type": "connection_established",
            "message": f"Connected to conversation {self.conversation_id}"
        }))

    async def disconnect(self, close_code):
        print(f"DISCONNECTED ({close_code})")

        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        print("RECEIVED:", text_data)

        try:
            data = json.loads(text_data)

            message_content = data.get("message", "")
            sender_id = data.get("sender_id", "")

            print("MESSAGE:", message_content)
            print("SENDER :", sender_id)

            if not message_content or not sender_id:
                print("Missing sender or message")
                return

            saved_message = await self.save_message(
                conversation_id=self.conversation_id,
                sender_id=sender_id,
                content=message_content
            )

            print("Saved message:", saved_message)

            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "chat_message",
                    "message": message_content,
                    "sender_id": sender_id,
                    "message_id": saved_message,
                    "timestamp": datetime.utcnow().isoformat(),
                }
            )

            print("Broadcast complete")

        except Exception as e:
            print("RECEIVE ERROR:", str(e))

            await self.send(text_data=json.dumps({
                "type": "error",
                "message": str(e)
            }))

    async def chat_message(self, event):
        print("Sending message to websocket")

        await self.send(text_data=json.dumps({
            "type": "chat_message",
            "message": event["message"],
            "sender_id": event["sender_id"],
            "message_id": event["message_id"],
            "timestamp": event["timestamp"],
        }))

    @database_sync_to_async
    def save_message(self, conversation_id, sender_id, content):
        print("Saving message to MongoDB")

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

        conversation.last_message = content
        conversation.updated_at = datetime.utcnow()
        conversation.save()

        print("Saved:", message.id)

        return str(message.id)