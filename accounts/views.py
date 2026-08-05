import json

from django.contrib.auth import get_user_model, authenticate, login
from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_POST
from django.views.decorators.csrf import csrf_exempt
import json

@csrf_exempt
def login_api(request):
    if request.method != "POST":
        return JsonResponse({"success": False, "error": "Only POST allowed"}, status=405)

    data = json.loads(request.body)
    username = data.get("username")
    password = data.get("password")

    user = authenticate(request, username=username, password=password)

    if user is None:
        return JsonResponse({"success": False, "error": "Invalid username or password"}, status=400)

    login(request, user)
    return JsonResponse({"success": True, "message": "Login successful"})
 
User = get_user_model()

@csrf_exempt
@require_POST
def register_api(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'message': 'Invalid request'}, status=400)

    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not username or not email or len(password) < 8:
        return JsonResponse({'message': 'Enter valid details and an 8+ character password'}, status=400)
    if User.objects.filter(username=username).exists():
        return JsonResponse({'message': 'Username already exists'}, status=409)
    if User.objects.filter(email=email).exists():
        return JsonResponse({'message': 'Email already exists'}, status=409)

    user = User.objects.create_user(username=username, email=email, password=password)
    return JsonResponse({'message': 'Account created', 'user_id': user.id}, status=201)


@require_GET
def profile_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({'message': 'Login required'}, status=401)
    return JsonResponse({
        'user': {
            'id': request.user.id,
            'username': request.user.username,
            'email': request.user.email,
            'first_name': request.user.first_name,
            'last_name': request.user.last_name,
        }
    })


def home(request):
    return JsonResponse({'message': 'Accounts API working'})


