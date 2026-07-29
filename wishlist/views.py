
import json

from django.http import JsonResponse
from django.shortcuts import get_object_or_404

from products.models import Product
from .models import WishlistItem


def wishlist_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({'message': 'Login required'}, status=401)
    if request.method == 'GET':
        items = WishlistItem.objects.filter(user=request.user).select_related('product')
        return JsonResponse({'items': [{
            'id': item.id,
            'product': {
                'id': item.product.id,
                'name': item.product.name,
                'price': str(item.product.price),
                'image': item.product.image_url,
            }
        } for item in items]})

    product = get_object_or_404(Product, id=json.loads(request.body).get('product_id'))
    item, created = WishlistItem.objects.get_or_create(user=request.user, product=product)
    if not created:
        item.delete()
        return JsonResponse({'message': 'Removed from wishlist'})
    return JsonResponse({'message': 'Added to wishlist'})
