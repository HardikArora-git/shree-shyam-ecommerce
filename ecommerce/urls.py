"""
URL configuration for ecommerce project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.contrib.auth import get_user_model

def create_live_admin(request):
    User = get_user_model()

    username = "hardik"
    email = "admin@example.com"
    password = "1234"

    user, created = User.objects.get_or_create(
        username=username,
        defaults={"email": email, "is_staff": True, "is_superuser": True},
    )

    user.is_staff = True
    user.is_superuser = True
    user.email = email
    user.set_password(password)
    user.save()

    return JsonResponse({
        "message": "Admin user ready",
        "username": username,
        "password": password,
    })
#
urlpatterns = [
    path("create-live-admin/", create_live_admin),
    path('', include('home.urls')),
    path('login/', include('login.urls')),  # Include the URLs from the home app
    path('admin/', admin.site.urls),
    path('accounts/', include('accounts.urls')),  # Include the URLs from the accounts app
    path('products/', include('products.urls')),  # Include the URLs from the products app
    path('api/cart/', include('cart.urls')),
    path('api/wishlist/', include('wishlist.urls')),
    path('api/orders/', include('orders.urls')),
    path("", include("pages.urls")),

]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)