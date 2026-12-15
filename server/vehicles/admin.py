
from django.contrib import admin

from .models import Vehicle, VehiclePhoto


class VehiclePhotoInline(admin.TabularInline):
    model = VehiclePhoto
    extra = 1
    fields = [
        "image",
        "caption",
        "is_primary",
    ]


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "make",
        "model",
        "year",
        "owner",
        "purpose",
        "price",
        "county",
        "status",
        "created_at",
    ]

    list_filter = [
        "status",
        "purpose",
        "condition",
        "transmission",
        "fuel_type",
        "county",
    ]

    search_fields = [
        "make",
        "model",
        "owner__full_name",
        "owner__email",
        "county",
        "town",
    ]

    readonly_fields = [
        "views_count",
        "created_at",
        "updated_at",
    ]

    inlines = [VehiclePhotoInline]

    list_per_page = 25

    actions = [
        "approve_vehicles",
        "reject_vehicles",
    ]

    @admin.action(description="Approve selected vehicles")
    def approve_vehicles(self, request, queryset):
        updated = queryset.update(
            status=Vehicle.ListingStatus.ACTIVE,
            rejection_reason="",
        )

        self.message_user(
            request,
            f"{updated} vehicle(s) approved successfully.",
        )

    @admin.action(description="Reject selected vehicles")
    def reject_vehicles(self, request, queryset):
        updated = queryset.update(
            status=Vehicle.ListingStatus.REJECTED,
        )

        self.message_user(
            request,
            f"{updated} vehicle(s) rejected.",
        )


@admin.register(VehiclePhoto)
class VehiclePhotoAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "vehicle",
        "caption",
        "is_primary",
        "uploaded_at",
    ]

    list_filter = ["is_primary"]
    search_fields = ["vehicle__make", "vehicle__model"]
