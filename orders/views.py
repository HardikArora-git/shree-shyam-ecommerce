import json
from decimal import Decimal

from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import get_object_or_404

from cart.models import CartItem
from .models import Order, OrderItem, CustomerAddress


def serialize_order(order):
    return {
        'id': order.id,
        'order_id': f'#ORD{order.id:04d}',
        'date': order.created_at.strftime('%d %b %Y'),
        'total': str(order.total),
        'status': order.status,
        'items': order.items.count(),
        'full_name': order.full_name,
        'phone': order.phone,
        'address': order.address,
        'products': [{
            'name': item.product.name,
            'quantity': item.quantity,
            'price': str(item.price),
            'line_total': str(item.price * item.quantity),
        } for item in order.items.select_related('product')],
    }


def orders_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({'message': 'Login required'}, status=401)
    if request.method == 'GET':
        orders = Order.objects.filter(user=request.user).prefetch_related('items').order_by('-created_at')
        return JsonResponse({'orders': [serialize_order(order) for order in orders]})

    data = json.loads(request.body)
    full_name = data.get('full_name', request.user.username)
    phone = data.get('phone', '')
    address = data.get('address', '')
    cart_items = list(CartItem.objects.filter(user=request.user).select_related('product'))
    if not cart_items:
        return JsonResponse({'message': 'Cart is empty'}, status=400)
    total = sum((item.product.price * item.quantity for item in cart_items), Decimal('0'))
    with transaction.atomic():
        order = Order.objects.create(
            user=request.user,
            full_name=data.get('full_name', request.user.username),
            phone=data.get('phone', ''),
            address=data.get('address', ''),
            total=total,
        )
        CustomerAddress.objects.update_or_create(
        user=request.user,
        phone=phone,
        address=address,
        defaults={
            "full_name": full_name,
            "city": data.get("city", ""),
            "state": data.get("state", ""),
            "pincode": data.get("pincode", ""),
            "landmark": data.get("landmark", ""),
            "is_default": True,
        })    
        OrderItem.objects.bulk_create([
            OrderItem(order=order, product=item.product, quantity=item.quantity, price=item.product.price)
            for item in cart_items
        ])
        CartItem.objects.filter(user=request.user).delete()
    return JsonResponse({'message': 'Order placed', 'order': serialize_order(order)}, status=201)


def order_detail_api(request, order_id):
    if not request.user.is_authenticated:
        return JsonResponse({'message': 'Login required'}, status=401)
    order = get_object_or_404(Order, id=order_id, user=request.user)  
    return JsonResponse({'order': serialize_order(order)}
    )

def saved_address_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({'message': 'Login required'}, status=401)

    address = CustomerAddress.objects.filter(
        user=request.user
    ).order_by('-is_default', '-created_at').first()

    if not address:
        return JsonResponse({'address': None})

    return JsonResponse({
        'address': {
            'full_name': address.full_name,
            'phone': address.phone,
            'address': address.address,
            'city': address.city,
            'state': address.state,
            'pincode': address.pincode,
            'landmark': address.landmark,
        }
    })
