import uuid

from django.db import models
from django.conf import settings

# Lists that subscribers can belong to
class SubscriberList(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE
    )
    name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    @property
    def subscriber_count(self):
        return self.subscribers.count()  # Reverse relation from Subscriber

# Segments for filtering subscribers
class Segment(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE
    )
    name = models.CharField(max_length=100)
    criteria = models.TextField(blank=True)  # You can store JSON/filter rules later
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


TYPE_CHOICES = [
    ("contact", "Contact"),
    ("company", "Company"),
    ("deal", "Deal"),
    ("note", "Note"),
]
# Subscribers
class Subscriber(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    subscriber_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default="contact"
    )

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)

    # remove unique=True
    email = models.EmailField()

    sms = models.CharField(max_length=20, blank=True, null=True)
    whatsapp = models.CharField(max_length=20, blank=True, null=True)
    timezone = models.CharField(max_length=100, blank=True, null=True)

    list_name = models.ForeignKey(
        SubscriberList,
        on_delete=models.SET_NULL,
        null=True,
        related_name="subscribers"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=20,
        choices=[("subscribed", "Subscribed"), ("unsubscribed", "Unsubscribed")],
        default="subscribed"
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'email'],
                name='unique_email_per_user'
            )
        ]

    def __str__(self):
        return self.email





class ImportJob(models.Model):

    STATUS_CHOICES = [
        ("queued", "Queued"),
        ("processing", "Processing"),
        ("completed", "Completed"),
        ("failed", "Failed"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="subscriber_import_jobs"
    )

    subscriber_list = models.ForeignKey(
        SubscriberList,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="import_jobs"
    )

    # Original CSV information
    original_filename = models.CharField(max_length=255)
    file_key = models.CharField(max_length=500)
    file_size = models.PositiveBigIntegerField(default=0)

    # Import configuration
    subscriber_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES
    )

    column_mapping = models.JSONField(default=dict)

    # Job status and progress
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="queued",
        db_index=True
    )

    total_rows = models.PositiveBigIntegerField(default=0)
    processed_rows = models.PositiveBigIntegerField(default=0)

    # Import results
    created_count = models.PositiveBigIntegerField(default=0)
    updated_count = models.PositiveBigIntegerField(default=0)
    skipped_count = models.PositiveBigIntegerField(default=0)

    # Resume position: last successfully committed CSV row
    last_processed_row = models.PositiveBigIntegerField(default=0)

    error_message = models.TextField(blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["user", "-created_at"],
                name="importjob_user_created_idx"
            ),
            models.Index(
                fields=["status", "created_at"],
                name="importjob_status_created_idx"
            ),
        ]

    def __str__(self):
        return f"Import {self.id} - {self.status}"


class ImportProcessedEmail(models.Model):

    job = models.ForeignKey(
        ImportJob,
        on_delete=models.CASCADE,
        related_name="processed_emails"
    )

    email = models.EmailField(max_length=254)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["job", "email"],
                name="unique_email_per_import_job"
            )
        ]

    def __str__(self):
        return f"{self.email} - Import {self.job_id}"





# models.py
#class CustomColumn(models.Model):
#    FIELD_TYPES = (
#        ("text", "Text"),
#        ("number", "Number"),
#        ("date", "Date"),
#        ("checkbox", "Checkbox"),
#    )

#    user = models.ForeignKey(
#   on_delete=models.CASCADE
#    )
#    name = models.CharField(max_length=100)
#    field_type = models.CharField(max_length=20, choices=FIELD_TYPES)

 #   def __str__(self):
#        return self.name

#class CustomColumnValue(models.Model):
#    subscriber = models.ForeignKey(
#        Subscriber,
#        on_delete=models.CASCADE
#    )

#   column = models.ForeignKey(
#       CustomColumn,
#        on_delete=models.CASCADE
 #   )

#   value = models.TextField(blank=True)