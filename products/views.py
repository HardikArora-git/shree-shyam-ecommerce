from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render

from .models import Product


def serialize_product(product):
    image = ""
    if product.image:
        image = product.image.url
    elif product.image_url:
        image = product.image_url

    return {
        'id': product.id,
        'name': product.name,
        'slug': product.slug,
        'description': product.description,
        'image': image,
        'price': str(product.price),
        'stock': product.stock,
        'available': product.available,
        'category': {
            'id': product.category.id,
            'name': product.category.name,
            'slug': product.category.slug,
        },
    }


def product_api(request):
    products = Product.objects.filter(available=True).select_related('category')
    query = request.GET.get('q', '').strip()
    if query:
        products = products.filter(name__icontains=query)
    return JsonResponse({'products': [serialize_product(item) for item in products]})


def product_detail_api(request, product_id):
    product = get_object_or_404(
        Product.objects.select_related('category'),
        id=product_id,
        available=True,
    )
    return JsonResponse({'product': serialize_product(product)})


def product_list(request):
    products = Product.objects.filter(available=True)
    return render(request, 'products/product_list.html', {'products': products})
