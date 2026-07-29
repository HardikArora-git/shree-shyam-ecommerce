import json

from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods

from products.models import Product
from .models import CartItem


def cart_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({'message': 'Login required'}, status=401)

    if request.method == 'GET':
        items = CartItem.objects.filter(user=request.user).select_related('product')
        data = [{
            'id': item.id,
            'quantity': item.quantity,
            'product': {
                'id': item.product.id,
                'name': item.product.name,
                'price': str(item.product.price),
                'image': item.product.image_url,
            }
        } for item in items]
        return JsonResponse({'items': data})

    data = json.loads(request.body)
    product = get_object_or_404(Product, id=data.get('product_id'), available=True)
    item, created = CartItem.objects.get_or_create(user=request.user, product=product)
    item.quantity = 1 if created else item.quantity + int(data.get('quantity', 1))
    item.save()
    return JsonResponse({'message': 'Added to cart', 'quantity': item.quantity})


@require_http_methods(['PATCH', 'DELETE'])
def cart_item_api(request, item_id):
    if not request.user.is_authenticated:
        return JsonResponse({'message': 'Login required'}, status=401)
    item = get_object_or_404(CartItem, id=item_id, user=request.user)
    if request.method == 'DELETE':
        item.delete()
        return JsonResponse({'message': 'Removed from cart'})
    item.quantity = max(1, int(json.loads(request.body).get('quantity', 1)))
    item.save()
    return JsonResponse({'message': 'Cart updated'})
