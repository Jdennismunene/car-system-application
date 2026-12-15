
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from vehicles.models import Vehicle
from notifications.models import Notification

from .models import Inquiry, InquiryMessage
from .serializers import (
    InquirySerializer,
    InquiryCreateSerializer,
    InquiryMessageSerializer,
)


class InquiryListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == "DEALER":
            return Inquiry.objects.filter(
                dealer=user
            ).select_related(
                "customer",
                "dealer",
                "vehicle",
            ).prefetch_related("messages")

        if user.role == "CUSTOMER":
            return Inquiry.objects.filter(
                customer=user
            ).select_related(
                "customer",
                "dealer",
                "vehicle",
            ).prefetch_related("messages")

        return Inquiry.objects.none()

    def get_serializer_class(self):
        if self.request.method == "POST":
            return InquiryCreateSerializer

        return InquirySerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        self.perform_create(serializer)

        return Response(
            InquirySerializer(
                serializer.instance,
                context={"request": request},
            ).data,
            status=status.HTTP_201_CREATED,
        )

    @transaction.atomic
    def perform_create(self, serializer):
        user = self.request.user

        if user.role != "CUSTOMER":
            raise PermissionDenied(
                "Only customer accounts can submit vehicle inquiries."
            )

        vehicle_id = serializer.validated_data["vehicle"]

        vehicle = get_object_or_404(
            Vehicle.objects.select_related("owner"),
            id=vehicle_id,
            status=Vehicle.ListingStatus.ACTIVE,
        )

        if vehicle.owner_id == user.id:
            raise ValidationError({
                "vehicle": "You cannot inquire about your own vehicle."
            })

        inquiry = Inquiry.objects.create(
            customer=user,
            dealer=vehicle.owner,
            vehicle=vehicle,
            subject=serializer.validated_data.get("subject", ""),
        )

        InquiryMessage.objects.create(
            inquiry=inquiry,
            sender=user,
            message=serializer.validated_data["message"],
        )

        # Notify the dealer about the new inquiry.
        customer_name = (
            getattr(user, "full_name", None) or user.email
        )

        vehicle_name = (
            f"{vehicle.year} {vehicle.make} {vehicle.model}"
        )

        Notification.objects.create(
            recipient=vehicle.owner,
            actor=user,
            notification_type=Notification.NotificationType.INQUIRY_RECEIVED,
            title="New Vehicle Inquiry",
            message=(
                f"{customer_name} has sent an inquiry "
                f"about your {vehicle_name}."
            ),
            vehicle=vehicle,
            inquiry=inquiry,
            link_url="/dealer/inquiries",
            metadata={
                "inquiry_id": inquiry.id,
                "vehicle_id": vehicle.id,
                "customer_name": customer_name,
            },
        )

        serializer.instance = inquiry


class InquiryMessageCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        inquiry = get_object_or_404(
            Inquiry.objects.select_related(
                "customer",
                "dealer",
                "vehicle",
            ),
            pk=pk,
        )

        user = request.user

        if user.id not in [inquiry.customer_id, inquiry.dealer_id]:
            raise PermissionDenied(
                "You do not have access to this conversation."
            )

        if inquiry.status == Inquiry.Status.CLOSED:
            raise ValidationError(
                "This inquiry is closed. Reopen it before sending a message."
            )

        message_text = request.data.get("message", "")

        if not isinstance(message_text, str) or not message_text.strip():
            raise ValidationError({
                "message": "Please enter a valid message."
            })

        with transaction.atomic():
            message = InquiryMessage.objects.create(
                inquiry=inquiry,
                sender=user,
                message=message_text.strip(),
            )

            if user.id == inquiry.dealer_id:
                inquiry.status = Inquiry.Status.REPLIED
                inquiry.is_read = True
                recipient = inquiry.customer
            else:
                inquiry.status = Inquiry.Status.NEW
                inquiry.is_read = False
                recipient = inquiry.dealer

            inquiry.save(
                update_fields=[
                    "status",
                    "is_read",
                    "updated_at",
                ]
            )

            sender_name = (
                getattr(user, "full_name", None) or user.email
            )

            vehicle = inquiry.vehicle
            vehicle_name = (
                f"{vehicle.year} {vehicle.make} {vehicle.model}"
                if vehicle else "your vehicle inquiry"
            )

            # Notify the other participant in the conversation.
            Notification.objects.create(
                recipient=recipient,
                actor=user,
                notification_type=Notification.NotificationType.INQUIRY_MESSAGE,
                title="New Inquiry Message",
                message=(
                    f"{sender_name} sent you a new message "
                    f"about {vehicle_name}."
                ),
                vehicle=vehicle,
                inquiry=inquiry,
                link_url=(
                    "/dealer/inquiries"
                    if recipient.role == "DEALER"
                    else "/dashboard/inquiries"
                ),
                metadata={
                    "inquiry_id": inquiry.id,
                    "sender_name": sender_name,
                },
            )

        return Response(
            InquiryMessageSerializer(message).data,
            status=status.HTTP_201_CREATED,
        )


class InquiryStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != "DEALER":
            raise PermissionDenied(
                "Only dealers can update inquiry status."
            )

        inquiry = get_object_or_404(
            Inquiry,
            pk=pk,
            dealer=request.user,
        )

        new_status = request.data.get("status")

        valid_statuses = [
            choice[0] for choice in Inquiry.Status.choices
        ]

        if new_status not in valid_statuses:
            raise ValidationError({
                "status": "Please provide a valid inquiry status."
            })

        inquiry.status = new_status
        inquiry.save(update_fields=["status", "updated_at"])

        return Response(
            InquirySerializer(
                inquiry,
                context={"request": request},
            ).data,
            status=status.HTTP_200_OK,
        )


class InquiryReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != "DEALER":
            raise PermissionDenied(
                "Only dealers can mark inquiries as read."
            )

        inquiry = get_object_or_404(
            Inquiry,
            pk=pk,
            dealer=request.user,
        )

        inquiry.is_read = True
        inquiry.save(
            update_fields=["is_read", "updated_at"]
        )

        return Response({
            "message": "Inquiry marked as read."
        })
