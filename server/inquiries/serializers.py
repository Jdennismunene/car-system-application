
from rest_framework import serializers

from .models import Inquiry, InquiryMessage

class InquiryMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(
        source="sender.full_name",
        read_only=True,
    )
    sender_role = serializers.CharField(
        source="sender.role",
        read_only=True,
    )

    class Meta:
        model = InquiryMessage
        fields = [
            "id",
            "sender",
            "sender_name",
            "sender_role",
            "message",
            "created_at",
        ]
        read_only_fields = fields

class InquirySerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(
        source="customer.full_name",
        read_only=True,
    )
    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True,
    )
    customer_phone = serializers.CharField(
        source="customer.phone",
        read_only=True,
    )

    vehicle_name = serializers.SerializerMethodField()
    vehicle_price = serializers.SerializerMethodField()
    vehicle_photo = serializers.SerializerMethodField()
    vehicle_location = serializers.SerializerMethodField()

    messages = InquiryMessageSerializer(many=True, read_only=True)

    class Meta:
        model = Inquiry
        fields = [
            "id",
            "customer",
            "customer_name",
            "customer_email",
            "customer_phone",
            "dealer",
            "vehicle",
            "vehicle_name",
            "vehicle_price",
            "vehicle_photo",
            "vehicle_location",
            "subject",
            "status",
            "is_read",
            "messages",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields

    def get_vehicle_name(self, obj):
        vehicle = obj.vehicle
        return f"{vehicle.year} {vehicle.make} {vehicle.model}"

    def get_vehicle_price(self, obj):
        vehicle = obj.vehicle

        if vehicle.price is not None:
            return vehicle.price

        return vehicle.rental_daily_rate

    def get_vehicle_photo(self, obj):
        photo = obj.vehicle.photos.first()

        if not photo or not photo.image:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(photo.image.url)

        return photo.image.url

    def get_vehicle_location(self, obj):
        vehicle = obj.vehicle
        return ", ".join(
            part for part in [vehicle.town, vehicle.county] if part
        )

class InquiryCreateSerializer(serializers.ModelSerializer):
    vehicle = serializers.IntegerField()
    message = serializers.CharField()

    class Meta:
        model = Inquiry
        fields = ["vehicle", "subject", "message"]

    def validate_vehicle(self, value):
        from vehicles.models import Vehicle

        request = self.context["request"]

        try:
            vehicle = Vehicle.objects.select_related("owner").get(
                id=value,
                status=Vehicle.ListingStatus.ACTIVE,
            )
        except Vehicle.DoesNotExist:
            raise serializers.ValidationError(
                "This vehicle is unavailable for inquiries."
            )

        if vehicle.owner_id == request.user.id:
            raise serializers.ValidationError(
                "You cannot inquire about your own vehicle."
            )

        self.vehicle_instance = vehicle
        return value

    def validate_message(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Please enter your inquiry message."
            )

        return value