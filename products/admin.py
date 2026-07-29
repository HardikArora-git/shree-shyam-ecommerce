from django.contrib import admin
from .models import Category, Product
# Register your models here.



@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "price", "stock", "available"]
    fields = ("name", "slug", "category", "price", "stock", "description", "image", "image_url", "available")
    list_filter = ["available", "category"]
    list_editable = ["price", "stock", "available"]
    prepopulated_fields = {"slug": ("name",)}

# admin.site.register(Category)
