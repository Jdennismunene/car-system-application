
from datetime import datetime

from django.contrib.auth import get_user_model
from django.db.models import Count
from django.utils import timezone

from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from vehicles.models import Vehicle
from inquiries.models import Inquiry
from notifications.models import Notification


User = get_user_model()


def serialize_activity(title, description, activity_type, created_at):
    return {
        "title": title,
        "description": description,
        "type": activity_type,
        "created_at": created_at.isoformat(),
        "_sort_date": created_at,
    }


class AdminOverviewAnalyticsView(APIView):
    """
    Provides real-time platform analytics for CaRz administrators.
    Only authenticated staff administrators can access this endpoint.
    """

    permission_classes = [IsAdminUser]

    def get(self, request):
        now = timezone.now()

        # -------------------------------------------------
        # USER ANALYTICS
        # -------------------------------------------------
        total_users = User.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        suspended_users = User.objects.filter(is_active=False).count()

        users_by_role = {
            role: User.objects.filter(role=role).count()
            for role, _label in User.Role.choices
        }

        total_customers = users_by_role.get(User.Role.CUSTOMER, 0)
        total_dealers = users_by_role.get(User.Role.DEALER, 0)
        total_drivers = users_by_role.get(User.Role.DRIVER, 0)
        total_admins = users_by_role.get(User.Role.ADMIN, 0)

        # -------------------------------------------------
        # VEHICLE ANALYTICS
        # -------------------------------------------------
        total_vehicles = Vehicle.objects.count()

        vehicle_statuses = {
            status: Vehicle.objects.filter(status=status).count()
            for status, _label in Vehicle.ListingStatus.choices
        }

        vehicles_by_purpose = {
            purpose: Vehicle.objects.filter(purpose=purpose).count()
            for purpose, _label in Vehicle.Purpose.choices
        }

        pending_vehicles = vehicle_statuses.get(
            Vehicle.ListingStatus.PENDING, 0
        )
        active_vehicles = vehicle_statuses.get(
            Vehicle.ListingStatus.ACTIVE, 0
        )
        rejected_vehicles = vehicle_statuses.get(
            Vehicle.ListingStatus.REJECTED, 0
        )
        sold_vehicles = vehicle_statuses.get(
            Vehicle.ListingStatus.SOLD, 0
        )

        total_vehicle_views = (
            Vehicle.objects.aggregate(total=Count("views_count"))["total"]
            if False
            else sum(
                Vehicle.objects.values_list("views_count", flat=True)
            )
        )

        # -------------------------------------------------
        # INQUIRY ANALYTICS
        # -------------------------------------------------
        total_inquiries = Inquiry.objects.count()

        inquiries_by_status = {
            status: Inquiry.objects.filter(status=status).count()
            for status, _label in Inquiry.Status.choices
        }

        unread_inquiries = Inquiry.objects.filter(is_read=False).count()

        # -------------------------------------------------
        # NOTIFICATION ANALYTICS
        # -------------------------------------------------
        total_notifications = Notification.objects.count()
        unread_notifications = Notification.objects.filter(
            is_read=False
        ).count()

        # -------------------------------------------------
        # MONTHLY REGISTRATION AND LISTING TRENDS
        # Last six calendar months, including this month.
        # -------------------------------------------------
        monthly_trends = []

        for offset in range(5, -1, -1):
            month_number = now.month - offset
            year = now.year

            while month_number <= 0:
                month_number += 12
                year -= 1

            month_start = timezone.make_aware(
                datetime(year, month_number, 1)
            )

            if month_number == 12:
                next_month = timezone.make_aware(
                    datetime(year + 1, 1, 1)
                )
            else:
                next_month = timezone.make_aware(
                    datetime(year, month_number + 1, 1)
                )

            monthly_trends.append({
                "month": month_start.strftime("%b"),
                "year": year,
                "users": User.objects.filter(
                    date_joined__gte=month_start,
                    date_joined__lt=next_month,
                ).count(),
                "vehicles": Vehicle.objects.filter(
                    created_at__gte=month_start,
                    created_at__lt=next_month,
                ).count(),
                "inquiries": Inquiry.objects.filter(
                    created_at__gte=month_start,
                    created_at__lt=next_month,
                ).count(),
            })

        # -------------------------------------------------
        # RECENT PLATFORM ACTIVITY
        # -------------------------------------------------
        activities = []

        for user in User.objects.order_by("-date_joined")[:5]:
            activities.append(serialize_activity(
                "New user registered",
                f"{user.full_name} joined as {user.get_role_display()}.",
                "USER",
                user.date_joined,
            ))

        for vehicle in Vehicle.objects.select_related(
            "owner"
        ).order_by("-created_at")[:5]:
            activities.append(serialize_activity(
                "New vehicle listing",
                f"{vehicle.year} {vehicle.make} {vehicle.model} was listed by {vehicle.owner.full_name}.",
                "VEHICLE",
                vehicle.created_at,
            ))

        for inquiry in Inquiry.objects.select_related(
            "customer", "vehicle"
        ).order_by("-created_at")[:5]:
            activities.append(serialize_activity(
                "New customer inquiry",
                f"{inquiry.customer.full_name} sent an inquiry about {inquiry.vehicle}.",
                "INQUIRY",
                inquiry.created_at,
            ))

        for notification in Notification.objects.select_related(
            "recipient"
        ).order_by("-created_at")[:5]:
            activities.append(serialize_activity(
                notification.title,
                notification.message,
                "NOTIFICATION",
                notification.created_at,
            ))

        activities.sort(
            key=lambda item: item["_sort_date"],
            reverse=True,
        )

        recent_activity = []

        for activity in activities[:10]:
            activity.pop("_sort_date", None)
            recent_activity.append(activity)

        # -------------------------------------------------
        # ADMIN DASHBOARD RESPONSE
        # -------------------------------------------------
        return Response({
            "generated_at": now.isoformat(),

            "users": {
                "total": total_users,
                "active": active_users,
                "suspended": suspended_users,
                "customers": total_customers,
                "dealers": total_dealers,
                "drivers": total_drivers,
                "admins": total_admins,
                "by_role": users_by_role,
            },

            "vehicles": {
                "total": total_vehicles,
                "pending": pending_vehicles,
                "active": active_vehicles,
                "rejected": rejected_vehicles,
                "sold": sold_vehicles,
                "total_views": total_vehicle_views,
                "by_status": vehicle_statuses,
                "by_purpose": vehicles_by_purpose,
            },

            "inquiries": {
                "total": total_inquiries,
                "unread": unread_inquiries,
                "by_status": inquiries_by_status,
            },

            "notifications": {
                "total": total_notifications,
                "unread": unread_notifications,
            },

            "monthly_trends": monthly_trends,

            "pending_actions": {
                "vehicle_approvals": pending_vehicles,
            },

            "recent_activity": recent_activity,

            "revenue": {
                "available": False,
                "message": (
                    "Revenue analytics will be available after "
                    "the CaRz payment and transaction module is implemented."
                ),
            },

            "modules": {
                "rides": False,
                "rentals": False,
                "parts": False,
                "payments": False,
            },
        })
