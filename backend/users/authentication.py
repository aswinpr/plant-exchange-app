from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework import exceptions


class MongoJWTAuthentication(JWTAuthentication):
    """
    Custom JWT authentication that skips Django's ORM user lookup.
    Instead of fetching user from SQLite, we just validate the token
    and return a simple object with the payload data.
    """

    def get_user(self, validated_token):
        try:
            user_id = validated_token['user_id']
        except KeyError:
            raise InvalidToken('Token contained no recognizable user identification')

        # Return a simple object instead of a Django ORM user
        # This avoids hitting SQLite with a MongoDB ObjectId
        return TokenUser(validated_token)


class TokenUser:
    """
    A lightweight user object built from the JWT payload.
    Replaces Django's ORM User for API authentication.
    """
    def __init__(self, payload):
        self.payload = payload
        self.id = payload.get('user_id')
        self.email = payload.get('email')
        self.username = payload.get('username')
        self.is_authenticated = True
        self.is_active = True

    def __str__(self):
        return self.email