from rest_framework import serializers
from .models import Post


class PostSerializer(serializers.Serializer):
    id = serializers.SerializerMethodField()
    title = serializers.CharField()
    description = serializers.CharField()
    plant_type = serializers.CharField()
    exchange_type = serializers.CharField()
    price = serializers.FloatField()
    images = serializers.ListField(child=serializers.CharField())
    city = serializers.CharField()
    state = serializers.CharField()
    latitude = serializers.FloatField()
    longitude = serializers.FloatField()
    is_available = serializers.BooleanField()
    views_count = serializers.IntegerField()
    created_at = serializers.DateTimeField()
    updated_at = serializers.DateTimeField()
    owner = serializers.SerializerMethodField()

    def get_id(self, obj):
        return str(obj.id)

    def get_owner(self, obj):
        return {
            'id': str(obj.owner.id),
            'username': obj.owner.username,
            'full_name': obj.owner.full_name,
            'profile_image': obj.owner.profile_image,
        }


class CreatePostSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    description = serializers.CharField(max_length=2000)
    plant_type = serializers.CharField(max_length=100)
    exchange_type = serializers.ChoiceField(
        choices=['free', 'trade', 'sell'],
        default='free'
    )
    price = serializers.FloatField(required=False, default=0.0)
    images = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        default=[]
    )
    city = serializers.CharField(max_length=100, required=False, default='')
    state = serializers.CharField(max_length=100, required=False, default='')
    latitude = serializers.FloatField(required=False, default=0.0)
    longitude = serializers.FloatField(required=False, default=0.0)


class UpdatePostSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, required=False)
    description = serializers.CharField(max_length=2000, required=False)
    plant_type = serializers.CharField(max_length=100, required=False)
    exchange_type = serializers.ChoiceField(
        choices=['free', 'trade', 'sell'],
        required=False
    )
    price = serializers.FloatField(required=False)
    images = serializers.ListField(
        child=serializers.CharField(),
        required=False
    )
    city = serializers.CharField(max_length=100, required=False)
    state = serializers.CharField(max_length=100, required=False)
    latitude = serializers.FloatField(required=False)
    longitude = serializers.FloatField(required=False)
    is_available = serializers.BooleanField(required=False)