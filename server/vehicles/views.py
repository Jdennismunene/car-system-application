
from django.db.models import Q
from rest_framework import generics, permissions, filters
from rest_framework.exceptions import PermissionDenied, NotFound, ValidationError
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Vehicle, VehiclePhoto
from .serializers import VehicleSerializer
from .permissions import IsVehicleOwnerOrReadOnly


class VehicleListCreateView(generics.ListCreateAPIView):
    serializer_class = VehicleSerializer
    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "make",
        "model",
        "variant",
        "county",
        "town",
        "description",
    ]

    ordering_fields = [
        "price",
        "year",
        "mileage_km",
        "created_at",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        user = self.request.user

        queryset = Vehicle.objects.select_related(
            "owner"
        ).prefetch_related("photos")

        if user.is_authenticated and user.is_staff:
            pass
        else:
            queryset = queryset.filter(
                status=Vehicle.ListingStatus.ACTIVE
            )

        params = self.request.query_params

        make = params.get("make")
        model = params.get("model")
        county = params.get("county")
        town = params.get("town")
        condition = params.get("condition")
        transmission = params.get("transmission")
        fuel_type = params.get("fuel_type")
        purpose = params.get("purpose")

        if make:
            queryset = queryset.filter(make__iexact=make)

        if model:
            queryset = queryset.filter(model__icontains=model)

        if county:
            queryset = queryset.filter(county__iexact=county)

        if town:
            queryset = queryset.filter(town__icontains=town)

        if condition:
            queryset = queryset.filter(condition=condition)

        if transmission:
            queryset = queryset.filter(transmission=transmission)

        if fuel_type:
            queryset = queryset.filter(fuel_type=fuel_type)

        if purpose:
            queryset = queryset.filter(purpose=purpose)

        min_price = params.get("min_price")
        max_price = params.get("max_price")

        if min_price:
            queryset = queryset.filter(price__gte=min_price)

        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        min_year = params.get("min_year")
        max_year = params.get("max_year")

        if min_year:
            queryset = queryset.filter(year__gte=min_year)

        if max_year:
            queryset = queryset.filter(year__lte=max_year)

        return queryset.distinct()

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]

        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        user = self.request.user

        if user.role != "DEALER":
            raise PermissionDenied(
                "Only registered dealers can add vehicles."
            )

        serializer.save(
            owner=user,
            status=Vehicle.ListingStatus.PENDING,
        )


class MyVehicleListView(generics.ListAPIView):
    serializer_class = VehicleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Vehicle.objects
            .filter(owner=self.request.user)
            .select_related("owner")
            .prefetch_related("photos")
        )


class VehicleDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = VehicleSerializer
    permission_classes = [
        IsVehicleOwnerOrReadOnly,
    ]

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser,
    ]

    def get_queryset(self):
        user = self.request.user

        queryset = Vehicle.objects.select_related(
            "owner"
        ).prefetch_related("photos")

        if user.is_authenticated and user.is_staff:
            return queryset

        if user.is_authenticated:
            return queryset.filter(
                Q(status=Vehicle.ListingStatus.ACTIVE)
                | Q(owner=user)
            )

        return queryset.filter(
            status=Vehicle.ListingStatus.ACTIVE
        )


class VehiclePhotoUploadView(generics.CreateAPIView):
    serializer_class = VehicleSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, *args, **kwargs):
        vehicle_id = kwargs.get("vehicle_id")

        try:
            vehicle = Vehicle.objects.get(
                id=vehicle_id,
                owner=request.user,
            )
        except Vehicle.DoesNotExist:
            raise NotFound("Vehicle not found.")

        images = request.FILES.getlist("images")

        if not images:
            raise ValidationError({
                "images": "Please upload at least one photo."
            })

        if vehicle.photos.count() + len(images) > 10:
            raise ValidationError({
                "images": "A vehicle can have a maximum of 10 photos."
            })

        for index, image in enumerate(images):
            VehiclePhoto.objects.create(
                vehicle=vehicle,
                image=image,
                is_primary=(
                    vehicle.photos.count() == 0 and index == 0
                ),
            )

        return self.get_serializer(vehicle).data

    def get_serializer(self, vehicle):
        return VehicleSerializer(
            vehicle,
            context={"request": self.request},
        )
