
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsVehicleOwnerOrReadOnly(BasePermission):
    """
    Allow public read access.
    Only the vehicle owner or an administrator can modify a vehicle.
    """

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True

        return (
            request.user.is_authenticated
            and (
                obj.owner_id == request.user.id
                or request.user.is_staff
            )
        )
