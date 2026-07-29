from django.urls import path
from . import views

urlpatterns = [
    path('', views.wishlist_api, name='wishlist_api'),
]
