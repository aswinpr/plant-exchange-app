from urllib import request
import os
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
import cloudinary.uploader
from . import cloudinary_config  # loads config


class ImageUploadView(APIView):
    """
    Upload an image to Cloudinary.
    Returns the secure URL to store in MongoDB.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        print("FILES:", request.FILES)
        print("DATA:", request.data)
        file = request.FILES.get('image')
        folder = request.data.get('folder', 'plant-exchange')

        if not file:
            return Response(
                {'error': 'No image file provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # validate file type — more permissive
        allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
        content_type = file.content_type.lower().strip()
        
        print("CONTENT TYPE:", content_type)  # debug
        
        if content_type not in allowed_types:
            return Response(
                {'error': f'Invalid file type: {content_type}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # validate file size — max 10MB
        print("FILE SIZE:", file.size)
        if file.size > 10 * 1024 * 1024:  # 10MB
            return Response(
                {'error': 'Image size must be under 10MB.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        print("CLOUDINARY CONFIG:", {
            'cloud_name': os.getenv('CLOUDINARY_CLOUD_NAME'),
            'api_key': os.getenv('CLOUDINARY_API_KEY'),
            'has_secret': bool(os.getenv('CLOUDINARY_API_SECRET')),
        })

        try:
            result = cloudinary.uploader.upload(
                file,
                folder=f'plant-exchange/{folder}',
                transformation=[
                    {'quality': 'auto:good'},
                    {'width': 1200, 'height': 1200, 'crop': 'limit'},
                    {'fetch_format': 'auto'},
                ]
            )
            print("CLOUDINARY RESULT:", result.get('secure_url'))

            return Response({
                'url': result['secure_url'],
                'public_id': result['public_id'],
                'width': result['width'],
                'height': result['height'],
                'format': result['format'],
                'size_kb': round(result['bytes'] / 1024, 2),
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response(
                {'error': f'Upload failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class MultiImageUploadView(APIView):
    """
    Upload multiple images at once (max 5).
    Returns list of secure URLs.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        files = request.FILES.getlist('images')

        if not files:
            return Response(
                {'error': 'No images provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(files) > 5:
            return Response(
                {'error': 'Maximum 5 images allowed per post.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        uploaded = []
        errors = []

        for file in files:
            if file.content_type not in ['image/jpeg', 'image/png', 'image/webp']:
                errors.append(f'{file.name}: Invalid file type')
                continue

            if file.size > 5 * 1024 * 1024:
                errors.append(f'{file.name}: Too large (max 5MB)')
                continue

            try:
                result = cloudinary.uploader.upload(
                    file,
                    folder='plant-exchange/posts',
                    transformation=[
                        {'quality': 'auto:good'},
                        {'width': 1200, 'height': 1200, 'crop': 'limit'},
                        {'fetch_format': 'auto'},
                    ]
                )
                uploaded.append({
                    'url': result['secure_url'],
                    'public_id': result['public_id'],
                })
            except Exception as e:
                errors.append(f'{file.name}: {str(e)}')

        return Response({
            'uploaded': uploaded,
            'errors': errors,
            'count': len(uploaded),
        }, status=status.HTTP_201_CREATED)