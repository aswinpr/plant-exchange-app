from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import Plant
from .serializers import PlantSerializer
import httpx
import os


class PlantListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        """
        Search plants from local MongoDB catalog.
        Query params: ?search=monstera&type=Tropical&care_level=Easy
        """
        plants = Plant.objects.all()

        search = request.query_params.get('search')
        plant_type = request.query_params.get('type')
        care_level = request.query_params.get('care_level')
        indoor = request.query_params.get('indoor')

        if search:
            # search by name or scientific name
            from mongoengine.queryset.visitor import Q
            plants = plants.filter(
                Q(name__icontains=search) |
                Q(scientific_name__icontains=search) |
                Q(tags__icontains=search)
            )
        if plant_type:
            plants = plants.filter(plant_type__icontains=plant_type)
        if care_level:
            plants = plants.filter(care_level=care_level)
        if indoor is not None:
            plants = plants.filter(indoor=indoor.lower() == 'true')

        return Response({
            'total': plants.count(),
            'results': PlantSerializer(plants, many=True).data
        })


class PlantDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, plant_id):
        """Get a single plant by ID."""
        try:
            plant = Plant.objects.get(id=plant_id)
            return Response(PlantSerializer(plant).data)
        except Exception:
            return Response(
                {'error': 'Plant not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class PlantSearchPerenualView(APIView):
    """
    Search Perenual API for plants not in our local catalog.
    Uses FastAPI AI service as a proxy.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        query = request.query_params.get("q", "")
        page = request.query_params.get("page", 1)
        if not query:
            return Response(
                {'error': 'Search query required. Use ?q=plantname'},
                status=status.HTTP_400_BAD_REQUEST
            )

        ai_service_url = os.getenv('AI_SERVICE_URL', 'http://ai:8001')
        try:
            response = httpx.get(
                f"{ai_service_url}/plants/search",
                params={
                    "q": query,
                    "page": page,
                },
                timeout=10.0,
            )
            return Response(response.json())
        except Exception as e:
            import traceback

            traceback.print_exc()

            return Response(
                {
                    "error": str(e),
                    "type": str(type(e))
                },
                status=503
            )