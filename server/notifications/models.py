
from django.conf import settings
from django.db import models

class Notification(models.Model):

    class NotificationType(models.TextChoices):
        INQUIRY_RECEIVED = "INQUIRY_RECEIVED", "New Inquiry"
        INQUIRY_MESSAGE = "INQUIRY_MESSAGE", "New Inquiry Message"
        VEHICLE_APPROVED = "VEHICLE_APPROVED", "Vehicle Approved"
        VEHICLE_REJECTED = "VEHICLE_REJECTED", "Vehicle Rejected"
        VEHICLE_SOLD = "VEHICLE_SOLD", "Vehicle Sold"
        VEHICLE_RENTED = "VEHICLE_RENTED", "Vehicle Rented"
        SYSTEM = "SYSTEM", "System Notification"

    # The user who receives the notification
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications_received",
    )

    # The user who triggered the notification, if applicable
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications_sent",
    )

    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices,
        default=NotificationType.SYSTEM,
    )

    title = models.CharField(max_length=255)

    message = models.TextField()

    # Optional links to the related records
    vehicle = models.ForeignKey(
        "vehicles.Vehicle",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
    )

    inquiry = models.ForeignKey(
        "inquiries.Inquiry",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
    )

    # Frontend navigation destination
    link_url = models.CharField(
        max_length=500,
        blank=True,
    )

    # Additional information when needed
    metadata = models.JSONField(default=dict, blank=True)

    is_read = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["recipient", "is_read"]),
            models.Index(fields=["recipient", "-created_at"]),
            models.Index(fields=["notification_type"]),
        ]

    def __str__(self):
        return f"{self.title} - {self.recipient}"