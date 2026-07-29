from django.urls import path
from . import views

urlpatterns = [
    path('', views.orders_api, name='orders_api'),
        path('saved-address/', views.saved_address_api, name='saved_address_api'),
        path('<int:order_id>/', views.order_detail_api, name='order_detail_api'),
        # path("",views.CustomerAddress),
]

