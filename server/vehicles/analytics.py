
from datetime import timedelta
from collections import Counter

from django.utils import timezone
from django.db.models import Count, Sum, Q

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from .models import Vehicle
from inquiries.models import Inquiry


class DealerAnalyticsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.role != "DEALER":
            raise PermissionDenied(
                "Only dealers can access sales analytics."
            )

        now = timezone.now()

        range_key = request.query_params.get("range", "30D")

        range_days = {
            "7D": 7,
            "30D": 30,
            "90D": 90,
            "1Y": 365,
        }

        if range_key not in range_days:
            range_key = "30D"

        days = range_days[range_key]
        start_date = now - timedelta(days=days)

        vehicles = Vehicle.objects.filter(owner=user)

        inquiries = Inquiry.objects.filter(dealer=user)

        period_vehicles = vehicles.filter(
            created_at__gte=start_date
        )

        period_inquiries = inquiries.filter(
            created_at__gte=start_date
        )

        # Inventory statistics
        inventory = vehicles.aggregate(
            total=Count("id"),
            active=Count(
                "id",
                filter=Q(status=Vehicle.ListingStatus.ACTIVE),
            ),
            pending=Count(
                "id",
                filter=Q(status=Vehicle.ListingStatus.PENDING),
            ),
            rejected=Count(
                "id",
                filter=Q(status=Vehicle.ListingStatus.REJECTED),
            ),
            sold=Count(
                "id",
                filter=Q(status=Vehicle.ListingStatus.SOLD),
            ),
            rented=Count(
                "id",
                filter=Q(status=Vehicle.ListingStatus.RENTED),
            ),
            draft=Count(
                "id",
                filter=Q(status=Vehicle.ListingStatus.DRAFT),
            ),
            archived=Count(
                "id",
                filter=Q(status=Vehicle.ListingStatus.ARCHIVED),
            ),
            views=Sum("views_count"),
        )

        # Sold vehicle listing value.
        sold_listing_value = vehicles.filter(
            status=Vehicle.ListingStatus.SOLD
        ).aggregate(
            total=Sum("price")
        )["total"] or 0

        # Inquiry statistics
        inquiry_stats = inquiries.aggregate(
            total=Count("id"),
            unread=Count(
                "id",
                filter=Q(is_read=False),
            ),
        )

        # Chart buckets
        bucket_count = {
            "7D": 7,
            "30D": 5,
            "90D": 3,
            "1Y": 12,
        }[range_key]

        bucket_days = days / bucket_count

        chart = []

        for index in range(bucket_count):
            bucket_start = start_date + timedelta(
                days=index * bucket_days
            )

            bucket_end = start_date + timedelta(
                days=(index + 1) * bucket_days
            )

            listing_count = period_vehicles.filter(
                created_at__gte=bucket_start,
                created_at__lt=bucket_end,
            ).count()

            inquiry_count = period_inquiries.filter(
                created_at__gte=bucket_start,
                created_at__lt=bucket_end,
            ).count()

            if range_key == "7D":
                label = bucket_start.strftime("%a")
            elif range_key == "30D":
                label = f"Week {index + 1}"
            elif range_key == "90D":
                label = f"Period {index + 1}"
            else:
                label = bucket_start.strftime("%b")

            chart.append({
                "label": label,
                "listings": listing_count,
                "inquiries": inquiry_count,
            })

        # Top vehicles based on actual views.
        top_vehicles = vehicles.order_by(
            "-views_count",
            "-created_at",
        )[:5]

        top_vehicle_data = []

        for vehicle in top_vehicles:
            top_vehicle_data.append({
                "id": vehicle.id,
                "name": (
                    f"{vehicle.year} {vehicle.make} "
                    f"{vehicle.model}"
                ),
                "category": vehicle.body_type,
                "views": vehicle.views_count,
                "status": vehicle.status,
                "price": float(vehicle.price or 0),
                "sold": vehicle.status == Vehicle.ListingStatus.SOLD,
            })

        # Recent inquiry activity.
        recent_inquiries = inquiries.select_related(
            "customer",
            "vehicle",
        ).order_by("-updated_at")[:10]

        activities = []

        for inquiry in recent_inquiries:
            activities.append({
                "id": f"inquiry-{inquiry.id}",
                "type": "inquiry",
                "title": "Customer inquiry",
                "description": (
                    f"{inquiry.customer.full_name} "
                    f"sent an inquiry about "
                    f"{inquiry.vehicle.make} "
                    f"{inquiry.vehicle.model}."
                ),
                "time": inquiry.updated_at.isoformat(),
            })

        # Recent vehicle listings.
        recent_vehicles = vehicles.order_by(
            "-created_at"
        )[:10]

        for vehicle in recent_vehicles:
            activities.append({
                "id": f"vehicle-{vehicle.id}",
                "type": "vehicle",
                "title": "Vehicle listing added",
                "description": (
                    f"{vehicle.year} {vehicle.make} "
                    f"{vehicle.model} was added to your inventory."
                ),
                "time": vehicle.created_at.isoformat(),
            })

        activities.sort(
            key=lambda item: item["time"],
            reverse=True,
        )

        activities = activities[:8]

        total_inquiries = inquiry_stats["total"] or 0
        sold_count = inventory["sold"] or 0

        sold_inquiry_ratio = (
            round((sold_count / total_inquiries) * 100, 1)
            if total_inquiries else 0
        )

        return Response({
            "period": range_key,

            "summary": {
                "total_vehicles": inventory["total"] or 0,
                "active_listings": inventory["active"] or 0,
                "pending_listings": inventory["pending"] or 0,
                "rejected_listings": inventory["rejected"] or 0,
                "sold_vehicles": sold_count,
                "rented_vehicles": inventory["rented"] or 0,
                "draft_listings": inventory["draft"] or 0,
                "archived_listings": inventory["archived"] or 0,
                "total_views": inventory["views"] or 0,
                "total_inquiries": total_inquiries,
                "unread_inquiries": inquiry_stats["unread"] or 0,
                "period_inquiries": period_inquiries.count(),
                "period_listings": period_vehicles.count(),
                "sold_listing_value": float(sold_listing_value),
                "sold_inquiry_ratio": sold_inquiry_ratio,
            },

            "chart": chart,

            "top_vehicles": top_vehicle_data,

            "recent_activities": activities,

            "revenue_available": False,
        })
