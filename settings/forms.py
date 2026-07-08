# forms.py
from django import forms
from django.contrib.auth import get_user_model
from .models import AccountSettings

User = get_user_model()


class AccountForm(forms.ModelForm):
    # user fields
    first_name = forms.CharField(required=False)
    last_name = forms.CharField(required=False)
    email = forms.EmailField()

    class Meta:
        model = AccountSettings
        fields = [
            "company_name",
            "website",
            "address",
            "city",
            "state",
            "country",
            "zip",
            "timezone",
            "time_format",
            "show_branding",
        ]

    def __init__(self, *args, **kwargs):
        self.user = kwargs.pop("user")
        super().__init__(*args, **kwargs)

        # preload user fields
        self.fields["first_name"].initial = self.user.first_name
        self.fields["last_name"].initial = self.user.last_name
        self.fields["email"].initial = self.user.email

    def save(self, commit=True):
        settings_obj = super().save(commit=False)

        # update user
        self.user.first_name = self.cleaned_data["first_name"]
        self.user.last_name = self.cleaned_data["last_name"]
        self.user.email = self.cleaned_data["email"]

        if commit:
            self.user.save()
            settings_obj.save()

        return settings_obj