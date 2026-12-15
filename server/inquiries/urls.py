
from django.urls import path

from .views import (
    InquiryListCreateView,
    InquiryMessageCreateView,
    InquiryStatusUpdateView,
    InquiryReadView,
)

urlpatterns = [
    path(
        "",
        InquiryListCreateView.as_view(),
        name="inquiry-list-create",
    ),
    path(
        "<int:pk>/messages/",
        InquiryMessageCreateView.as_view(),
        name="inquiry-messages",
    ),
    path(
        "<int:pk>/status/",
        InquiryStatusUpdateView.as_view(),
        name="inquiry-status",
    ),
    path(
        "<int:pk>/read/",
        InquiryReadView.as_view(),
        name="inquiry-read",
    ),
]