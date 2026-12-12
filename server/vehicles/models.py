
import uuid

from django.conf import settings
from django.db import models


def vehicle_photo_upload_path(instance, filename):
    extension = filename.rsplit(
        ".", 1)[-1].lower() if "." in filename else "jpg"
    return (
        f"vehicle_photos/{instance.vehicle.owner_id}/"
        f"{uuid.uuid4().hex}.{extension}"
    )


class Vehicle(models.Model):

    class Condition(models.TextChoices):
        BRAND_NEW = "BRAND_NEW", "Brand New"
        FOREIGN_USED = "FOREIGN_USED", "Foreign Used"
        LOCALLY_USED = "LOCALLY_USED", "Locally Used"

    class Transmission(models.TextChoices):
        AUTOMATIC = "AUTOMATIC", "Automatic"
        MANUAL = "MANUAL", "Manual"
        CVT = "CVT", "CVT"
        SEMI_AUTOMATIC = "SEMI_AUTOMATIC", "Semi-Automatic"

    class FuelType(models.TextChoices):
        PETROL = "PETROL", "Petrol"
        DIESEL = "DIESEL", "Diesel"
        HYBRID = "HYBRID", "Hybrid"
        ELECTRIC = "ELECTRIC", "Electric"
        PLUG_IN_HYBRID = "PLUG_IN_HYBRID", "Plug-in Hybrid"
        LPG = "LPG", "LPG"

    class BodyType(models.TextChoices):
        SEDAN = "SEDAN", "Sedan"
        SUV = "SUV", "SUV"
        HATCHBACK = "HATCHBACK", "Hatchback"
        COUPE = "COUPE", "Coupe"
        CONVERTIBLE = "CONVERTIBLE", "Convertible"
        PICKUP = "PICKUP", "Pickup"
        VAN = "VAN", "Van"
        WAGON = "WAGON", "Wagon"
        TRUCK = "TRUCK", "Truck"
        BUS = "BUS", "Bus"
        OTHER = "OTHER", "Other"

    class Purpose(models.TextChoices):
        SALE = "SALE", "For Sale"
        RENT = "RENT", "For Rent"
        BOTH = "BOTH", "Sale and Rental"

    class ListingStatus(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        PENDING = "PENDING", "Pending Approval"
        ACTIVE = "ACTIVE", "Active"
        REJECTED = "REJECTED", "Rejected"
        SOLD = "SOLD", "Sold"
        RENTED = "RENTED", "Rented"
        ARCHIVED = "ARCHIVED", "Archived"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="vehicles",
    )

    make = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    variant = models.CharField(max_length=150, blank=True)

    year = models.PositiveSmallIntegerField()
    condition = models.CharField(
        max_length=20,
        choices=Condition.choices,
    )

    body_type = models.CharField(
        max_length=20,
        choices=BodyType.choices,
        default=BodyType.OTHER,
    )

    transmission = models.CharField(
        max_length=20,
        choices=Transmission.choices,
    )

    fuel_type = models.CharField(
        max_length=20,
        choices=FuelType.choices,
    )

    engine_capacity_cc = models.PositiveIntegerField(
        null=True,
        blank=True,
    )

    mileage_km = models.PositiveIntegerField(
        default=0,
    )

    color = models.CharField(max_length=50, blank=True)
    seats = models.PositiveSmallIntegerField(default=5)
    doors = models.PositiveSmallIntegerField(default=4)

    purpose = models.CharField(
        max_length=10,
        choices=Purpose.choices,
        default=Purpose.SALE,
    )

    price = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        null=True,
        blank=True,
    )

    rental_daily_rate = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
    )

    negotiable = models.BooleanField(default=False)

    description = models.TextField()

    county = models.CharField(max_length=100)
    town = models.CharField(max_length=100)
    location = models.CharField(max_length=255, blank=True)

    registration_number = models.CharField(
        max_length=30,
        blank=True,
    )

    vin = models.CharField(
        max_length=50,
        blank=True,
    )

    status = models.CharField(
        max_length=15,
        choices=ListingStatus.choices,
        default=ListingStatus.PENDING,
    )

    rejection_reason = models.TextField(blank=True)

    views_count = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["owner", "status"]),
            models.Index(fields=["make", "model"]),
            models.Index(fields=["county", "town"]),
            models.Index(fields=["purpose", "status"]),
        ]

    def __str__(self):
        return f"{self.year} {self.make} {self.model}"

    @property
    def is_available_for_sale(self):
        return self.purpose in [self.Purpose.SALE, self.Purpose.BOTH]

    @property
    def is_available_for_rent(self):
        return self.purpose in [self.Purpose.RENT, self.Purpose.BOTH]


class VehiclePhoto(models.Model):

    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name="photos",
    )

    image = models.FileField(upload_to=vehicle_photo_upload_path)

    caption = models.CharField(max_length=150, blank=True)

    is_primary = models.BooleanField(default=False)

    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_primary", "uploaded_at"]

    def __str__(self):
        return f"Photo for {self.vehicle}"
