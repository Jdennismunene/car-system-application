
from rest_framework import serializers

from .models import Vehicle, VehiclePhoto


class VehiclePhotoSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = VehiclePhoto
        fields = [
            "id",
            "image",
            "image_url",
            "caption",
            "is_primary",
            "uploaded_at",
        ]
        read_only_fields = ["id", "image_url", "uploaded_at"]

    def get_image_url(self, obj):
        request = self.context.get("request")

        if not obj.image:
            return None

        url = obj.image.url

        return request.build_absolute_uri(url) if request else url


class VehicleSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(
        source="owner.full_name",
        read_only=True,
    )

    owner_email = serializers.EmailField(
        source="owner.email",
        read_only=True,
    )

    photos = VehiclePhotoSerializer(many=True, read_only=True)

    class Meta:
        model = Vehicle
        fields = [
            "id",
            "owner",
            "owner_name",
            "owner_email",
            "make",
            "model",
            "variant",
            "year",
            "condition",
            "body_type",
            "transmission",
            "fuel_type",
            "engine_capacity_cc",
            "mileage_km",
            "color",
            "seats",
            "doors",
            "purpose",
            "price",
            "rental_daily_rate",
            "negotiable",
            "description",
            "county",
            "town",
            "location",
            "registration_number",
            "vin",
            "status",
            "rejection_reason",
            "views_count",
            "is_featured",
            "photos",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "owner",
            "status",
            "rejection_reason",
            "views_count",
            "is_featured",
            "created_at",
            "updated_at",
        ]

    def validate_year(self, value):
        from datetime import date

        if value < 1900 or value > date.today().year + 1:
            raise serializers.ValidationError(
                "Please enter a valid vehicle manufacturing year."
            )

        return value

    def validate(self, attrs):
        purpose = attrs.get(
            "purpose",
            getattr(self.instance, "purpose", Vehicle.Purpose.SALE),
        )

        price = attrs.get(
            "price",
            getattr(self.instance, "price", None),
        )

        rental_rate = attrs.get(
            "rental_daily_rate",
            getattr(self.instance, "rental_daily_rate", None),
        )

        if purpose in [Vehicle.Purpose.SALE, Vehicle.Purpose.BOTH]:
            if price is None or price <= 0:
                raise serializers.ValidationError({
                    "price": "A valid selling price is required."
                })

        if purpose in [Vehicle.Purpose.RENT, Vehicle.Purpose.BOTH]:
            if rental_rate is None or rental_rate <= 0:
                raise serializers.ValidationError({
                    "rental_daily_rate": "A valid daily rental rate is required."
                })

        return attrs
