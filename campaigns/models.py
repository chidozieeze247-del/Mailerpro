from django.db import models
from django.conf import settings
from django.utils import timezone




class Campaign(models.Model):

    CAMPAIGN_TYPES = [
        ('regular', 'Regular Campaign'),
        ('ab', 'A/B Testing'),
        ('rss', 'RSS Campaign'),
    ]

    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('scheduled', 'Scheduled'),
        ('sending', 'Sending'),
        ('sent', 'Sent'),
        ('failed', 'Failed'),
    ]

    # OWNER
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='campaigns'
    )

    # STEP 1 — TYPE
    campaign_type = models.CharField(
        max_length=20,
        choices=CAMPAIGN_TYPES,
        default='regular'
    )

    # STEP 2 — DETAILS
    campaign_name = models.CharField(
        max_length=255,
        blank=True
    )

    subject_line = models.CharField(
        max_length=255,
        blank=True
    )

    preview_text = models.CharField(
        max_length=255,
        blank=True
    )

    sender_name = models.CharField(
        max_length=255,
        blank=True
    )

    sender_email = models.EmailField(
        blank=True
    )

    # STEP 3 — CONTENT
    email_content = models.TextField(
        blank=True
    )

    email_html = models.TextField( blank=True, default="", help_text="Raw HTML produced by the drag-and-drop editor."
    )

    # STEP 4 — AUDIENCE
    recipient_list = models.ForeignKey(
        'Subscribers.SubscriberList',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    winner_version = models.CharField(
    max_length=1,
    choices=[('A','A'), ('B','B')],
    blank=True
    )

    selected_template = models.CharField(
    max_length=100,
    blank=True,
    default=""
    )


    content_type = models.CharField(
    max_length=20,
    choices=[
        ("dragdrop", "Drag & Drop"),
        ("richtext", "Rich Text"),
        ("html", "Custom HTML"),
        ("template", "Template"),
    ],
    blank=True,
    default=""
    )

    # TRACKING
    track_opens = models.BooleanField(
        default=True
    )

    utm_tags = models.BooleanField(
        default=False
    )

    # STATUS
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='draft'
    )

    # SCHEDULING
    scheduled_at = models.DateTimeField(
        null=True,
        blank=True
    )

    sent_at = models.DateTimeField(
        null=True,
        blank=True
    )

    # TIMESTAMPS
    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    subject_line_b = models.CharField(
    max_length=255,
    blank=True
    )

    email_content_b = models.TextField(
        blank=True
    )
    canvas_initialized = models.BooleanField(default=False)

    is_completed = models.BooleanField(default=False)

    emails_sent = models.PositiveIntegerField(default=0)

    opens_count = models.PositiveIntegerField(default=0)

    clicks_count = models.PositiveIntegerField(default=0)

    bounces_count = models.PositiveIntegerField(default=0)

    current_step = models.PositiveSmallIntegerField(default=1)


    emails_delivered = models.PositiveIntegerField(default=0)

    emails_opened = models.PositiveIntegerField(default=0)

    emails_clicked = models.PositiveIntegerField(default=0)

    emails_bounced = models.PositiveIntegerField(default=0)

    emails_unsubscribed = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.campaign_name or 'Untitled'} ({self.get_campaign_type_display()})"


    def get_step(self):
        if not self.campaign_name:
            return 2

        if not self.subject_line:
            return 2

        if not self.email_html:
            return 3

        if not self.recipient_list:
            return 4

        return 5


    def mark_as_scheduled(self, when):
        self.status = 'scheduled'
        self.scheduled_at = when
        self.save(update_fields=['status', 'scheduled_at'])


    def mark_as_sending(self):
        self.status = 'sending'
        self.save(update_fields=['status'])


    def mark_as_sent(self):
        self.status = 'sent'
        self.sent_at = timezone.now()
        self.save(update_fields=['status', 'sent_at'])


    def mark_as_failed(self):
        self.status = 'failed'
        self.save(update_fields=['status'])


