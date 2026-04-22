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
        file = request.FILES.get('image')
        folder = request.data.get('folder', 'plant-exchange')

        if not file:
            return Response(
                {'error': 'No image file provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # validate file type
        allowed_types = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
        if file.content_type not in allowed_types:
            return Response(
                {'error': 'Only JPG, PNG and WEBP images are allowed.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # validate file size — max 5MB
        if file.size > 5 * 1024 * 1024:
            return Response(
                {'error': 'Image size must be under 5MB.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # upload to cloudinary
            result = cloudinary.uploader.upload(
                file,
                folder=f'plant-exchange/{folder}',
                transformation=[
                    # auto optimize quality
                    {'quality': 'auto:good'},
                    # limit max size
                    {'width': 1200, 'height': 1200, 'crop': 'limit'},
                    # convert to webp for smaller size
                    {'fetch_format': 'auto'},
                ]
            )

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