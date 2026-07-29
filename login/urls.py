from django.urls import path
from . import views
# from .views import login_view

urlpatterns = [
    path('', views.login_view, name='login'),
    path("csrf/", views.get_csrf_token, name="csrf"),
    path('logout/',views.logout_view, name='logout'),
    path("forgot-password/", views.forgot_password_view, name='forgot_password'),
    path("reset-password/",views.reset_password_view, name="reset_password"),
]
