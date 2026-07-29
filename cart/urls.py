from django.urls import path
from . import views

urlpatterns = [
    path('', views.cart_api, name='cart_api'),
    path('<int:item_id>/', views.cart_item_api, name='cart_item_api'),
]
