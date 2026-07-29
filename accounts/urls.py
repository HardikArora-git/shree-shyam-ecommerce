from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='accounts_home'),
    path('register/', views.register_api, name='register_api'),
    path('profile/', views.profile_api, name='profile_api'),
]
