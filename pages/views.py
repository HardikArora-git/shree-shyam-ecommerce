from django.shortcuts import render

# Create your views here.
import os
import urllib.request
import urllib.error
import json
from django.conf import settings
from django.core.mail import send_mail
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

@csrf_exempt
def contact_api(request):
    if request.method != "POST":
        return JsonResponse({'message':"All field are required"},status = 400)
    data = json.loads(request.body)

    name = data.get("name", "")
    email = data.get("email", "")
    message = data.get("message", "")

    if not name or not email or not message:
        return JsonResponse({"message": "All fields are required"}, status=400)

    payload = {
    "sender": {
        "name": os.getenv("BREVO_SENDER_NAME", "Shree Shyam Hosiery"),
        "email": os.getenv("BREVO_SENDER_EMAIL"),
    },
    "to": [
        {
            "email": os.getenv("CONTACT_RECEIVER_EMAIL"),
            "name": "Store Owner",
        }
    ],
    "subject": f"New Contact Message from {name}",
    "htmlContent": f"""
        <h2>New Contact Message</h2>
        <p><b>Name:</b> {name}</p>
        <p><b>Email:</b> {email}</p>
        <p><b>Message:</b></p>
        <p>{message}</p>
    """,
    }
    request_obj = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "accept": "application/json",
            "api-key": os.getenv("BREVO_API_KEY"),
            "content-type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request_obj) as response:
            response.read()
    except urllib.error.HTTPError as error:
        return JsonResponse({"message": "Email sending failed"}, status=500)

    return JsonResponse({'message':'Message sent succesfully'})