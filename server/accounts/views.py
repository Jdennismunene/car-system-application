
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.contrib.auth.password_validation import validate_password
from django.utils.encoding import force_bytes, force_str
from django.utils.http import (
    urlsafe_base64_encode,
    urlsafe_base64_decode,
)

from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework.permissions import IsAdminUser
from rest_framework.filters import SearchFilter
from rest_framework.generics import ListAPIView

from .serializers import AdminUserSerializer

from .serializers import (
    RegisterSerializer,
    UserProfileSerializer,
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """
    Register a new CaRz customer, dealer or driver.
    """

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class UserProfileView(generics.RetrieveAPIView):
    """
    Retrieve the profile of the currently authenticated user.
    """

    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class PasswordResetRequestView(APIView):
    """
    Generate a secure password-reset link and email it to the user.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()

        if not email:
            return Response(
                {"email": ["Please provide your email address."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(
            email__iexact=email,
            is_active=True,
        ).first()

        # Avoid revealing whether an account exists.
        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)

            frontend_url = getattr(
                settings,
                "FRONTEND_URL",
                "http://localhost:5173",
            ).rstrip("/")

            reset_link = (
                f"{frontend_url}/reset-password/{uid}/{token}"
            )

            message = (
                f"Hello {user.full_name},\n\n"
                "We received a request to reset your CaRz password.\n\n"
                f"Use this link to choose a new password:\n{reset_link}\n\n"
                "If you did not request this reset, ignore this email.\n\n"
                "CaRz Team"
            )

            send_mail(
                subject="Reset your CaRz password",
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

        return Response(
            {
                "message": (
                    "If an account exists with that email address, "
                    "password-reset instructions have been sent."
                )
            },
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    """
    Validate the reset token and securely update the user's password.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        uid = request.data.get("uid", "")
        token = request.data.get("token", "")
        password = request.data.get("password", "")
        confirm_password = request.data.get("confirm_password", "")

        errors = {}

        if not uid or not token:
            return Response(
                {"message": "Invalid or incomplete password-reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not password:
            errors["password"] = ["Please enter your new password."]

        if password != confirm_password:
            errors["confirm_password"] = [
                "The passwords do not match."
            ]

        if errors:
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(
                pk=user_id,
                is_active=True,
            )
        except (
            TypeError,
            ValueError,
            OverflowError,
            User.DoesNotExist,
        ):
            return Response(
                {"message": "Invalid or expired password-reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not default_token_generator.check_token(user, token):
            return Response(
                {"message": "This password-reset link is invalid or has expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_password(password, user)
        except ValidationError as exc:
            return Response(
                {"password": list(exc.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(password)
        user.save(update_fields=["password"])

        return Response(
            {
                "message": (
                    "Your CaRz password has been reset successfully. "
                    "You can now log in using your new password."
                )
            },
            status=status.HTTP_200_OK,
        )

class AdminUserListView(ListAPIView):
    """
    Return registered customer, dealer and driver accounts
    for the CaRz administration dashboard.
    """

    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminUser]
    pagination_class = None
    filter_backends = [SearchFilter]

    search_fields = [
        "full_name",
        "email",
        "phone",
        "role",
    ]

    def get_queryset(self):
        return User.objects.filter(
            role__in=[
                User.Role.CUSTOMER,
                User.Role.DEALER,
                User.Role.DRIVER,
            ]
        ).order_by("-date_joined")
