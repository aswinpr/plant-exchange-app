from django.urls import path
from .views import UserLocationView, NearbyPostsView

urlpatterns = [
    path('', UserLocationView.as_view(), name='user-location'),
    path('nearby/', NearbyPostsView.as_view(), name='nearby-posts'),
]