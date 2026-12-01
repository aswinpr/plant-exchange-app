from django.urls import path
from .views import (
    PostListCreateView,
    PostDetailView,
    PostViewCountView,
    MyPostsView,
)

urlpatterns = [
    path('', PostListCreateView.as_view(), name='post-list-create'),
    path('<str:post_id>/view/', PostViewCountView.as_view(), name='post-view-count'),
    path('<str:post_id>/', PostDetailView.as_view(), name='post-detail'),
    path('user/my-posts/', MyPostsView.as_view(), name='my-posts'),
]