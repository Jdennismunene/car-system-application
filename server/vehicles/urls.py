
from django.urls import path

from .views import (
    VehicleListCreateView,
    MyVehicleListView,
    VehicleDetailView,
    VehiclePhotoUploadView,
)
from .analytics import DealerAnalyticsView
from .admin_views import AdminVehicleStatusUpdateView


urlpatterns = [
    path("", VehicleListCreateView.as_view(), name="vehicle-list-create"),

    path("mine/", MyVehicleListView.as_view(), name="my-vehicles"),

    path(
        "analytics/",
        DealerAnalyticsView.as_view(),
        name="dealer-analytics",
    ),

    path(
        "admin/<int:pk>/status/",
        AdminVehicleStatusUpdateView.as_view(),
        name="admin-vehicle-status-update",
    ),

    path("<int:pk>/", VehicleDetailView.as_view(), name="vehicle-detail"),

    path(
        "<int:vehicle_id>/photos/",
        VehiclePhotoUploadView.as_view(),
        name="vehicle-photo-upload",
    ),
]
