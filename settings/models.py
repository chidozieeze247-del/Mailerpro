# models.py
from django.conf import settings
from django.db import models


class AccountSettings(models.Model):
    user = models.OneToOneField(
    settings.AUTH_USER_MODEL,
    on_delete=models.CASCADE,
    related_name="settings"
)

    company_name = models.CharField(max_length=255)
    website = models.URLField(blank=True, null=True)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=2)
    zip = models.CharField(max_length=20, blank=True)
    timezone = models.CharField(max_length=50, default="UTC")
    time_format = models.CharField(max_length=10, default="24h")
    show_branding = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.email} settings"