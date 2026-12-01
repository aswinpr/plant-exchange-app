from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from datetime import datetime
from bson import ObjectId
from users.models import User
from .models import Post
from .serializers import PostSerializer, CreatePostSerializer, UpdatePostSerializer


class PostListCreateView(APIView):

    def get_permissions(self):
        # anyone can list posts, only auth users can create
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get(self, request):
        """List all posts with optional filters."""
        posts = Post.objects(is_available=True)

        # ── Filters ───────────────────────────────
        plant_type = request.query_params.get('plant_type')
        city = request.query_params.get('city')
        exchange_type = request.query_params.get('exchange_type')
        search = request.query_params.get('search')

        if plant_type:
            posts = posts.filter(plant_type__icontains=plant_type)
        if city:
            posts = posts.filter(city__icontains=city)
        if exchange_type:
            posts = posts.filter(exchange_type=exchange_type)
        if search:
            posts = posts.filter(title__icontains=search)

        # ── Pagination ────────────────────────────
        page = int(request.query_params.get('page', 1))
        page_size = 10
        start = (page - 1) * page_size
        end = start + page_size
        total = posts.count()
        posts = posts[start:end]

        return Response({
            'total': total,
            'page': page,
            'page_size': page_size,
            'results': PostSerializer(posts, many=True).data
        })

    def post(self, request):
        """Create a new post."""
        serializer = CreatePostSerializer(data=request.data)
        if serializer.is_valid():
            user = User.objects.get(id=request.user.id)
            post = Post(
                owner=user,
                **serializer.validated_data
            )
            post.save()
            return Response(
                PostSerializer(post).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PostDetailView(APIView):

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_post(self, post_id):
        try:
            return Post.objects.get(id=post_id)
        except Exception:
            return None

    def get(self, request, post_id):
        """Get a single post."""
        post = self.get_post(post_id)
        if not post:
            return Response(
                {'error': 'Post not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        return Response(PostSerializer(post).data)

    def patch(self, request, post_id):
        """Update a post — only owner can do this."""
        post = self.get_post(post_id)
        if not post:
            return Response(
                {'error': 'Post not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        if str(post.owner.id) != request.user.id:
            return Response(
                {'error': 'You can only edit your own posts.'},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = UpdatePostSerializer(data=request.data)
        if serializer.is_valid():
            for field, value in serializer.validated_data.items():
                setattr(post, field, value)
            post.updated_at = datetime.utcnow()
            post.save()
            return Response(PostSerializer(post).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, post_id):
        """Delete a post — only owner can do this."""
        post = self.get_post(post_id)
        if not post:
            return Response(
                {'error': 'Post not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        if str(post.owner.id) != request.user.id:
            return Response(
                {'error': 'You can only delete your own posts.'},
                status=status.HTTP_403_FORBIDDEN
            )
        post.delete()
        return Response(
            {'message': 'Post deleted successfully.'},
            status=status.HTTP_204_NO_CONTENT
        )


class PostViewCountView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, post_id):
        if not ObjectId.is_valid(post_id):
            return Response(
                {'error': 'Post not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        user_id = str(request.user.id)
        post = Post.objects(
            id=post_id,
            viewed_by__ne=user_id,
        ).modify(
            add_to_set__viewed_by=user_id,
            inc__views_count=1,
            new=True,
        )
        if not post:
            post = Post.objects(id=post_id).only('views_count').first()
            if not post:
                return Response(
                    {'error': 'Post not found.'},
                    status=status.HTTP_404_NOT_FOUND
                )
        return Response({'views_count': post.views_count})


class MyPostsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get all posts by the logged in user."""
        user = User.objects.get(id=request.user.id)
        posts = Post.objects(owner=user)
        return Response({
            'total': posts.count(),
            'results': PostSerializer(posts, many=True).data
        })