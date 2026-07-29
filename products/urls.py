from django.urls import path
from . import views

app_name = 'products'

urlpatterns = [
    path('', views.product_list, name='product_list'),
    path('api/', views.product_api, name='product_api'),
    path('api/<int:product_id>/', views.product_detail_api, name='product_detail_api'),
]
