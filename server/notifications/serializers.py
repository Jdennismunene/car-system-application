
from rest_framework import serializers
from .models import Notification

class NotificationSerializer(serializers.ModelSerializer):
    actor_name = serializers.SerializerMethodField()
    vehicle_name = serializers.SerializerMethodField()
    inquiry_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = Notification
        fields = [
            "id",
            "notification_type",
            "title",
            "message",
            "actor",
            "actor_name",
            "vehicle",
            "vehicle_name",
            "inquiry",
            "inquiry_id",
            "link_url",
            "metadata",
            "is_read",
            "created_at",
        ]
        read_only_fields = fields

    def get_actor_name(self, obj):
        if not obj.actor:
            return None
        return getattr(obj.actor, "full_name", None) or obj.actor.email

    def get_vehicle_name(self, obj):
        if not obj.vehicle:
            return None
        return f"{obj.vehicle.year} {obj.vehicle.make} {obj.vehicle.model}"