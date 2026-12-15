
from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={"input_type": "password"},
    )

    confirm_password = serializers.CharField(
        write_only=True,
        required=True,
        style={"input_type": "password"},
    )

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "full_name",
            "phone",
            "role",
            "password",
            "confirm_password",
        ]
        read_only_fields = ["id"]

    def validate_email(self, value):
        return value.lower().strip()

    def validate_phone(self, value):
        if value:
            value = value.strip()
            if User.objects.filter(phone=value).exists():
                raise serializers.ValidationError(
                    "An account with this phone number already exists."
                )
        return value or None

    def validate_role(self, value):
        allowed_roles = [
            User.Role.CUSTOMER,
            User.Role.DEALER,
            User.Role.DRIVER,
        ]

        if value not in allowed_roles:
            raise serializers.ValidationError(
                "Invalid account role."
            )

        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")

        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            is_active=True,
            is_staff=False,
            is_superuser=False,
            **validated_data,
        )

        return user


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "full_name",
            "phone",
            "role",
            "date_joined",
        ]
        read_only_fields = fields

class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "role",
            "is_active",
            "date_joined",
        ]
        read_only_fields = fields