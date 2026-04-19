from rest_framework import serializers
from .models import Plant


class PlantSerializer(serializers.Serializer):
    id = serializers.SerializerMethodField()
    name = serializers.CharField()
    scientific_name = serializers.CharField()
    family = serializers.CharField()
    plant_type = serializers.CharField()
    care_level = serializers.CharField()
    sunlight = serializers.CharField()
    water_frequency = serializers.CharField()
    temperature = serializers.CharField()
    humidity = serializers.CharField()
    description = serializers.CharField()
    toxic_to_pets = serializers.BooleanField()
    indoor = serializers.BooleanField()
    image_url = serializers.CharField()
    tags = serializers.ListField(child=serializers.CharField())
    source = serializers.CharField()
    created_at = serializers.DateTimeField()

    def get_id(self, obj):
        return str(obj.id)