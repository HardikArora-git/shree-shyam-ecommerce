"""Admin screens for customer orders.

Order stores customer/address/status information.
OrderItem stores every product and quantity belonging to that order.
"""

from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    """Show purchased products directly inside the order detail screen."""

    model = OrderItem
    extra = 0
    readonly_fields = ("product", "quantity", "price", "line_total")

    @admin.display(description="Line total")
    def line_total(self, item):
        if item.price is None or item.quantity is None:
            return "-"
        return item.price * item.quantity
    

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_number",
        "user",
        "full_name",
        "phone",
        "total",
        "status",
        "created_at",
    )
    list_filter = ("status",)
    search_fields = ("id", "user__username", "user__email", "full_name", "phone")
    readonly_fields = ("user", "total", "created_at")
    # date_hierarchy = "created_at"
    inlines = (OrderItemInline,)

    @admin.display(description="Order ID", ordering="id")
    def order_number(self, order):
        return f"#ORD{order.id:04d}"


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ("order", "product", "quantity", "price")
    search_fields = ("order__id", "product__name", "order__user__username")
