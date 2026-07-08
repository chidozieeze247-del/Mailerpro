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