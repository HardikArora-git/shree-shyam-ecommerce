# from django.shortcuts import render

# # Create your views here.
# from django.shortcuts import JsonResponse
from django.http import JsonResponse    
def home(request):
    return JsonResponse({'message': 'Welcome to the Home Page!'})
