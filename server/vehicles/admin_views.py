
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError
from django.shortcuts import get_object_or_404

from .models import Vehicle
from .serializers import VehicleSerializer


class AdminVehicleStatusUpdateView(APIView):
    """
    Allows platform administrators to approve or reject vehicle listings.
    """

    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk):
        vehicle = get_object_or_404(
            Vehicle.objects.select_related("owner").prefetch_related("photos"),
            pk=pk,
        )

        new_status = request.data.get("status")
        rejection_reason = request.data.get("rejection_reason", "").strip()

        allowed_statuses = [
            Vehicle.ListingStatus.ACTIVE,
            Vehicle.ListingStatus.REJECTED,
        ]

        if new_status not in allowed_statuses:
            raise ValidationError({
                "status": "Status must be ACTIVE or REJECTED."
            })

        if vehicle.status not in [
            Vehicle.ListingStatus.PENDING,
            Vehicle.ListingStatus.ACTIVE,
            Vehicle.ListingStatus.REJECTED,
        ]:
            raise ValidationError({
                "status": "This listing cannot be approved or rejected."
            })

        if new_status == Vehicle.ListingStatus.REJECTED and not rejection_reason:
            raise ValidationError({
                "rejection_reason": "Please provide a reason for rejecting this vehicle."
            })

        vehicle.status = new_status

        if new_status == Vehicle.ListingStatus.REJECTED:
            vehicle.rejection_reason = rejection_reason
        else:
            vehicle.rejection_reason = ""

        vehicle.save(update_fields=["status", "rejection_reason", "updated_at"])

        serializer = VehicleSerializer(
            vehicle,
            context={"request": request},
        )

        return Response(
            {
                "message": (
                    "Vehicle approved successfully."
                    if new_status == Vehicle.ListingStatus.ACTIVE
                    else "Vehicle rejected successfully."
                ),
                "vehicle": serializer.data,
            },
            status=status.HTTP_200_OK,
        )
