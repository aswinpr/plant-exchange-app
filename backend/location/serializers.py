from rest_framework import serializers
from .models import UserLocation


class LocationSerializer(serializers.Serializer):
    id = serializers.SerializerMethodField()
    city = serializers.CharField()
    state = serializers.CharField()
    country = serializers.CharField()
    latitude = serializers.FloatField()
    longitude = serializers.FloatField()
    updated_at = serializers.DateTimeField()

    def get_id(self, obj):
        return str(obj.id)


class UpdateLocationSerializer(serializers.Serializer):
    city = serializers.CharField(max_length=100, required=False)
    state = serializers.CharField(max_length=100, required=False)
    country = serializers.CharField(max_length=100, required=False)
    latitude = serializers.FloatField()
    longitude = serializers.FloatField()