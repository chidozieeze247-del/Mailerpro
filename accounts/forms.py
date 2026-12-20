
from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
import re

User = get_user_model()

RESERVED_USERNAMES = {
    "admin",
    "administrator",
    "support",
    "help",
    "mailerpro",
    "security",
    "billing",
    "api",
    "www",
    "root",
    "system",
    "postmaster",
    "webmaster",
    "noreply",
    "no-reply",
}


class SignupForm(UserCreationForm):
    username = forms.CharField(
        min_length=5,
        max_length=20,
        required=True,
        strip=True,
    )

    email = forms.EmailField(required=True)
    first_name = forms.CharField(required=False)
    last_name = forms.CharField(required=False)

    class Meta:
        model = User
        fields = (
            "username",
            "email",
            "first_name",
            "last_name",
            "password1",
            "password2",
        )

    def clean_username(self):
        username = self.cleaned_data.get("username", "").strip()

        if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]{4,19}", username):
            raise ValidationError(
                "Username must start with a letter and contain only "
                "letters, numbers and underscores (3–20 characters)."
            )

        if username.lower() in RESERVED_USERNAMES:
            raise ValidationError(
                "This username is reserved. Please choose another."
            )

        if User.objects.filter(
            username__iexact=username
        ).exclude(pk=self.instance.pk).exists():
            raise ValidationError(
                "This username is already taken."
            )

        return username

    def clean_email(self):
        email = self.cleaned_data.get("email")

        if User.objects.filter(email__iexact=email).exists():
            raise ValidationError(
                "An account with this email already exists."
            )

        return email

    def clean_password1(self):
        password = self.cleaned_data.get("password1")

        if len(password) < 8:
            raise ValidationError(
                "Password must be at least 8 characters."
            )

        if not re.search(r"[A-Z]", password):
            raise ValidationError(
                "Password must contain an uppercase letter."
            )

        if not re.search(r"\d", password):
            raise ValidationError(
                "Password must contain a number."
            )

        if not re.search(r"[^A-Za-z0-9]", password):
            raise ValidationError(
                "Password must contain a special character."
            )

        return password
