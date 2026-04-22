from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from core.upload_views import ImageUploadView, MultiImageUploadView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # ── JWT Auth ──────────────────────────────────
    path('api/v1/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/v1/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # ── App routes ────────────────────────────────
    path('api/v1/users/', include('users.urls')),
    path('api/v1/posts/', include('posts.urls')),
    path('api/v1/plants/', include('plants.urls')),
    path('api/v1/chat/', include('chat.urls')),
    path('api/v1/location/', include('location.urls')),
    path('api/v1/upload/image/', ImageUploadView.as_view(), name='upload-image'),
    path('api/v1/upload/images/', MultiImageUploadView.as_view(), name='upload-images'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)