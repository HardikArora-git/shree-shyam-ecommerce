"""Create predictable demo catalog data.

Run: python manage.py seed_products
Safe to run repeatedly because records are updated by slug.
"""

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from products.models import Category, Product


CATALOG = [
    ("Men", "Men Checked Shirt", 699, "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=85"),
    ("Men", "Men Plain Shirt", 649, "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=85"),
    ("Women", "Women Kurti", 799, "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=85"),
    ("Kids", "Kids Hoodie", 599, "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=85"),
    ("Winter Wear", "Men Sweatshirt", 799, "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=85"),
    ("Women", "Women Top", 499, "https://images.unsplash.com/photo-1564257577054-344f22469c75?auto=format&fit=crop&w=600&q=85"),
    ("Men", "Men Jeans", 999, "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=85"),
    ("Winter Wear", "Winter Jacket", 1499, "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=85"),
]


class Command(BaseCommand):
    help = "Create or update the starter e-commerce catalog"

    def handle(self, *args, **options):
        for category_name, product_name, price, image_url in CATALOG:
            category, _ = Category.objects.get_or_create(
                slug=slugify(category_name),
                defaults={"name": category_name},
            )
            Product.objects.update_or_create(
                slug=slugify(product_name),
                defaults={
                    "category": category,
                    "name": product_name,
                    "description": f"Premium quality {product_name.lower()} for everyday comfort.",
                    "image_url": image_url,
                    "price": price,
                    "stock": 25,
                    "available": True,
                },
            )

        self.stdout.write(self.style.SUCCESS(f"Catalog ready: {len(CATALOG)} products"))
