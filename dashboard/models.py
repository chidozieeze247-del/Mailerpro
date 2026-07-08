from django.db import models
from django.contrib.auth import get_user_model
# Create your models here.


User = get_user_model()


class ActivityLog(models.Model):
    EVENT_TYPES = [
        ("subscriber_add", "Subscriber Added"),
        ("subscriber_unsub", "Subscriber Unsubscribed"),
        ("campaign_create", "Campaign Created"),
        ("campaign_send", "Campaign Sent"),
        ("campaign_schedule", "Campaign Scheduled"),
        ("email_open", "Email Opened"),
        ("email_click", "Email Clicked"),
        ("automation_trigger", "Automation Triggered"),
        ("form_submit", "Form Submitted"),
        ("login", "User Login"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    event_type = models.CharField(max_length=50, choices=EVENT_TYPES)

    # flexible payload (VERY important)
    metadata = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    status = models.CharField(
        max_length=20,
        choices=[("subscribed", "Subscribed"), ("unsubscribed", "Unsubscribed")],
        default="subscribed"
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user} - {self.event_type}"
