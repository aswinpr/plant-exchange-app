from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from users.models import User
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer


class ConversationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get all conversations for logged in user."""
        user = User.objects.get(id=request.user.id)
        conversations = Conversation.objects(participants=user)
        return Response(
            ConversationSerializer(conversations, many=True).data
        )

    def post(self, request):
        """Start a new conversation with another user."""
        other_user_id = request.data.get('user_id')
        if not other_user_id:
            return Response(
                {'error': 'user_id is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            current_user = User.objects.get(id=request.user.id)
            other_user = User.objects.get(id=other_user_id)
        except Exception:
            return Response(
                {'error': 'User not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # check if conversation already exists
        existing = Conversation.objects(
            participants__all=[current_user, other_user]
        ).first()

        if existing:
            return Response(ConversationSerializer(existing).data)

        conversation = Conversation(
            participants=[current_user, other_user]
        )
        conversation.save()
        return Response(
            ConversationSerializer(conversation).data,
            status=status.HTTP_201_CREATED
        )


class MessageListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, conversation_id):
        """Get all messages in a conversation."""
        try:
            conversation = Conversation.objects.get(id=conversation_id)
        except Exception:
            return Response(
                {'error': 'Conversation not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # verify user is participant
        try:
            user = User.objects.get(id=request.user.id)
        except Exception:
            return Response(
                {'error': 'User not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # check if user is participant
        participant_ids = [str(p.id) for p in conversation.participants]
        if str(user.id) not in participant_ids:
            return Response(
                {'error': 'Access denied.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # get messages ordered oldest first
        messages = Message.objects(
            conversation=conversation
        ).order_by('created_at')

        # mark unread messages as read
        Message.objects(
            conversation=conversation,
            is_read=False,
            sender__ne=user
        ).update(is_read=True)

        return Response(
            MessageSerializer(messages, many=True).data
        )