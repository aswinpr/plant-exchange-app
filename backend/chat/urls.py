from django.urls import path
from .views import ConversationListCreateView, MessageListView

urlpatterns = [
    path('conversations/', ConversationListCreateView.as_view(), name='conversations'),
    path('conversations/<str:conversation_id>/messages/', MessageListView.as_view(), name='messages'),
]