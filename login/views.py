import json
from django.middleware.csrf import get_token
from django.conf import settings
from django.contrib.auth import authenticate, login, logout, get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.http import JsonResponse
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt, ensure_csrf_cookie

@csrf_exempt
@require_POST
def login_view(request):
    data = json.loads(request.body)
    username = data.get('username')
    password = data.get('password')

    user = authenticate(request, username=username, password=password)
    if user is not None:
        login(request, user)
        return JsonResponse({'message': 'Login successful'})
    else:
        return JsonResponse({'message': 'Invalid credentials'}, status=401)

@require_POST
def forgot_password_view(request):
    data = json.loads(request.body)
    email = data.get("email","").strip()

    if not email:
        return JsonResponse({"message": "Email is requried"}, status = 400)

    User = get_user_model()
    user = User.objects.filter(email=email).first()

    success_message = "If this email is registered, a password reset link has been sent." \

    if not user:
        return JsonResponse({'message': success_message})

    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)

    frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:5173")
    reset_link = f"{frontend_url}/reset-password/{uid}/{token}"

    try:
        send_mail(
            subject="Reset your Shree Shyam Hosiery password",
            message=(
                "Hello,\n\n"
                "Click the link below to reset your password:\n"
                f"{reset_link}\n\n"
                "If you did not request this, please ignore this email."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )
    except Exception:
        # Development ke liye: email fail ho to bhi response me link de denge.
        if settings.DEBUG:
            return JsonResponse({
                "message": "Email failed in development. Use this reset link.",
                "reset_link": reset_link,
            })
        return JsonResponse({"message": "Could not send reset email"}, status=500)

    response = {"message": success_message}

    # Development testing ke liye link response me bhi de rahe hain.
    if settings.DEBUG:
        response["reset_link"] = reset_link

    return JsonResponse(response)

@require_POST
def reset_password_view(request):
    data = json.loads(request.body)

    uid = data.get("uid")
    token = data.get("token")
    password = data.get("password")

    if not uid or not token or not password:
        return JsonResponse({"message": "Invalid reset request"}, status=400)

    if len(password) < 8:
        return JsonResponse({"message": "Password must be at least 8 characters"}, status=400)

    User = get_user_model()

    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user = User.objects.get(pk=user_id)
    except Exception:
        return JsonResponse({"message": "Invalid reset link"}, status=400)

    if not default_token_generator.check_token(user, token):
        return JsonResponse({"message": "Reset link is invalid or expired"}, status=400)

    user.set_password(password)
    user.save()

    return JsonResponse({"message": "Password reset successful"})
    
@ensure_csrf_cookie
def get_csrf_token(request):
    return JsonResponse({
        "message": "CSRF cookies created",
        "csrfToken": get_token(request),
    })

@require_POST
def logout_view(request):
    logout(request)
    return JsonResponse({"message": "Logout successful"})
