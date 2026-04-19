from django.urls import path
from .views import PlantListView, PlantDetailView, PlantSearchPerenualView

urlpatterns = [
    path('', PlantListView.as_view(), name='plant-list'),
    path('search/perenual/', PlantSearchPerenualView.as_view(), name='plant-search-perenual'),
    path('<str:plant_id>/', PlantDetailView.as_view(), name='plant-detail'),
]