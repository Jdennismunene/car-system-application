
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from core.admin_analytics import AdminOverviewAnalyticsView

urlpatterns = [
    path("admin/", admin.site.urls),

    # Authentication and accounts
    path("api/accounts/", include("accounts.urls")),

    # Vehicles
    path("api/vehicles/", include("vehicles.urls")),

    # Customer inquiries
    path("api/inquiries/", include("inquiries.urls")),

    # Notifications
    path("api/notifications/", include("notifications.urls")),

    # Admin analytics
    path(
        "api/admin/analytics/overview/",
        AdminOverviewAnalyticsView.as_view(),
        name="admin-analytics-overview",
    ),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )
