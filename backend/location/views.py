from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from datetime import datetime
import math
from users.models import User
from posts.models import Post
from posts.serializers import PostSerializer
from .models import UserLocation
from .serializers import LocationSerializer, UpdateLocationSerializer


def calculate_distance(lat1, lon1, lat2, lon2):
    """
    Calculate distance between two coordinates in km.
    Uses Haversine formula.
    """
    R = 6371  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat/2) ** 2 +
         math.cos(math.radians(lat1)) *
         math.cos(math.radians(lat2)) *
         math.sin(dlon/2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return R * c


class UserLocationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get current user's saved location."""
        try:
            user = User.objects.get(id=request.user.id)
            location = UserLocation.objects.get(user=user)
            return Response(LocationSerializer(location).data)
        except Exception:
            return Response(
                {'error': 'Location not set yet.'},
                status=status.HTTP_404_NOT_FOUND
            )

    def post(self, request):
        """Set or update current user's location."""
        serializer = UpdateLocationSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.get(id=request.user.id)

        # update if exists, create if not
        location = UserLocation.objects(user=user).first()
        if location:
            for field, value in serializer.validated_data.items():
                setattr(location, field, value)
            location.updated_at = datetime.utcnow()
            location.save()
        else:
            location = UserLocation(
                user=user,
                **serializer.validated_data
            )
            location.save()

        return Response(LocationSerializer(location).data)


class NearbyPostsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        """
        Find posts near a given coordinate.
        Query params: ?lat=10.85&lon=76.27&radius=50
        radius is in km, default 50km
        """
        lat = request.query_params.get('lat')
        lon = request.query_params.get('lon')
        radius = float(request.query_params.get('radius', 50))

        if not lat or not lon:
            return Response(
                {'error': 'lat and lon parameters are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            lat = float(lat)
            lon = float(lon)
        except ValueError:
            return Response(
                {'error': 'lat and lon must be valid numbers.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # get all available posts with coordinates
        posts = Post.objects(
            is_available=True,
            latitude__ne=0.0,
            longitude__ne=0.0
        )

        # filter by distance
        nearby = []
        for post in posts:
            distance = calculate_distance(
                lat, lon,
                post.latitude, post.longitude
            )
            if distance <= radius:
                post_data = PostSerializer(post).data
                post_data['distance_km'] = round(distance, 2)
                nearby.append(post_data)

        # sort by distance
        nearby.sort(key=lambda x: x['distance_km'])

        return Response({
            'total': len(nearby),
            'radius_km': radius,
            'results': nearby
        })