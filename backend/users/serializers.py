from rest_framework import serializers
from .models import User
import bcrypt


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=50)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True)
    full_name = serializers.CharField(max_length=100, required=False)

    def validate_username(self, value):
        if User.objects(username=value).first():
            raise serializers.ValidationError("Username already taken.")
        return value

    def validate_email(self, value):
        if User.objects(email=value).first():
            raise serializers.ValidationError("Email already registered.")
        return value

    def create(self, validated_data):
        hashed = bcrypt.hashpw(
            validated_data['password'].encode('utf-8'),
            bcrypt.gensalt()
        ).decode('utf-8')

        user = User(
            username=validated_data['username'],
            email=validated_data['email'],
            password=hashed,
            full_name=validated_data.get('full_name', ''),
        )
        user.save()
        return user


class UserSerializer(serializers.Serializer):
    id = serializers.SerializerMethodField()
    username = serializers.CharField()
    email = serializers.EmailField()
    full_name = serializers.CharField()
    bio = serializers.CharField()
    profile_image = serializers.CharField()
    location = serializers.CharField()
    is_active = serializers.BooleanField()
    is_verified = serializers.BooleanField()
    created_at = serializers.DateTimeField()

    def get_id(self, obj):
        return str(obj.id)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)